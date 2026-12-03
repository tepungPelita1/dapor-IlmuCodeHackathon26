# Dapor 🍳

Dapur digital keluarga — inventori auto dari resit, cadangan resepi ikut barang yang ada, senarai belian disinkronkan dalam masa nyata dengan keluarga.

> Hackathon ILMUcode 2026 · 1–8 Disember 2026

## Stack

- **Next.js 16** (App Router) + TypeScript + Tailwind CSS v4
- **Supabase** — Postgres, Auth (email + password), RLS, Realtime
- **Vercel** — hosting, region Singapore
- Domain: `dapor.ajamlab.my`

## Branches / pembahagian tugas

| Branch | Owner | Skop |
|--------|-------|------|
| `feat/scan-receipt` | Iffat | Upload gambar → `/api/scan-receipt` (vision LLM) → skrin review → commit ke inventori |
| `feat/recipe-suggest` | Aizam | Inventori → `/api/suggest-recipes` (LLM BM) → 3 resepi + bahan kurang → tambah ke senarai beli |
| `feat/household-realtime` | Kirin | Household create/join (invite code), realtime sync senarai belian, dashboard |
| `feat/shared-ui` | Sokongan | Skrin review, komponen kongsi (card, badge sumber, layout, bottom nav) |

Merge ke `main` melalui PR.

## Setup

```bash
git clone https://github.com/tepungPelita1/dapor-IlmuCodeHackathon26.git
cd dapor-IlmuCodeHackathon26
npm install
cp .env.example .env.local   # isi dengan nilai Supabase + ILMU dari team lead
```

Skema database: jalankan `supabase/migrations/001_initial_schema.sql` dalam **Supabase SQL Editor** (sudah diaplikasikan pada project produksi oleh team lead).

## Konvensyen

- Bahasa UI: **Bahasa Malaysia**
- Nama item: lowercase + trim (`sos cili`, bukan `Sos Cili `) — konsistensi nama penting untuk merge item sama
- `unit` nullable — simpan apa resit kata ("kg", "biji", "pkg"), jangan normalize ke gram
- Semua panggilan AI/OCR **mesti** melalui route handlers server-side (`src/app/api/*`) — API key tak pernah sampai ke browser
- Semua query client mesti guna Supabase client dengan session user — RLS handle kebenaran
