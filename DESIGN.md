# Dapor: sistem reka bentuk "Rak dapur"

App ini nampak macam rak dapur sebenar. Setiap barang berdiri atas rak dalam bekasnya, dan paras dalam bekas ialah stok sebenar. Orang tahu apa yang habis dengan sekali pandang, tanpa membaca nombor.

Warna datang dari pinggan enamel: badan putih, bibir navy.

## 1. Prinsip

1. **Gambar itu data.** Balang separuh penuh bermaksud stok tinggal separuh. Jangan lukis paras hiasan.
2. **Putih dan navy sahaja.** Warna lain datang dari makanan dalam lukisan. Jangan letak kotak berwarna di belakang makanan.
3. **Merah bermaksud masalah.** Barang habis, tinggal sikit, ralat, atau padam. Tak pernah untuk hiasan.
4. **Tajuk memberitahu sesuatu.** "Cili padi dah habis. Kicap manis tinggal sikit.", bukan "Selamat petang".
5. **Satu tindakan utama setiap skrin.**
6. **Ayat macam orang rumah bercakap.** "Dah habis", "tinggal sikit", "susun atas rak".

## 2. Warna

Sumber sebenar ialah `src/app/globals.css`. Guna kelas token (`bg-accent`, `text-ink-2`), bukan hex. Lukisan SVG dalam `components/pantry/` ialah satu-satunya tempat yang boleh ada hex.

| Token | Hex | Guna |
|---|---|---|
| `bg` | `#ffffff` | Latar semua skrin |
| `ink` | `#14244d` | Teks utama |
| `ink-2` | `#4c5b84` | Teks sokongan |
| `ink-3` | `#596891` | Placeholder |
| `accent` | `#17306b` | Papan rak, butang utama, garis nav, fokus |
| `line` | `#d5dded` | Garis pemisah dan bayang rak |
| `surface`, `surface-2` | `#f1f4fa`, `#e2e8f3` | Hover, skeleton |
| `accent-soft` | `#e6ecf7` | Baris yang baru sampai, avatar |
| `danger`, `warning` | `#b8281f` | Habis, tinggal sikit, ralat, padam |
| `success` | `#1f7a45` | Barang dah dibeli, berjaya |

Tiada dark mode buat masa ini.

## 3. Huruf

**Gabarito** untuk semua, melalui `next/font`.

| Guna | Saiz / tinggi baris | Berat |
|---|---|---|
| Tajuk skrin | 31 / 33 | 800 |
| Tajuk sheet, skrin kosong | 23 / 28 | 800 |
| Nama rak, seksyen | 18 / 24 | 700 |
| Teks biasa, nama barang dalam senarai | 16–17 / 23 | 400–600 |
| Nama barang atas rak, label | 15 / 18 | 600 |
| Kuantiti, meta | 14 / 18 | 400, `tabular-nums` |

Paling kecil 14px. Tiada teks huruf besar semua.

## 4. Bentuk

- Butang dan input: sudut 8px. Kotak: 10px. Tiada bentuk pil. Bulat penuh hanya untuk checkbox dan avatar.
- Pemisah baris: garis 2px `line`. Jangan bungkus setiap baris dalam kad kelabu.
- Tiada bayang kabur. Kedalaman ditunjuk dengan garis padu di bawah papan rak.
- Sasaran sentuh sekurang-kurangnya 44px.

## 5. Lukisan (`src/app/components/pantry/`)

| Fail | Kerja |
|---|---|
| `Container.tsx` | Satu barang dalam bekasnya, penuh ikut stok |
| `Shelf.tsx` | Satu rak: barang, papan, nama, kuantiti |
| `Plank.tsx` | Papan rak sahaja |
| `Scene.tsx` | Gambar untuk skrin kosong: beg, bakul, resit, periuk |
| `src/lib/pantry-art.ts` | Nama barang → jenis bekas, warna, paras |

- **Dituang** (beras, gula, kicap, minyak, susu): paras = `quantity / full_quantity`.
- **Dikira** (telur, bawang, kotak santan): dilukis satu per satu.
- **Habis**: balang garis putus-putus merah. Tempatnya kekal atas rak.
- Barang yang tak dikenali dapat balang biasa. Untuk menambah lukisan, tambah satu baris dalam `BY_NAME` atau `BY_ART`.
- Lukisan sentiasa `aria-hidden`; nama dan kuantiti mesti ada sebagai teks di sebelahnya.

## 6. Skrin

| Route | Susunan |
|---|---|
| `/` | Ayat tentang apa yang habis, kemudian rak: Peti sejuk, Sayur dan buah, Rak kering, Lain-lain. Empat barang sebaris di telefon, lapan di desktop. Tekan barang untuk ubah kuantiti. |
| `/scan` | Ambil gambar, semak barang satu per satu, susun atas rak |
| `/senarai` | Tulis barang di atas, tanda bila beli. Barang ditanda dipotong garis navy. |
| `/resepi` | Pilih bahan dari rak, dapat cadangan |
| `/dapur` | Kod jemputan, ahli, belanja, sejarah |

Nav telefon: Rak, Senarai, **Imbas resit** (butang navy), Resepi, Dapur. Dari 1024px, nav pindah ke sisi kiri.

## 7. Gerakan

150ms untuk tekan, 200ms untuk masuk dan keluar, 300ms untuk sheet. Hormat `prefers-reduced-motion`.

## 8. Jangan

- Ungu, lavender, gradient, atau kotak pastel ikut kategori.
- Emoji atau gambar 3D untuk makanan.
- Pil di merata tempat.
- Kad dalam kad.
- Warna sebagai satu-satunya isyarat: "Habis" mesti ditulis juga.
