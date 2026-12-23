-- Local demo data. Runs on `supabase start` / `npm run db:reset` only,
-- never against the hosted project.
-- Log in with ibu@dapor.test or kirin@dapor.test, password: dapor-lokal

insert into auth.users (
  instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
  raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
  confirmation_token, recovery_token, email_change, email_change_token_new
)
select '00000000-0000-0000-0000-000000000000', u.id::uuid, 'authenticated',
  'authenticated', u.email, extensions.crypt('dapor-lokal', extensions.gen_salt('bf')),
  now(), '{"provider":"email","providers":["email"]}', '{}', now(), now(), '', '', '', ''
from (values
  ('a0000000-0000-4000-8000-000000000001', 'ibu@dapor.test'),
  ('a0000000-0000-4000-8000-000000000002', 'kirin@dapor.test'),
  ('a0000000-0000-4000-8000-000000000003', 'orang-luar@dapor.test')
) as u(id, email);

insert into auth.identities (provider_id, user_id, identity_data, provider, last_sign_in_at, created_at, updated_at)
select id::text, id, jsonb_build_object('sub', id::text, 'email', email), 'email', now(), now(), now()
from auth.users where email like '%@dapor.test';

insert into public.households (id, name, invite_code)
values ('b0000000-0000-4000-8000-000000000001', 'Dapur Keluarga Aizam', 'DAPOR1');

insert into public.household_members (household_id, user_id, display_name, joined_at) values
  ('b0000000-0000-4000-8000-000000000001', 'a0000000-0000-4000-8000-000000000001', 'Ibu', now() - interval '90 days'),
  ('b0000000-0000-4000-8000-000000000001', 'a0000000-0000-4000-8000-000000000002', 'Kirin', now() - interval '80 days');

insert into public.items (household_id, name, quantity, unit, price, last_purchased_at, created_by)
select 'b0000000-0000-4000-8000-000000000001', v.name, v.quantity, v.unit, v.price,
  now() - v.days * interval '1 day', 'a0000000-0000-4000-8000-000000000001'
from (values
  ('ayam', 1.5, 'kg', 10.90, 1), ('ikan kembung', 0.5, 'kg', 14.00, 2),
  ('udang', 0.4, 'kg', 32.00, 2), ('telur', 12, 'biji', 0.48, 4),
  ('beras', 5, 'kg', 5.20, 12), ('bawang besar', 6, 'biji', 0.60, 4),
  ('bawang putih', 2, 'labu', 1.20, 4), ('cili padi', 0, 'g', 0.03, 9),
  ('sawi', 1, 'ikat', 2.50, 1), ('tomato', 5, 'biji', 0.70, 1),
  ('lobak merah', 3, 'biji', 0.90, 6), ('sos cili', 1, 'botol', 5.40, 20),
  ('kicap manis', 1, 'botol', 6.20, 25), ('minyak masak', 2, 'kg', 6.90, 15),
  ('santan', 3, 'kotak', 3.10, 8), ('susu segar', 1, 'liter', 7.90, 3),
  ('mentega', 1, 'bar', 8.50, 18), ('mi kuning', 2, 'bungkus', 1.60, 2),
  ('halia', 1, 'ketul', 1.50, 7), ('pisang', 6, 'biji', 0.50, 1)
) as v(name, quantity, unit, price, days);

-- some containers are partly used, so levels differ on the shelf
update public.items set full_quantity = v.full_quantity
from (values ('kicap manis', 5), ('minyak masak', 3), ('beras', 10), ('telur', 30),
  ('cili padi', 100), ('halia', 3), ('susu segar', 2), ('santan', 4)) as v(name, full_quantity)
where items.name = v.name;

insert into public.shopping_lists (id, household_id)
values ('c0000000-0000-4000-8000-000000000001', 'b0000000-0000-4000-8000-000000000001');

insert into public.shopping_list_items
  (shopping_list_id, name, quantity, unit, source, added_by, is_completed, completed_by, created_at)
select 'c0000000-0000-4000-8000-000000000001', v.name, v.quantity, v.unit,
  v.source::public.shopping_source, v.by::uuid, v.done,
  case when v.done then 'a0000000-0000-4000-8000-000000000002'::uuid end,
  now() - v.mins * interval '1 minute'
from (values
  ('cili padi', 100, 'g', 'manual', 'a0000000-0000-4000-8000-000000000001', false, 10),
  ('serai', 3, 'batang', 'recipe', 'a0000000-0000-4000-8000-000000000001', false, 25),
  ('daging lembu', 1, 'kg', 'manual', 'a0000000-0000-4000-8000-000000000002', false, 40),
  ('kangkung', 2, 'ikat', 'recipe', 'a0000000-0000-4000-8000-000000000002', false, 55),
  ('keju', 1, 'pek', 'manual', 'a0000000-0000-4000-8000-000000000001', false, 70),
  ('roti', 1, 'buku', 'manual', 'a0000000-0000-4000-8000-000000000001', true, 90)
) as v(name, quantity, unit, source, by, done, mins);

insert into public.purchases (household_id, source, total, item_count, items, created_by, created_at)
select 'b0000000-0000-4000-8000-000000000001', v.source, v.total, v.n,
  '[{"name":"ayam","quantity":1.5,"unit":"kg","price":16.35},{"name":"sawi","quantity":1,"unit":"ikat","price":2.5}]'::jsonb,
  'a0000000-0000-4000-8000-000000000001', now() - v.days * interval '1 day'
from (values
  ('receipt', 86.40, 9, 1), ('checkout', 42.10, 5, 8), ('receipt', 121.75, 14, 16),
  ('receipt', 188.20, 17, 35), ('checkout', 64.00, 6, 44), ('receipt', 212.90, 21, 68),
  ('receipt', 174.30, 15, 99), ('receipt', 236.55, 22, 128), ('receipt', 158.80, 13, 150)
) as v(source, total, n, days);
