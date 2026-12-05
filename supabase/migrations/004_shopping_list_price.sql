-- Harga pada senarai belian — supaya harga yang dimasukkan di senarai
-- mengalir ke inventori bila barang ditanda "dah beli".
-- Jalankan dalam Supabase SQL Editor. Selamat untuk jalankan semula.

alter table public.shopping_list_items
  add column if not exists price numeric;
