-- Dapor initial schema
-- Run in Supabase SQL Editor, or via `supabase db push`

-- ============================================================
-- ENUMS
-- ============================================================
create type shopping_source as enum ('recipe', 'manual', 'prediction');

-- ============================================================
-- HOUSEHOLDS (dapur)
-- ============================================================
create table public.households (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  invite_code text not null unique default upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 6)),
  created_at timestamptz not null default now()
);

alter table public.households enable row level security;

create policy "members can read household"
  on public.households for select
  using (
    exists (
      select 1 from public.household_members m
      where m.household_id = households.id and m.user_id = auth.uid()
    )
  );

create policy "any authenticated user can create household"
  on public.households for insert
  with check (auth.uid() is not null);

create policy "members can update household"
  on public.households for update
  using (
    exists (
      select 1 from public.household_members m
      where m.household_id = households.id and m.user_id = auth.uid()
    )
  );

-- ============================================================
-- HOUSEHOLD MEMBERS
-- ============================================================
create table public.household_members (
  household_id uuid not null references public.households(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null default 'member',
  joined_at timestamptz not null default now(),
  primary key (household_id, user_id)
);

alter table public.household_members enable row level security;

create policy "members can read membership"
  on public.household_members for select
  using (
    user_id = auth.uid()
    or exists (
      select 1 from public.household_members m
      where m.household_id = household_members.household_id and m.user_id = auth.uid()
    )
  );

create policy "user can insert self as member"
  on public.household_members for insert
  with check (
    user_id = auth.uid()
    and exists (
      select 1 from public.households h
      where h.id = household_id
    )
  );

-- ============================================================
-- ITEMS (inventori dapur)
-- ============================================================
create table public.items (
  id uuid primary key default gen_random_uuid(),
  household_id uuid not null references public.households(id) on delete cascade,
  name text not null,
  quantity numeric not null default 1,
  unit text,
  price numeric,
  last_purchased_at timestamptz,
  category text,
  created_by uuid references auth.users(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index items_household_idx on public.items (household_id);
create index items_name_idx on public.items (lower(name));

alter table public.items enable row level security;

create policy "members can read items"
  on public.items for select
  using (
    exists (
      select 1 from public.household_members m
      where m.household_id = items.household_id and m.user_id = auth.uid()
    )
  );

create policy "members can insert items"
  on public.items for insert
  with check (
    created_by = auth.uid()
    and exists (
      select 1 from public.household_members m
      where m.household_id = items.household_id and m.user_id = auth.uid()
    )
  );

create policy "members can update items"
  on public.items for update
  using (
    exists (
      select 1 from public.household_members m
      where m.household_id = items.household_id and m.user_id = auth.uid()
    )
  );

create policy "members can delete items"
  on public.items for delete
  using (
    exists (
      select 1 from public.household_members m
      where m.household_id = items.household_id and m.user_id = auth.uid()
    )
  );

-- keep updated_at fresh on update
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger items_set_updated_at
  before update on public.items
  for each row execute function public.set_updated_at();

-- ============================================================
-- RECEIPTS (resit difoto)
-- ============================================================
create table public.receipts (
  id uuid primary key default gen_random_uuid(),
  household_id uuid not null references public.households(id) on delete cascade,
  image_url text not null,
  uploaded_by uuid references auth.users(id),
  parsed_json jsonb,
  status text not null default 'pending' check (status in ('pending', 'reviewed', 'committed', 'failed')),
  created_at timestamptz not null default now()
);

create index receipts_household_idx on public.receipts (household_id);

alter table public.receipts enable row level security;

create policy "members can read receipts"
  on public.receipts for select
  using (
    exists (
      select 1 from public.household_members m
      where m.household_id = receipts.household_id and m.user_id = auth.uid()
    )
  );

create policy "members can insert receipts"
  on public.receipts for insert
  with check (
    uploaded_by = auth.uid()
    and exists (
      select 1 from public.household_members m
      where m.household_id = receipts.household_id and m.user_id = auth.uid()
    )
  );

create policy "members can update receipts"
  on public.receipts for update
  using (
    exists (
      select 1 from public.household_members m
      where m.household_id = receipts.household_id and m.user_id = auth.uid()
    )
  );

-- ============================================================
-- SHOPPING LISTS (senarai belian)
-- ============================================================
create table public.shopping_lists (
  id uuid primary key default gen_random_uuid(),
  household_id uuid not null references public.households(id) on delete cascade,
  name text not null default 'Senarai Belian',
  created_at timestamptz not null default now()
);

create index shopping_lists_household_idx on public.shopping_lists (household_id);

alter table public.shopping_lists enable row level security;

create policy "members can read shopping lists"
  on public.shopping_lists for select
  using (
    exists (
      select 1 from public.household_members m
      where m.household_id = shopping_lists.household_id and m.user_id = auth.uid()
    )
  );

create policy "members can insert shopping lists"
  on public.shopping_lists for insert
  with check (
    exists (
      select 1 from public.household_members m
      where m.household_id = shopping_lists.household_id and m.user_id = auth.uid()
    )
  );

create policy "members can update shopping lists"
  on public.shopping_lists for update
  using (
    exists (
      select 1 from public.household_members m
      where m.household_id = shopping_lists.household_id and m.user_id = auth.uid()
    )
  );

-- ============================================================
-- SHOPPING LIST ITEMS (barangan dalam senarai belian)
-- ============================================================
create table public.shopping_list_items (
  id uuid primary key default gen_random_uuid(),
  shopping_list_id uuid not null references public.shopping_lists(id) on delete cascade,
  name text not null,
  quantity numeric not null default 1,
  unit text,
  source shopping_source not null default 'manual',
  added_by uuid references auth.users(id),
  is_completed boolean not null default false,
  created_at timestamptz not null default now()
);

create index shopping_list_items_list_idx on public.shopping_list_items (shopping_list_id);

alter table public.shopping_list_items enable row level security;

create policy "members can read shopping list items"
  on public.shopping_list_items for select
  using (
    exists (
      select 1
      from public.shopping_list_items sli
      join public.shopping_lists sl on sl.id = sli.shopping_list_id
      join public.household_members m on m.household_id = sl.household_id
      where sli.id = shopping_list_items.id and m.user_id = auth.uid()
    )
  );

create policy "members can insert shopping list items"
  on public.shopping_list_items for insert
  with check (
    added_by = auth.uid()
    and exists (
      select 1
      from public.shopping_lists sl
      join public.household_members m on m.household_id = sl.household_id
      where sl.id = shopping_list_id and m.user_id = auth.uid()
    )
  );

create policy "members can update shopping list items"
  on public.shopping_list_items for update
  using (
    exists (
      select 1
      from public.shopping_lists sl
      join public.household_members m on m.household_id = sl.household_id
      where sl.id = shopping_list_items.shopping_list_id and m.user_id = auth.uid()
    )
  );

create policy "members can delete shopping list items"
  on public.shopping_list_items for delete
  using (
    exists (
      select 1
      from public.shopping_lists sl
      join public.household_members m on m.household_id = sl.household_id
      where sl.id = shopping_list_items.shopping_list_id and m.user_id = auth.uid()
    )
  );

-- ============================================================
-- REALTIME
-- ============================================================
alter publication supabase_realtime add table public.shopping_list_items;
alter publication supabase_realtime add table public.items;

-- ============================================================
-- HELPERS
-- ============================================================

-- Get the single default shopping list for a household, creating it if missing.
create or replace function public.get_or_create_shopping_list(p_household_id uuid)
returns uuid
language plpgsql
security definer
as $$
declare
  v_list_id uuid;
begin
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
