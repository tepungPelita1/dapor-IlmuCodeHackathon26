-- Purchases history, saved recipes, member names, receipt storage, and
-- atomic inventory writes. Run in Supabase SQL Editor. Safe to re-run.

-- ============================================================
-- 1. Columns and tables
-- ============================================================
alter table public.household_members
  add column if not exists display_name text;

alter table public.shopping_list_items
  add column if not exists completed_by uuid references auth.users(id);

-- What "full" means for this item: the amount right after the last restock.
-- The UI draws quantity / full_quantity as the level in the container.
alter table public.items
  add column if not exists full_quantity numeric;
alter table public.items
  add column if not exists full_set_at timestamptz;
update public.items set full_quantity = quantity where full_quantity is null;

create or replace function public.set_full_quantity()
returns trigger
language plpgsql
as $$
begin
  if new.full_quantity is null or new.quantity > new.full_quantity then
    new.full_quantity = new.quantity;
  elsif tg_op = 'UPDATE'
    and new.full_quantity = old.full_quantity
    and new.quantity < old.quantity and new.quantity > 0
    and old.quantity = old.full_quantity
    and old.full_set_at > now() - interval '10 minutes'
  then
    -- lowered moments after it was filled: a typo being fixed ("50" eggs back
    -- to 5), not food being used up
    new.full_quantity = new.quantity;
  end if;
  if tg_op = 'INSERT' then
    new.full_set_at = coalesce(new.full_set_at, now());
  elsif new.full_quantity > old.full_quantity then
    new.full_set_at = now();
  end if;
  return new;
end;
$$;
drop trigger if exists items_set_full_quantity on public.items;
create trigger items_set_full_quantity
  before insert or update on public.items
  for each row execute function public.set_full_quantity();

-- Codes were 6 hex characters. Same length, but 64 times as many, without
-- look-alikes (0/O, 1/I). Existing codes keep working.
create or replace function public.new_invite_code()
returns text
language sql
volatile
set search_path = ''
as $$
  select string_agg(
    substr('ABCDEFGHJKLMNPQRSTUVWXYZ23456789', get_byte(r.bytes, i) % 32 + 1, 1), ''
  )
  from (select uuid_send(gen_random_uuid()) as bytes) r, generate_series(0, 5) i;
$$;
alter table public.households
  alter column invite_code set default public.new_invite_code();
-- unused, and it let anyone test codes without signing in
drop function if exists public.get_household_id_by_invite_code(text);

-- One row per shopping trip / receipt / manual add. Spending is read from
-- here, never from items: items.quantity shrinks as food is used up.
create table if not exists public.purchases (
  id uuid primary key default gen_random_uuid(),
  household_id uuid not null references public.households(id) on delete cascade,
  source text not null check (source in ('receipt', 'checkout', 'manual')),
  receipt_id uuid references public.receipts(id) on delete set null,
  total numeric not null default 0,
  item_count integer not null default 0,
  -- [{name, quantity, unit, price}] — price is the line total
  items jsonb not null default '[]'::jsonb,
  created_by uuid references auth.users(id) default auth.uid(),
  created_at timestamptz not null default now()
);
create index if not exists purchases_household_idx
  on public.purchases (household_id, created_at desc);

create table if not exists public.saved_recipes (
  id uuid primary key default gen_random_uuid(),
  household_id uuid not null references public.households(id) on delete cascade,
  title text not null,
  -- RecipeSuggestion JSON as returned by /api/suggest-recipes
  recipe jsonb not null,
  created_by uuid references auth.users(id) default auth.uid(),
  created_at timestamptz not null default now(),
  unique (household_id, title)
);

-- ============================================================
-- 2. RLS
-- ============================================================
alter table public.purchases enable row level security;
alter table public.saved_recipes enable row level security;

drop policy if exists "members can read purchases" on public.purchases;
create policy "members can read purchases" on public.purchases
  for select using (public.is_household_member(household_id));
drop policy if exists "members can insert purchases" on public.purchases;
create policy "members can insert purchases" on public.purchases
  for insert with check (
    created_by = auth.uid() and public.is_household_member(household_id)
  );

drop policy if exists "members can read saved recipes" on public.saved_recipes;
create policy "members can read saved recipes" on public.saved_recipes
  for select using (public.is_household_member(household_id));
drop policy if exists "members can insert saved recipes" on public.saved_recipes;
create policy "members can insert saved recipes" on public.saved_recipes
  for insert with check (
    created_by = auth.uid() and public.is_household_member(household_id)
  );
drop policy if exists "members can delete saved recipes" on public.saved_recipes;
create policy "members can delete saved recipes" on public.saved_recipes
  for delete using (public.is_household_member(household_id));

grant select, insert on public.purchases to authenticated;
grant select, insert, delete on public.saved_recipes to authenticated;

-- ============================================================
-- 3. Functions
-- ============================================================

-- Was security definer with no membership check: anyone holding a
-- household id could open its list.
create or replace function public.get_or_create_shopping_list(p_household_id uuid)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_list_id uuid;
begin
  if not public.is_household_member(p_household_id) then
    raise exception 'Not a member of this household';
  end if;

  select id into v_list_id
  from public.shopping_lists
  where household_id = p_household_id
  order by created_at asc
  limit 1;

  if v_list_id is null then
    insert into public.shopping_lists (household_id)
    values (p_household_id)
    returning id into v_list_id;
  end if;

  return v_list_id;
end;
$$;

create or replace function public.set_display_name(p_name text)
returns void
language sql
security definer
set search_path = public
as $$
  update public.household_members
  set display_name = nullif(left(trim(p_name), 40), '')
  where user_id = auth.uid();
$$;

-- Add rows to the inventory and record the purchase, all or nothing.
-- p_rows: [{name, quantity, unit, price}] with price = line total.
-- Same name merges when the units agree or either side has none;
-- "2 biji" never gets added onto "1.5 kg".
-- p_purchase_id is chosen by the caller: when the reply to a save is lost and
-- the user saves again, the second call finds it and returns 0.
create or replace function public.add_to_inventory(
  p_household_id uuid,
  p_rows jsonb,
  p_source text,
  p_receipt_id uuid default null,
  p_purchase_id uuid default null
)
returns integer
language plpgsql
security invoker
set search_path = public
as $$
declare
  r record;
  v_item_id uuid;
  v_count integer := 0;
  v_total numeric := 0;
  v_clean jsonb := '[]'::jsonb;
begin
  if not public.is_household_member(p_household_id) then
    raise exception 'Not a member of this household';
  end if;

  if exists (select 1 from public.purchases where id = p_purchase_id) then
    return 0;
  end if;

  for r in
    select
      lower(trim(x.name)) as name,
      case when x.quantity > 0 then x.quantity else 1 end as quantity,
      nullif(trim(x.unit), '') as unit,
      case when x.price >= 0 then x.price end as price
    from jsonb_to_recordset(p_rows)
      as x(name text, quantity numeric, unit text, price numeric)
    where trim(coalesce(x.name, '')) <> ''
  loop
    select id into v_item_id
    from public.items i
    where i.household_id = p_household_id
      and lower(i.name) = r.name
      and (i.unit is null or r.unit is null or lower(i.unit) = lower(r.unit))
    order by (lower(i.unit) = lower(r.unit)) desc nulls last, i.created_at
    limit 1
    for update;

    if v_item_id is null then
      insert into public.items
        (household_id, name, quantity, unit, price, last_purchased_at, created_by)
      values
        (p_household_id, r.name, r.quantity, r.unit, r.price / r.quantity, now(), auth.uid());
    else
      update public.items set
        quantity = quantity + r.quantity,
        full_quantity = quantity + r.quantity,
        unit = coalesce(unit, r.unit),
        price = coalesce(r.price / r.quantity, price),
        last_purchased_at = now()
      where id = v_item_id;
    end if;

    v_count := v_count + 1;
    v_total := v_total + coalesce(r.price, 0);
    v_clean := v_clean || jsonb_build_object(
      'name', r.name, 'quantity', r.quantity, 'unit', r.unit, 'price', r.price
    );
  end loop;

  if v_count > 0 then
    insert into public.purchases
      (id, household_id, source, receipt_id, total, item_count, items, created_by)
    values
      (coalesce(p_purchase_id, gen_random_uuid()), p_household_id, p_source, p_receipt_id, v_total, v_count, v_clean, auth.uid());
  end if;

  if p_receipt_id is not null then
    update public.receipts set status = 'committed' where id = p_receipt_id;
  end if;

  return v_count;
end;
$$;

-- Move bought items from the shopping list into the inventory atomically.
-- p_entries: [{id, price}] with price = line total or null. The delete
-- claims each row, so two members checking out together can't double-add.
create or replace function public.checkout_shopping_list(
  p_household_id uuid,
  p_entries jsonb
)
returns integer
language plpgsql
security invoker
set search_path = public
as $$
declare
  v_rows jsonb;
begin
  with entries as (
    select x.id, x.price
    from jsonb_to_recordset(p_entries) as x(id uuid, price numeric)
  ),
  claimed as (
    delete from public.shopping_list_items s
    using entries e, public.shopping_lists l
    where s.id = e.id
      and l.id = s.shopping_list_id
      and l.household_id = p_household_id
      -- unticked by someone else a moment ago: it is not bought after all
      and s.is_completed
    returning s.name, s.quantity, s.unit, e.price
  )
  select coalesce(jsonb_agg(to_jsonb(claimed)), '[]'::jsonb)
  into v_rows from claimed;

  return public.add_to_inventory(p_household_id, v_rows, 'checkout');
end;
$$;

revoke execute on function public.get_or_create_shopping_list(uuid) from public, anon;
revoke execute on function public.set_display_name(text) from public, anon;
revoke execute on function public.add_to_inventory(uuid, jsonb, text, uuid, uuid) from public, anon;
revoke execute on function public.checkout_shopping_list(uuid, jsonb) from public, anon;
grant execute on function public.get_or_create_shopping_list(uuid) to authenticated;
grant execute on function public.set_display_name(text) to authenticated;
grant execute on function public.add_to_inventory(uuid, jsonb, text, uuid, uuid) to authenticated;
grant execute on function public.checkout_shopping_list(uuid, jsonb) to authenticated;

-- ============================================================
-- 4. Receipt photos: private bucket, one folder per household
-- ============================================================
insert into storage.buckets (id, name, public)
values ('receipts', 'receipts', false)
on conflict (id) do nothing;

drop policy if exists "members can read receipt photos" on storage.objects;
create policy "members can read receipt photos" on storage.objects
  for select to authenticated using (
    bucket_id = 'receipts'
    and exists (
      select 1 from public.household_members m
      where m.user_id = auth.uid()
        and m.household_id::text = (storage.foldername(name))[1]
    )
  );
drop policy if exists "members can upload receipt photos" on storage.objects;
create policy "members can upload receipt photos" on storage.objects
  for insert to authenticated with check (
    bucket_id = 'receipts'
    and exists (
      select 1 from public.household_members m
      where m.user_id = auth.uid()
        and m.household_id::text = (storage.foldername(name))[1]
    )
  );
