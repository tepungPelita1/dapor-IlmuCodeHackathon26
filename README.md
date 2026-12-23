# Dapor 🍳

Dapur digital keluarga — inventori auto dari resit, cadangan resepi ikut barang yang ada, senarai belian disinkronkan dalam masa nyata dengan keluarga.

> Hackathon ILMUcode 2026 · 1–8 Disember 2026

## Stack

- **Next.js 16** (App Router) + TypeScript + Tailwind CSS v4
- **Supabase** — Postgres, Auth (email + password), RLS, Realtime
- **Vercel** — hosting, region Singapore
- Domain: `dapor.ajamlab.my`

## Setup

```bash
git clone https://github.com/tepungPelita1/dapor-IlmuCodeHackathon26.git
cd dapor-IlmuCodeHackathon26
npm install
cp .env.example .env.local   # isi nilai Supabase + ILMU
```

### Jalankan secara lokal (tanpa Supabase online)

Perlu Docker Desktop dan [Supabase CLI](https://supabase.com/docs/guides/cli).

```bash
npm run db:start    # Supabase lokal + data demo
npm run dev:local   # http://localhost:3000
```

Akaun demo (lokal sahaja): `ibu@dapor.test` atau `kirin@dapor.test`, kata laluan `dapor-lokal`.
`npm run db:reset` memulangkan data demo asal.

### Guna Supabase online

Ikut [docs/SUPABASE_SETUP.md](docs/SUPABASE_SETUP.md), kemudian `npm run dev`.

### Semakan

```bash
npm run lint
npm test
npm run build
```

## Konvensyen

- Bahasa UI: **Bahasa Malaysia**
- Nama item: lowercase + trim (`sos cili`, bukan `Sos Cili `) — konsistensi nama penting untuk merge item sama
- `unit` nullable — simpan apa resit kata ("kg", "biji", "pkg"), jangan normalize ke gram
- Semua panggilan AI/OCR **mesti** melalui route handlers server-side (`src/app/api/*`) — API key tak pernah sampai ke browser
- Semua query client mesti guna Supabase client dengan session user — RLS handle kebenaran
