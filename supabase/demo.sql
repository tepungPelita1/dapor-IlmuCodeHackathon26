-- Guest kitchens for the public demo (NEXT_PUBLIC_DEMO=1, src/lib/demo.ts).
-- Run in the Supabase SQL Editor after migrations 001 to 005, and turn on
-- "Allow anonymous sign-ins" under Authentication. Safe to re-run.
--
-- Each visitor signs in as an anonymous user and gets a sample kitchen. The
-- normal RLS policies keep kitchens apart, as for any other account.

-- ============================================================
-- 1. A sample kitchen for the guest who asks
-- ============================================================
create or replace function public.start_demo()
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user constant uuid := auth.uid();
  v_home uuid;
  v_list uuid;
begin
  -- a real account must never get sample food mixed into it
  if v_user is null or not coalesce((auth.jwt() ->> 'is_anonymous')::boolean, false) then
    raise exception 'Only demo guests can start a demo';
  end if;

  -- a double tap waits here, then finds the first kitchen
  perform pg_advisory_xact_lock(hashtextextended(v_user::text, 0));
  select household_id into v_home from public.household_members where user_id = v_user limit 1;
  if v_home is not null then
    return v_home;
  end if;

  insert into public.households (name) values ('Dapur Demo') returning id into v_home;
  insert into public.household_members (household_id, user_id, display_name)
  values (v_home, v_user, 'Tetamu');

  insert into public.items
    (household_id, name, quantity, full_quantity, unit, price, last_purchased_at, created_by)
  select v_home, v.name, v.quantity, v.full_quantity, v.unit, v.price,
    now() - v.days * interval '1 day', v_user
  from (values
    ('ayam', 1.5, 1.5, 'kg', 10.90, 1), ('ikan kembung', 0.5, 0.5, 'kg', 14.00, 2),
    ('udang', 0.4, 0.4, 'kg', 32.00, 2), ('telur', 12, 30, 'biji', 0.48, 4),
    ('beras', 5, 10, 'kg', 5.20, 12), ('bawang besar', 6, 6, 'biji', 0.60, 4),
    ('bawang putih', 2, 2, 'labu', 1.20, 4), ('cili padi', 0, 100, 'g', 0.03, 9),
    ('sawi', 1, 1, 'ikat', 2.50, 1), ('tomato', 5, 5, 'biji', 0.70, 1),
    ('lobak merah', 3, 3, 'biji', 0.90, 6), ('kicap manis', 1, 5, 'botol', 6.20, 25),
    ('minyak masak', 2, 3, 'kg', 6.90, 15), ('santan', 3, 4, 'kotak', 3.10, 8),
    ('susu segar', 1, 2, 'liter', 7.90, 3), ('mi kuning', 2, 2, 'bungkus', 1.60, 2),
    ('halia', 1, 3, 'ketul', 1.50, 7), ('pisang', 6, 6, 'biji', 0.50, 1)
  ) as v(name, quantity, full_quantity, unit, price, days);

  insert into public.shopping_lists (household_id) values (v_home) returning id into v_list;
  insert into public.shopping_list_items
    (shopping_list_id, name, quantity, unit, source, added_by, is_completed, completed_by, created_at)
  select v_list, v.name, v.quantity, v.unit, v.source::public.shopping_source, v_user,
    v.done, case when v.done then v_user end, now() - v.mins * interval '1 minute'
  from (values
    ('cili padi', 100, 'g', 'manual', false, 10),
    ('serai', 3, 'batang', 'recipe', false, 25),
    ('daging lembu', 1, 'kg', 'manual', false, 40),
    ('kangkung', 2, 'ikat', 'recipe', false, 55),
    ('roti', 1, 'buku', 'manual', true, 90)
  ) as v(name, quantity, unit, source, done, mins);

  insert into public.purchases
    (household_id, source, total, item_count, items, created_by, created_at)
  select v_home, v.source, 18.85, 2,
    '[{"name":"ayam","quantity":1.5,"unit":"kg","price":16.35},{"name":"sawi","quantity":1,"unit":"ikat","price":2.5}]'::jsonb,
    v_user, now() - v.days * interval '1 day'
  from (values ('receipt', 1), ('checkout', 8), ('receipt', 35), ('checkout', 68), ('receipt', 99))
    as v(source, days);

  insert into public.saved_recipes (household_id, title, recipe, created_by, created_at)
  select v_home, r.recipe ->> 'title', r.recipe, v_user, now() - r.n * interval '1 minute'
  from (values
    (1, '{"title":"Ayam masak kicap","minutes":35,"servings":4,"ingredients":[{"name":"ayam","quantity":"1 kg"},{"name":"kicap manis","quantity":"4 sudu besar"},{"name":"bawang besar","quantity":"2 biji"},{"name":"bawang putih","quantity":"4 ulas"},{"name":"halia","quantity":"1 inci"},{"name":"minyak masak","quantity":"3 sudu besar"}],"steps":["Potong ayam dan goreng separuh masak, kemudian angkat.","Tumis bawang besar, bawang putih dan halia sampai wangi.","Masukkan kicap manis dan sedikit air, kacau rata.","Masukkan ayam dan masak dengan api sederhana sehingga kuah pekat dan ayam masak sepenuhnya."]}'::jsonb),
    (2, '{"title":"Mi goreng udang","minutes":20,"servings":2,"ingredients":[{"name":"mi kuning","quantity":"1 bungkus"},{"name":"udang","quantity":"200 g"},{"name":"sawi","quantity":"1 ikat"},{"name":"telur","quantity":"2 biji"},{"name":"cili padi","quantity":"3 biji"},{"name":"kicap manis","quantity":"2 sudu besar"}],"steps":["Bilas mi dengan air panas dan toskan.","Tumis cili padi, kemudian masukkan udang sehingga bertukar warna.","Pecahkan telur dan kacau.","Masukkan mi, sawi dan kicap manis. Goreng rata selama 3 minit."]}'::jsonb)
  ) as r(n, recipe);

  return v_home;
end;
$$;
revoke execute on function public.start_demo() from public, anon;
grant execute on function public.start_demo() to authenticated;

-- ============================================================
-- 2. Remove guests after a day
-- ============================================================
-- Real accounts and their kitchens are never deleted. If a guest was invited
-- into a real kitchen, only their name comes off what they added there.
create or replace function public.clear_demo_guests()
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_guests uuid[];
begin
  select coalesce(array_agg(id), '{}') into v_guests
  from auth.users
  where is_anonymous and created_at < now() - interval '1 day';

  -- kitchens with nobody left in them but these guests
  delete from public.households h
  where exists (
      select 1 from public.household_members m
      where m.household_id = h.id and m.user_id = any (v_guests)
    )
    and not exists (
      select 1 from public.household_members m
      where m.household_id = h.id and m.user_id <> all (v_guests)
    );

  update public.items set created_by = null where created_by = any (v_guests);
  update public.receipts set uploaded_by = null where uploaded_by = any (v_guests);
  update public.shopping_list_items set added_by = null where added_by = any (v_guests);
  update public.shopping_list_items set completed_by = null where completed_by = any (v_guests);
  update public.purchases set created_by = null where created_by = any (v_guests);
  update public.saved_recipes set created_by = null where created_by = any (v_guests);

  delete from auth.users where id = any (v_guests);
end;
$$;
-- only the nightly job and the SQL Editor may run it
revoke execute on function public.clear_demo_guests() from public, anon, authenticated;

-- every night at 4am Malaysia time (20:00 UTC)
create extension if not exists pg_cron;
select cron.schedule('clear-demo-guests', '0 20 * * *', 'select public.clear_demo_guests()');

-- the API can otherwise keep answering "function not found" for a while
notify pgrst, 'reload schema';
