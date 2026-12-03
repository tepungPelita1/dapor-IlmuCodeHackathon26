# Dapor — Design System

> Rujukan visual: gaya "GroceryMarket" (latar putih, kad bulat lembut, tile kategori pastel, ilustrasi makanan 3D, butang utama navy).
> Prinsip: **bersih, mesra, cepat dibaca atas telefon sebelah tangan.** Web responsif mobile-first + PWA.

---

## 1. Prinsip Reka Bentuk

1. **Putih dulu.** Latar putih, warna hanya pada tile kategori, butang dan badge. Jangan warnakan seluruh skrin.
2. **Makanan jadi hero.** Ilustrasi/emoji 3D besar pada kad. Teks sokong gambar, bukan sebaliknya.
3. **Satu tindakan utama setiap skrin.** Satu butang navy penuh lebar (contoh: "Sahkan & masuk inventori"). Tindakan lain guna butang kecil `+` atau ikon.
4. **Bulat dan lembut.** Tiada sudut tajam, tiada border gelap. Pemisahan guna warna latar lembut, bukan garisan.
5. **Bahasa Malaysia santai.** "Dapur masih kosong", "Biasa beli", "Terima kasih! Resit dah masuk."

---

## 2. Warna

### Token asas

| Token | Hex | Guna |
|---|---|---|
| `--bg` | `#FFFFFF` | Latar halaman |
| `--surface` | `#F6F7F9` | Kad item, input, tile neutral |
| `--surface-2` | `#EEF0F4` | Hover / pressed pada surface |
| `--ink` | `#1E2440` | Teks utama, butang utama (navy) |
| `--ink-2` | `#5B6178` | Teks sekunder |
| `--ink-3` | `#9AA0B4` | Placeholder, label kecil, ikon nav tak aktif |
| `--line` | `#E8EAF0` | Garisan pemisah (guna jarang) |
| `--accent` | `#7C7FF2` | Butang tengah nav (Imbas), focus ring, link |
| `--accent-soft` | `#ECEBFF` | Latar chip terpilih, highlight |

### Pastel kategori (tile & header)

| Kategori | Latar | Teks/ikon | Contoh |
|---|---|---|---|
| Daging & ayam | `#FBE0E0` | `#B4474B` | Ayam, daging |
| Ikan & laut | `#DCE9FB` | `#3A6BB0` | Ikan kembung, udang |
| Sayur & buah | `#E6F4D7` | `#4E8A2C` | Sawi, tomato |
| Barang kering | `#FCEBD3` | `#A86A1E` | Beras, gula, tepung |
| Tenusu & telur | `#FFF6CC` | `#9A7B12` | Susu, telur |
| Sos & perencah | `#F6E1F2` | `#9B4A8C` | Sos cili, kicap |
| Lain-lain | `#EEF0F4` | `#5B6178` | — |

Header skrin kategori (cth. "Sayur & buah") guna latar pastel yang sama + corak garisan kontur nipis (SVG, `opacity: .35`).

### Status

| Token | Hex | Guna |
|---|---|---|
| `--success` | `#3FA34D` / soft `#E3F4E5` | Barang ditanda beli, resit berjaya |
| `--warning` | `#E0962B` / soft `#FDF1DE` | Kuantiti rendah |
| `--danger` | `#E0524F` / soft `#FDE6E5` | Padam, ralat OCR |

### Badge sumber (senarai belian)

| Sumber | Latar | Teks | Label |
|---|---|---|---|
| `recipe` | `#ECEBFF` | `#5A5DD6` | Resepi |
| `manual` | `#F6F7F9` | `#5B6178` | Manual |
| `prediction` | `#E6F4D7` | `#4E8A2C` | Ramalan |

> Dark mode: **KIV.** Buang blok `prefers-color-scheme: dark` dalam `globals.css` supaya app sentiasa putih. Tukar `themeColor` dalam `layout.tsx` ke `#FFFFFF`.

---

## 3. Tipografi

- **Font:** `Plus Jakarta Sans` (Google Fonts, via `next/font/google`) — geometri bulat, sesuai gaya rujukan. Fallback: `system-ui`.
- Nombor (harga, kuantiti): `font-variant-numeric: tabular-nums`.

| Gaya | Saiz / line-height | Berat | Guna |
|---|---|---|---|
| Display | 28 / 34 | 700 | Tajuk skrin ("Sayur & buah"), skrin terima kasih |
| H1 | 22 / 28 | 700 | Nama dapur, tajuk seksyen besar ("Kategori ›") |
| H2 | 18 / 24 | 600 | Tajuk kad resepi, seksyen ("Biasa beli ›") |
| Body | 15 / 22 | 500 | Nama item, teks biasa |
| Small | 13 / 18 | 500 | Kuantiti, unit, meta ("1 kg / 18 RM") |
| Caption | 11 / 14 | 600 | Label nav, badge, eyebrow (huruf biasa, bukan caps) |
| Harga | 17 / 22 | 700 | Harga pada kad item |

Tajuk seksyen diikuti chevron `›` dan boleh tekan (cth. "Kategori ›").

---

## 4. Ruang, Radius, Bayang

**Spacing (4px base):** 4 · 8 · 12 · 16 · 20 · 24 · 32 · 40
- Padding sisi halaman: **20px**
- Jarak antara seksyen: **28–32px**
- Gap grid kad: **12px**

**Radius:**

| Token | Nilai | Guna |
|---|---|---|
| `--r-sm` | 10px | Badge, chip |
| `--r-md` | 16px | Input, butang kecil, item senarai |
| `--r-lg` | 22px | Kad item, tile kategori |
| `--r-xl` | 28px | Kad besar, bottom sheet, header kategori |
| `--r-full` | 999px | Butang `+`, avatar, butang utama |

**Bayang (lembut sahaja):**
- `--shadow-card`: `0 1px 2px rgba(30,36,64,.04), 0 4px 14px rgba(30,36,64,.06)`
- `--shadow-float`: `0 8px 24px rgba(124,127,242,.35)` — butang tengah nav & FAB sahaja

Kad atas latar putih: guna border `1px var(--line)` **atau** `--shadow-card`, jangan dua-dua.

---

## 5. Ikon & Ilustrasi

- **Ikon UI:** `lucide-react`, stroke 1.75, saiz 22 (nav) / 20 (butang). Ganti emoji dalam `BottomNav.tsx`.
- **Ilustrasi makanan:** [Fluent Emoji 3D](https://github.com/microsoft/fluentui-emoji) (lesen MIT) — paling dekat dengan gaya rujukan. Simpan PNG yang dipakai dalam `public/food/` (cth. `chicken.png`, `fish.png`, `tomato.png`).
- Peta `category → ilustrasi` dalam satu fail (`src/lib/food-art.ts`). Item tanpa padanan guna ilustrasi kategori.
- Ilustrasi skrin kosong/terima kasih: satu gambar besar (beg barang, periuk) 160–200px.

---

## 6. Komponen

### Butang

| Varian | Gaya | Contoh |
|---|---|---|
| Primary | Latar `--ink`, teks putih, tinggi 52, radius full, penuh lebar | "Sahkan & masuk inventori", "Senarai saya" |
| Secondary | Latar `--surface`, teks `--ink`, tinggi 48 | "Tambah manual" |
| Ghost | Tiada latar, teks `--accent` | "Imbas lagi" |
| Icon `+` | Bulat 32px, latar `--surface` (atas kad putih) atau putih (atas pastel), ikon `--ink` | Tambah ke senarai |
| Stepper | `−  2  +` dalam pil `--surface`, tinggi 32 | Kuantiti inventori |
| Danger | Teks `--danger`, latar `--danger-soft` | "Padam" |

Pressed state: `scale(.97)` + latar lebih gelap 4%. Sasaran sentuh minimum **44×44px**.

### Kad item (grid 2 lajur)

```
┌─────────────────────┐
│      [ilustrasi]     │  ← 72–88px, tengah, latar putih
│                      │
│ Tomato               │  ← Body 600
│ 1 kg                 │  ← Small, --ink-3
│ RM 6.00        (+)   │  ← Harga + butang +
└─────────────────────┘
```
Latar putih + `--shadow-card`, radius `--r-lg`, padding 14.

### Tile kategori (skrol mendatar)

Lebar 108, tinggi 96, latar pastel kategori, ilustrasi besar keluar sedikit dari sudut kanan atas, label di bawah kiri (Body 600). Tile terakhir separuh terpotong untuk tunjuk boleh skrol.

### Kad ringkasan (atas skrin utama)

Macam kad "Shopping list" rujukan: latar `--accent-soft` atau pastel hijau, radius `--r-xl`.
Isi: label "Senarai belian" · bulatan putih dengan bilangan (cth. `4`) · deretan ilustrasi kecil barang · butang `+` navy · ilustrasi bakul di kanan.

### Item senarai belian

Baris penuh lebar, latar `--surface`, radius `--r-md`, tinggi ≥ 56.
`[checkbox bulat] [ilustrasi 32] Nama · kuantiti      [badge sumber]`
Bila ditanda: teks `line-through` + `--ink-3`, checkbox `--success`, baris turun ke bawah dengan animasi 200ms. Nama ahli yang tanda ("oleh Kirin") dalam Caption.

### Kad resepi

Ilustrasi/gambar atas (nisbah 4:3, radius `--r-lg`), butang bookmark bulat putih di penjuru. Bawah: nama resepi (H2), meta `⏱ 40 min · 3–4 orang`. Bahan yang tiada → chip `--warning-soft` "Kurang: santan, serai" + butang "Tambah ke senarai".

### Input

Tinggi 48, latar `--surface`, tiada border, radius `--r-md`. Focus: ring 2px `--accent`. Label di atas (Small, `--ink-2`).

### Bottom nav

- Latar putih, `border-top: 1px var(--line)`, tinggi 64 + `env(safe-area-inset-bottom)`.
- 5 slot: **Inventori · Senarai · [Imbas] · Resepi · Dapur** (Dapur = tetapan, kod jemputan, ahli).
- Tengah: butang bulat 56px `--accent` dengan ikon kamera putih, naik `-12px`, `--shadow-float`.
- Aktif: ikon & label `--ink`; tak aktif: `--ink-3`. Tiada label di bawah butang Imbas.

### Badge

Pil tinggi 22, padding 0 8, Caption 600, warna ikut jadual §2.

### Bottom sheet

Untuk tambah item manual / edit item. Radius atas `--r-xl`, handle kecil 36×4 `--line`, overlay `rgba(30,36,64,.35)`.

### Toast

Pil navy di atas bottom nav, teks putih, ikon ✓, hilang selepas 2.5s. Contoh: "3 barang masuk inventori".

---

## 7. Skrin

| Route | Skrin | Susun atur |
|---|---|---|
| `/` | **Inventori** | Header (logo Dapor + nama dapur + avatar ahli) → carian → kad ringkasan senarai belian → "Kategori ›" (tile skrol) → "Biasa beli ›" / "Semua barang" (grid 2 lajur) |
| `/kategori/[slug]` *(pilihan)* | **Kategori** | Header pastel penuh dengan butang ← , tajuk Display, ilustrasi bertindih → grid kad item |
| `/scan` | **Imbas resit** | Kawasan kamera/upload besar (latar `--surface`, radius `--r-xl`, ikon kamera) → petua ringkas → butang primary "Ambil gambar resit" |
| `/scan` (proses) | **Membaca resit** | Gambar resit kecil + skeleton baris + teks "Sedang baca resit…" |
| `/scan` (review) | **Semak barang** | Senarai baris boleh edit (nama, qty, unit, harga) + padam; jumlah di bawah; butang primary melekat di bawah "Sahkan & masuk inventori (8)" |
| `/scan` (siap) | **Terima kasih** | Gaya skrin tengah rujukan: ilustrasi beg barang besar, Display "Resit dah masuk!", Small "8 barang ditambah ke dapur", deretan ilustrasi kecil dalam pil `--surface` + bulatan `--accent` bilangan, butang primary "Lihat inventori" |
| `/senarai` | **Senarai belian** | Tajuk + bilangan, kumpulan "Belum beli" / "Dah beli", badge sumber, FAB `+` |
| `/resepi` | **Resepi** | Butang "Cadang resepi dari dapur saya" → 3 kad resepi → butiran: bahan (ada ✓ / kurang) + langkah bernombor |
| `/login`, `/signup` | **Auth** | Ilustrasi atas, Display "Selamat datang ke Dapor", input, butang primary |
| `/onboarding` | **Cipta / sertai dapur** | Dua kad pilihan besar: "Cipta dapur baru" / "Masuk kod jemputan" |

### Keadaan kosong & loading

- Kosong: ilustrasi 160px + satu ayat + satu butang. Cth. inventori kosong → "Dapur masih kosong" + "Imbas resit pertama".
- Loading: skeleton `--surface` dengan shimmer, bentuk sama dengan kad sebenar. Jangan guna spinner penuh skrin.
- Ralat OCR: kad `--danger-soft`, "Resit kabur sikit. Cuba ambil gambar lagi dalam cahaya terang."

---

## 8. Responsif (web + PWA)

| Lebar | Susun atur |
|---|---|
| < 640px | Mobile: 1 lajur, grid kad 2 lajur, bottom nav |
| 640–1023px | Kandungan `max-width: 560px` di tengah, grid kad 3 lajur, bottom nav kekal |
| ≥ 1024px | Sidebar kiri 240px (nav menegak, butang Imbas jadi butang primary), kandungan `max-width: 960px`, grid kad 4 lajur, senarai belian boleh jadi panel kanan |

**PWA:**
- `manifest.webmanifest`: `name: "Dapor"`, `background_color: #FFFFFF`, `theme_color: #FFFFFF`, `display: standalone`.
- Ikon 192/512 + maskable: logo Dapor atas latar `--accent`.
- Hormat `safe-area-inset-*` (top untuk header, bottom untuk nav).
- Tiada hover-only interaction; semua tindakan boleh dibuat dengan tap.

---

## 9. Gerakan

- Durasi: 150ms (tekan), 200ms (masuk/keluar elemen), 300ms (bottom sheet, peralihan skrin).
- Easing: `cubic-bezier(.2,.8,.2,1)`.
- Item baru masuk senarai (realtime dari ahli lain): fade + slide 8px dari atas, latar `--accent-soft` berkelip sekali.
- Hormat `prefers-reduced-motion: reduce` — matikan slide/scale, kekalkan fade.

---

## 10. Aksesibiliti

- Kontras teks ≥ 4.5:1. Teks atas pastel guna warna teks kategori (bukan `--ink-3`).
- Fokus papan kekunci: ring 2px `--accent`, offset 2px.
- Ikon sahaja → wajib `aria-label` BM ("Tambah ke senarai", "Imbas resit").
- Warna bukan satu-satunya isyarat: badge sumber ada teks, barang dah beli ada line-through.
- Saiz teks minimum 13px untuk kandungan; 11px hanya untuk label nav/badge.

---

## 11. Token dalam Tailwind v4 (`src/app/globals.css`)

```css
@import "tailwindcss";

@theme {
  --color-bg: #ffffff;
  --color-surface: #f6f7f9;
  --color-surface-2: #eef0f4;
  --color-ink: #1e2440;
  --color-ink-2: #5b6178;
  --color-ink-3: #9aa0b4;
  --color-line: #e8eaf0;
  --color-accent: #7c7ff2;
  --color-accent-soft: #ecebff;

  --color-meat: #fbe0e0;    --color-meat-ink: #b4474b;
  --color-fish: #dce9fb;    --color-fish-ink: #3a6bb0;
  --color-veg: #e6f4d7;     --color-veg-ink: #4e8a2c;
  --color-dry: #fcebd3;     --color-dry-ink: #a86a1e;
  --color-dairy: #fff6cc;   --color-dairy-ink: #9a7b12;
  --color-sauce: #f6e1f2;   --color-sauce-ink: #9b4a8c;

  --color-success: #3fa34d; --color-success-soft: #e3f4e5;
  --color-warning: #e0962b; --color-warning-soft: #fdf1de;
  --color-danger: #e0524f;  --color-danger-soft: #fde6e5;

  --radius-sm: 10px;
  --radius-md: 16px;
  --radius-lg: 22px;
  --radius-xl: 28px;

  --shadow-card: 0 1px 2px rgb(30 36 64 / .04), 0 4px 14px rgb(30 36 64 / .06);
  --shadow-float: 0 8px 24px rgb(124 127 242 / .35);

  --font-sans: var(--font-jakarta), system-ui, sans-serif;
  --ease-soft: cubic-bezier(.2, .8, .2, 1);
}

body {
  background: var(--color-bg);
  color: var(--color-ink);
  font-family: var(--font-sans);
}
```

Guna: `bg-surface`, `text-ink-2`, `rounded-lg`, `shadow-card`, `bg-veg text-veg-ink`.
Dalam `layout.tsx`: tukar Geist → `Plus_Jakarta_Sans({ variable: "--font-jakarta", subsets: ["latin"] })`, dan `body` className `bg-bg text-ink` (bukan `bg-neutral-50`).

---

## 12. Jangan

- ❌ Latar kelabu/krim seluruh halaman — putih sahaja.
- ❌ Oren sebagai warna utama (warna lama `#f97316` dibuang).
- ❌ Border gelap atau bayang tebal.
- ❌ Lebih dari satu butang primary dalam satu skrin.
- ❌ Emoji sebagai ikon navigasi (guna lucide); emoji/ilustrasi hanya untuk makanan.
- ❌ Teks HURUF BESAR semua untuk label.
