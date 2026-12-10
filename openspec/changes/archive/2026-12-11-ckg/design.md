# Design — CKG! Cek Kesehatan Gratis

## Stack
- Web artifact **static** (single-file `index.html` diekspor ke `src/`):
  HTML + CSS + vanilla JS, tanpa build step. Alasan: data statis, state
  lokal saja, harus ringan di HP.
- Font: **Plus Jakarta Sans** (Google Fonts) — huruf rancangan Indonesia,
  cocok dengan topik; fallback system sans.
- Tanpa framework CSS. Ikon: SVG inline buatan sendiri (satu gaya garis,
  stroke 1.8). Tanpa emoji sebagai ikon (boleh nol emoji di UI).

## Dunia visual (mode: Operate — visitor menyelesaikan tugas)
- Tema "puskesmas modern yang ramah": latar krem hangat `#FBF7EF`,
  permukaan putih, tinta hijau tua `#0E3B2E`, aksen utama teal kesehatan
  `#0E7C66`, aksen kedua koral hangat `#E4572E` untuk momen "hadiah"
  dan peringatan, kuning lembut `#F6C445` untuk sorotan.
- Kartu hasil "berhak" memakai hijau tua penuh dengan teks krem — kontras
  kuat, terasa seperti kartu hadiah.
- Tipografi: judul besar 30–40px, bobot 800, tracking -0.03em; tubuh 16px,
  measure nyaman; angka rupiah tabular.
- Gerakan: satu momen authored — confetti saat hasil berhak muncul; sisanya
  transisi halus (ease-out eksponensial) pada accordion, count-up angka,
  dan progress checklist. Tidak ada animasi masuk di tiap section.
- Browser surfaces: selection teal, focus ring terlihat, scrollbar tipis
  bertema, underline offset pada tautan.

## Struktur halaman (mobile-first, satu kolom, max-width 680px)
1. Header tipis: logo "CKG!" + label "Program Kemenkes RI".
2. Hero: judul "Hadiah ulang tahun dari negara, ternyata bisa diambil
   kapan saja." + subcopy + angka 114 juta+ (count-up) + CTA "Cek jatahku".
3. Cek Jatahku (form + kartu hasil + countdown cincin + tombol sudah cek).
4. Keluarga Saya (daftar profil + tambah profil).
5. Pemeriksaan per Kelompok Usia (accordion 5 kelompok).
6. Nilai Kalau Bayar Sendiri (per kelompok, rincian bisa dibuka).
7. Cara Daftar (3 jalur, tab atau kartu bertumpuk + tombol salin WA).
8. Checklist Persiapan (progress bar + reset).
9. Mitos vs Fakta (5 kartu).
10. Setelah Cek, Terus Apa? (3 alur).
11. Footer: disclaimer + kanal resmi + sumber + "data tersimpan hanya di HP".

## Arsitektur (ikut ARCHITECTURE.md §1 — pola static)
```
index.html
  <style>  # token :root → komponen → responsif
  <body>   # struktur + mounting point
  <script> # IIFE, satu objek state, modul store (localStorage)
```
- **STATE** — satu objek `state`: `{ profiles: [], checkedThisYear: {},
  checklist: {}, lastResult: null }`.
- **DATA** — konstanta terpisah: `GROUPS` (5 kelompok + pemeriksaan +
  catatan + harga perkiraan per item), `MYTHS`, `STEPS` (3 jalur),
  `CHECKLIST_ITEMS`, `FOLLOWUP`.
- **STORE** — satu modul `store` untuk semua baca/tulis localStorage
  (key `ckg-v1`); tidak ada akses localStorage di luar modul ini.
- **RENDER** — fungsi murni `render*()` per section: state → DOM.
- **EVENTS** — handler tipis: baca input → update state → render.
- **LOGIC** — fungsi bernama terpisah: `ageOn(date, today)`,
  `groupFor(ageYears, ageDays)`, `nextBirthday(date, today)`,
  `packageValue(groupId, sex, ageYears)`, `daysUntilBirthday`.
- Tidak ada god component: tiap section fungsinya sendiri, file dipecah
  secara logis lewat komentar section (tetap satu file karena artifact
  static diekspor sebagai satu HTML).

## State — lima keranjang
- **Lokal**: form input, accordion terbuka, tab jalur daftar.
- **URL**: tidak dipakai (bukan state shareable).
- **Server**: tidak ada.
- **Global client UI**: state aplikasi di `state` + `store` (localStorage).
- **Form**: validasi manual di handler (tanggal wajib & tidak di masa depan).

## Detail implementasi penting
- Hitung usia: tahun penuh pada hari ini; bayi 0–2 hari → kelompok bayi
  baru lahir; 0–11 bulan → balita + catatan "bayi 1–11 bulan memakai jalur
  KIA, bukan CKG umum" (sesuai sumber).
- Countdown ulang tahun: hari sampai ulang tahun berikutnya; bila hari ini
  ulang tahun → "Hari ini ulang tahunmu!".
- Jatah tahun berjalan: tahun = tahun kalender berjalan (dinamis, bukan
  hardcode 2026); tombol "sudah cek" menyimpan per profil per tahun.
- Confetti: partikel canvas ringan buatan sendiri (~80 partikel, 1,6 detik),
  hanya saat hasil berhak pertama kali muncul per sesi.
- Count-up 114 juta: IntersectionObserver, 1,2 detik.
- Salin nomor WA: `navigator.clipboard` dengan fallback `execCommand`,
  umpan balik "Tersalin" 2 detik.
- Aksesibilitas: semua tombol `<button>`, accordion `aria-expanded`,
  label form terasosiasi, kontras ≥ 4.5:1, focus ring terlihat.

## Verifikasi
- `tests/verify.js` (jsdom): alur cek jatah untuk tiap kelompok usia,
  toggle sudah-cek, tambah/hapus profil keluarga, checklist + progress,
  accordion, salin WA (stub clipboard), nilai paket per kelompok, dan
  hitung usia tepi (ultah hari ini, 29 Feb, bayi 2 hari). Target: semua
  hijau, 0 console error.
