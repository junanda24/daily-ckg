# CKG! — Cek Kesehatan Gratis

**Hadiah ulang tahun dari negara, ternyata bisa diambil kapan saja.**

CKG! adalah web app mobile-first yang menjawab satu pertanyaan yang ditanyakan
jutaan orang Indonesia setiap tahun: *"kapan giliran saya cek kesehatan gratis
dari pemerintah, dan apa saja yang saya dapat?"*

Cek Kesehatan Gratis (CKG) adalah program Kementerian Kesehatan: pemeriksaan
lengkap gratis, sekali setahun, untuk semua umur — dari bayi baru lahir sampai
lansia. Aturan terbarunya justru jarang diketahui: **tidak perlu menunggu ulang
tahun lagi, tidak wajib peserta BPJS aktif** — bisa daftar kapan saja lewat
SATUSEHAT Mobile, WhatsApp resmi Kemenkes, atau datang langsung ke puskesmas.
Sampai 1 November 2026 sudah **114 juta warga** ikut, dari target 130 juta.

## Kenapa ide ini dipilih

Hampir semua orang mengira CKG cuma bisa dipakai pas ulang tahun dan cuma buat
peserta BPJS. Keduanya sudah tidak benar sejak 9 Februari 2026 (Kepmenkes
HK.01.07/MENKES/84/2026). Ini "hadiah dari negara" yang sudah dibayar pajak
kita, tapi banyak yang tidak pernah mengklaim karena tidak tahu caranya. Nilai
paket dewasanya saja kalau bayar sendiri di lab: perkiraan **Rp 1.415.000**.

## Fitur

- **Cek Jatahku** — isi nama, tanggal lahir, jenis kelamin → usia, kelompok
  usia, daftar pemeriksaan yang didapat (tersaring usia & jenis kelamin),
  status berhak CKG tahun ini, countdown ke ulang tahun berikutnya (cincin
  hari), tombol "Saya sudah cek tahun ini" (jatah berikutnya 1 Januari tahun
  depan, tahun dinamis), confetti saat hasil berhak muncul.
- **Keluarga Saya** — simpan sampai 6 profil (anak, pasangan, orang tua),
  masing-masing dengan kelompok usia dan status jatah; klik nama profil untuk
  mengisi form; hapus dengan dialog konfirmasi. Tersimpan di HP.
- **Pemeriksaan per Kelompok Usia** — accordion 5 kelompok (bayi baru lahir,
  balita 1–6, sekolah 7–17, dewasa 18–59, lansia 60+) dengan daftar
  pemeriksaan resmi Kepmenkes; kelompokmu otomatis terbuka dan ditandai.
- **Berapa Nilainya Kalau Bayar Sendiri** — perkiraan harga pasaran lab/klinik
  2026 per item (berlabel jelas sebagai perkiraan), dijumlah per kelompok
  (dewasa Rp 1.415.000, sekolah Rp 215.000, balita Rp 85.000; bayi baru lahir
  "tak ternilai", tanpa rupiah).
- **Cara Daftar** — 3 jalur resmi langkah demi langkah (SATUSEHAT Mobile,
  WhatsApp chatbot 0811-1050-0567, datang langsung ke puskesmas) + tombol
  salin nomor + peringatan penipuan (hanya nomor resmi Kemenkes).
- **Checklist Persiapan** — 7 item interaktif dengan progress bar, tersimpan
  (KTP/KIA/KK, buku KIA, buku lansia, nomor WA aktif, catatan obat & riwayat,
  skrining mandiri, puasa 8–10 jam bila 40+).
- **Mitos vs Fakta** — 5 kesalahpahaman paling umum, dijawab singkat.
- **Setelah Cek, Terus Apa?** — alur tindak lanjut: normal, faktor risiko,
  ditemukan penyakit (obat gratis 15 hari pertama, rujukan via JKN).

## Cara pakai

1. Buka link hasil di bawah.
2. Isi tanggal lahir (dan jenis kelamin) di **Cek Jatahku**, lalu tekan
   "Lihat jatah & pemeriksaanku".
3. Tambahkan anggota keluarga di **Keluarga Saya** supaya tidak isi tanggal
   lahir berulang kali.
4. Ikuti **Cara Daftar** lewat jalur yang paling mudah, lalu centang
   **Checklist Persiapan** sebelum berangkat.

Semua data profil hanya tersimpan di HP kamu (localStorage). Tidak ada akun,
tidak ada server, tidak ada data yang dikirim ke mana pun.

## Cara menjalankan dari source

```bash
# cukup buka file-nya di browser (tidak ada build step)
open src/index.html
# atau sajikan lewat server statis apa pun, misal:
python3 -m http.server --directory src 8000
```

## Tech stack

- HTML + CSS + vanilla JavaScript (single file, tanpa build step)
- Font Plus Jakarta Sans (Google Fonts)
- localStorage untuk profil keluarga, status sudah-cek, dan checklist
- Ikon SVG inline buatan sendiri; tanpa gambar pihak ketiga

## Struktur folder

```
2026-12-11-ckg/
├── README.md
├── .gitignore
├── src/
│   └── index.html          # aplikasi lengkap (hasil export artifact)
├── tests/
│   └── verify.js           # harness verifikasi jsdom (78 cek)
└── openspec/
    └── changes/
        └── archive/
            └── 2026-12-11-ckg/
                ├── proposal.md
                ├── design.md
                ├── tasks.md
                └── specs/ckg/spec.md
```

## Link hasil

- Web app (artifact): `ckg-cek-kesehatan-gratis`
  (card widget: web-artifact-build-completed-5be42d06-79ce-4a3f-80b0-59cf88bdedc9)
- Repo: https://github.com/junanda24/daily-ckg
- Rilis: 2026-12-11

## Catatan / temuan saat build

- **Koreksi bayi 1–11 bulan (ditemukan saat verifikasi mandiri):** draf awal
  memetakan semua bayi di bawah 1 tahun ke kelompok "Bayi Baru Lahir"
  dengan skrining hari ke-2. Itu salah — bayi 1–11 bulan memakai jalur KIA
  (Buku Kesehatan Ibu dan Anak), bukan CKG umum. Diperbaiki: hanya bayi
  ≤2 hari yang masuk kelompok bayi baru lahir; bayi 1–11 bulan masuk
  kelompok balita dengan catatan jalur KIA.
- **Kontras tombol koral (temuan detector impeccable):** teks putih di atas
  koral #E4572E hanya 3,68:1, di bawah WCAG AA 4,5:1. Diperbaiki dengan
  token `--coral-deep: #C7431F` (4,94:1) untuk tombol utama dan tombol Hapus.
- **Temuan detector yang diputuskan tidak diubah:** transisi lebar pada 2
  progress bar (disengaja, animasi halus standar); "icon tile" di Cara Daftar
  (sudah side-by-side lewat flex, false positive detector); font Plus Jakarta
  Sans (dipilih sengaja — huruf rancangan Indonesia); latar krem hangat
  (arah visual yang dikunci); pemakaian em dash sebagai pemisah parentetis
  dalam copy Bahasa Indonesia (bukan pola AI slop).
- **Batasan jsdom:** `window.matchMedia` tidak tersedia di jsdom, jadi
  harness men-stub-nya (halaman asli di browser tidak bermasalah).
- Harga lab adalah **perkiraan** dari tarif publik klinik/lab 2026 dan
  berlabel demikian di aplikasi; pemeriksaan fisik dihitung Rp 0 dengan
  catatan "biasanya sudah termasuk", jadi total perkiraan adalah batas bawah.
- Aplikasi ini **bukan situs resmi pemerintah dan bukan pengganti saran
  medis**. Diagnosis dan tindak lanjut tetap wewenang tenaga kesehatan.
  Sumber data: Kepmenkes HK.01.07/MENKES/84/2026 dan pusat bantuan SATUSEHAT
  Mobile (diperiksa 14 Oktober 2026); angka 114 juta per 1 November 2026.

## Verifikasi mandiri

`node tests/verify.js` — **78/78 PASS, 0 console error** (jsdom): alur cek
jatah untuk semua kelompok usia + kasus tepi bayi 0 hari / 6 bulan / ultah
hari ini, toggle sudah-cek + persistensi localStorage, keluarga (tambah,
maks 6, isi form, hapus + batal), checklist + progress + reset, total nilai
per kelompok, salin nomor WA, accordion, count-up 114 juta.
