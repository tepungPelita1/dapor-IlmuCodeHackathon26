# Guide Setup Supabase — Dapor

Ikut langkah ni (~10 minit). Buat sekali sahaja, oleh team lead (Aizam).

## 1. Create project

1. Pergi ke **https://supabase.com** dan log masuk (boleh guna GitHub).
2. Klik **New project**.
3. Isi:
   - **Name**: `dapor`
   - **Database Password**: cipta password kuat dan **simpan dalam tempat selamat** (password manager) — kalau hilang, susah nak reset.
   - **Region**: `Southeast Asia (Singapore)` — paling dekat dengan Malaysia, latency rendah.
4. Klik **Create new project** dan tunggu ~2 minit sampai provisioning habis.

## 2. Jalankan skema database

1. Dalam dashboard project, klik **SQL Editor** (ikon terminal, kiri).
2. Klik **New query**.
3. Buka fail `supabase/migrations/001_initial_schema.sql` dari repo ini, **copy seluruh kandungan**, tampal dalam SQL Editor.
4. Klik **Run** (atau Ctrl+Enter). Patut keluar "Success. No rows returned".
5. Kalau nak double-check: pergi **Table Editor** — patut nampak 6 tables: `households`, `household_members`, `items`, `receipts`, `shopping_lists`, `shopping_list_items`.

## 3. On-kan Realtime

Skema dah `alter publication supabase_realtime add table items, shopping_list_items` — tapi untuk realtime berfungsi:

1. Pergi ke **Database → Replication** (kiri).
2. Klik pada `supabase_realtime` publication → tab **Source**.
3. Sahkan `items` dan `shopping_list_items` tersenarai dan enabled. Kalau tak, toggle on.

## 4. Configure Authentication

1. Pergi ke **Authentication → Sign In / Providers** (atau URL Configuration ikut versi dashboard).
2. Pastikan **Email provider** enabled (default: on).
3. Pergi **Authentication → URL Configuration**:
   - **Site URL**: `https://dapor.ajamlab.my`
   - **Redirect URLs**: tambah `http://localhost:3000` (untuk dev team) dan `https://dapor.ajamlab.my`.
4. (Pilihan) Untuk dev pantas: **Authentication → Policies** boleh matikan "Confirm email" supaya signup terus jadi tanpa klik link email. **Ingat untuk tukar balik kalau organizer perlukan akaun sebenar.**

## 5. Storage bucket untuk gambar resit (untuk Iffat)

1. Pergi ke **Storage** (kiri).
2. Klik **New bucket** → Name: `receipts` → **Public bucket: OFF** (private — akses guna signed URL).
3. RLS pada bucket: tambah policy — `SELECT` dan `INSERT` untuk authenticated users. (Iffat boleh refine kemudian; basic policy cukup untuk mula.)

## 6. Ambil kunci API

1. Pergi ke **Project Settings → API** (gear icon, kiri bawah).
2. Copy 3 nilai ni dan hantar kepada team lead / letak dalam `.env.local`:

   ```
   NEXT_PUBLIC_SUPABASE_URL   = Project URL  (https://xxxx.supabase.co)
   NEXT_PUBLIC_SUPABASE_ANON_KEY = anon public key
   SUPABASE_SERVICE_ROLE_KEY  = service_role key (RAHSIA — server sahaja!)
   ```

3. `.env.local` tak akan masuk git (dah dalam `.gitignore`) — edarkan nilai ni melalui WhatsApp/Discord terus kepada ahli, **jangan commit mana-mana kunci**.

## 7. Test (team lead)

```bash
npm run dev
```

Buka `http://localhost:3000` — patut boleh: daftar akaun → cipta dapur → nampak kod jemputan → tambah barang manual.
Register akaun kedua (incognito window), join dengan kod jemputan yang sama → patut nampak barang yang sama. Kalau jalan, Hari 1 Definition of Done tercapai (lokal).

---

## Troubleshooting

| Masalah | Fix |
|---------|-----|
| `relation "households" does not exist` | Skema belum dijalankan — ulang langkah 2 |
| Row return kosong walaupun data ada | RLS policy tak match — pastikan kamu dah insert row `household_members` melalui app (bukan SQL editor, sebab `auth.uid()` kosong) |
| Signup tak masuk | Check Authentication → Users; kalau confirm email on, check inbox |
| Realtime tak sync | Check langkah 3; fallback: polling setiap 5 saat |
