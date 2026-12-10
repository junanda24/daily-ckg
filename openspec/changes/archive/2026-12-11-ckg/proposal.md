# Proposal — CKG! Cek Kesehatan Gratis

## Apa ini
Web app mobile-first yang menjawab satu pertanyaan yang ternyata ditanyakan
jutaan orang Indonesia setiap tahun: **"kapan giliran saya cek kesehatan
gratis dari pemerintah, dan apa saja yang saya dapat?"**

CKG (Cek Kesehatan Gratis) adalah program Kementerian Kesehatan: pemeriksaan
lengkap gratis, sekali setahun, untuk semua umur, dari bayi baru lahir sampai
lansia. Aturan terbarunya (Kepmenkes HK.01.07/MENKES/84/2026, berlaku 9
Februari 2026) justru jarang diketahui: **tidak perlu menunggu ulang tahun
lagi, tidak wajib peserta BPJS aktif** — bisa daftar kapan saja lewat
SATUSEHAT Mobile, WhatsApp resmi Kemenkes 0811-1050-0567, atau datang
langsung ke puskesmas. Sampai 1 November 2026 sudah 114 juta warga ikut,
dari target 130 juta.

## Kenapa ini mengejutkan
- Faktanya berlawanan dengan yang orang kira: hampir semua orang mengira CKG
  cuma pas ulang tahun dan cuma buat peserta BPJS. Keduanya sudah tidak benar
  sejak Februari 2026.
- Nilainya nyata: paket dewasa berisi gula darah, profil lipid, hepatitis B
  dan C, skrining kanker, sampai fungsi jantung/ginjal — kalau bayar sendiri
  di lab, perkiraan kasarnya Rp 700 ribuan ke atas. Gratis, sekali setahun.
- Ini "hadiah dari negara" yang sudah dibayar pajak kita, tapi banyak yang
  tidak pernah mengklaim karena tidak tahu caranya.

## Kenapa bentuk ini: web app (frontend-only, tanpa backend)
- Semua datanya statis dan terverifikasi dari sumber resmi (Kepmenkes 84/2026
  dan pusat bantuan SATUSEHAT, diperiksa 14 Okt 2026): kelompok usia,
  daftar pemeriksaan, cara daftar, nomor resmi. Tidak ada data yang berubah
  tiap jam, jadi backend tidak dibutuhkan.
- State yang perlu bertahan (profil keluarga, status sudah cek, checklist)
  cukup disimpan di localStorage di HP pengguna.
- Satu-satunya "live" yang dibutuhkan adalah tanggal hari ini (untuk hitung
  usia dan countdown ulang tahun) — itu fungsi `Date` di browser.

## Fitur
1. **Cek Jatahku** — isi nama, tanggal lahir, jenis kelamin → usia, kelompok
   usia, daftar pemeriksaan yang didapat, status berhak CKG tahun ini,
   countdown ke ulang tahun berikutnya, dan tombol "sudah cek tahun ini".
2. **Keluarga Saya** — simpan sampai 6 profil (anak, pasangan, orang tua),
   masing-masing dengan kelompok usia dan statusnya. Tersimpan di HP.
3. **Pemeriksaan per Kelompok Usia** — 5 kelompok (bayi baru lahir, balita
   1–6, sekolah 7–17, dewasa 18–59, lansia 60+) dengan daftar pemeriksaan
   resmi per kelompok, plus catatan khusus (perempuan 30+, usia 45+, puasa
   40+).
4. **Berapa Nilainya Kalau Bayar Sendiri** — perkiraan harga pasaran
   lab/klinik 2026 per item (berlabel jelas sebagai perkiraan), dijumlah
   per kelompok usia. Menunjukkan nilai uang yang dihemat.
5. **Cara Daftar** — 3 jalur resmi langkah demi langkah (SATUSEHAT Mobile,
   WhatsApp chatbot, datang langsung) + peringatan penipuan (hanya nomor
   resmi 0811-1050-0567).
6. **Checklist Persiapan** — interaktif, tersimpan: dokumen, buku KIA,
   puasa 8–10 jam (40+), skrining mandiri, nomor WA aktif.
7. **Mitos vs Fakta** — 5 kesalahpahaman paling umum, dijawab singkat.
8. **Setelah Cek, Terus Apa?** — alur tindak lanjut: normal, faktor risiko,
   ditemukan penyakit (obat gratis 15 hari pertama, rujukan via JKN).

## Momen delight
- Confetti saat hasil "Kamu berhak CKG tahun ini!" muncul.
- Angka 114 juta warga yang sudah cek, dihitung naik (count-up).
- Countdown ulang tahun berikutnya dalam bentuk cincin hari.
- Checklist persiapan dengan progress bar yang terisi.

## Anti-AI-slop & IP check
- Copy Bahasa Indonesia natural, tanpa kata "seamless", "transformasi",
  "di era digital", dan kawan-kawan. Fakta hanya dari sumber yang
  terverifikasi di atas; harga lab berlabel "perkiraan".
- Semua aset visual digambar sendiri via CSS/SVG. Tidak ada gambar pihak
  ketiga, tidak ada logo Kemenkes/SATUSEHAT (hanya disebut sebagai teks
  dengan tautan ke kanal resmi). Bukan situs resmi pemerintah — ada
  disclaimer jelas di footer.
- Bukan saran medis: aplikasi ini hanya menunjukkan informasi program dan
  daftar pemeriksaan; diagnosis dan tindak lanjut tetap wewenang tenaga
  kesehatan.

## Bukan kalkulator receh — uji bar
Ini bukan utilitas satu fungsi. Ada 8 fitur yang saling nyambung (cek jatah
→ daftar pemeriksaan → nilai hemat → cara daftar → checklist → keluarga),
state bertahan (profil + checklist), dan alur end-to-end dari "saya berhak
apa?" sampai "besok saya datang bawa apa?". Selevel patokan (IMUNISASIKU!,
TILANG!, KOS vs KPR!).

## Deploy
- Artifact web static (bisa di-share publik). TIDAK deploy Vercel tanpa ACC
  Junan. TIDAK publish registry (bukan package).
