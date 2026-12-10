# Spec — CKG! Cek Kesehatan Gratis

## Konteks data (terverifikasi 2026-12-11)
- Sumber: Kepmenkes HK.01.07/MENKES/84/2026 (berlaku 9 Feb 2026) via
  panduanwarga.org (diperiksa 14 Okt 2026); pusat bantuan SATUSEHAT Mobile.
- Aturan: CKG sekali setahun, jadwal dipilih sendiri, kapan saja (tidak
  menunggu ulang tahun); peserta maupun bukan peserta JKN; tanpa surat
  rujukan; puskesmas boleh dipilih yang terdekat meski beda alamat KTP.
- 114 juta warga sudah cek per 1 Nov 2026; target 130 juta (2026).
- WA resmi Kemenkes: 0811-1050-0567. Halo Kemenkes: 1500-567.
  helpdesk@kemkes.go.id. Kanal: satusehat.kemkes.go.id, ayockg.kemkes.go.id.
- 40 tahun ke atas: puasa 8–10 jam sebelum pemeriksaan, hanya air putih.
- Obat hipertensi/diabetes/kolesterol gratis sampai 15 hari pertama sesuai
  indikasi, lalu dilanjutkan via JKN.
- Ibu hamil dan bayi 1–11 bulan TIDAK memakai jalur ini (jalur KIA sendiri).
- Anak 7–17 tahun: CKG Sekolah, di sekolah, didaftarkan orang tua/wali.

## Kelompok usia & pemeriksaan (dari tabel Kepmenkes)
- **bayi** (baru lahir, usia 2 hari): tiroid bawaan, hormon adrenal bawaan,
  enzim G6PD, penyakit jantung bawaan kritis, bayi kuning, berat lahir,
  imunisasi hepatitis B (HB0). Tempat: faskes tempat persalinan.
- **balita** (1–6 tahun): pertumbuhan, perkembangan, tuberkulosis, telinga,
  mata, gigi, gula darah (mulai 2 tahun), anemia dan talasemia (usia 2
  tahun), kusta, skabies, frambusia, status imunisasi.
- **sekolah** (7–17 tahun): telinga, mata, gigi, kesehatan jiwa, gizi,
  tekanan darah, tuberkulosis, diabetes; anemia dan talasemia (SMP/SMA).
  Via CKG Sekolah.
- **dewasa** (18–59 tahun): tekanan darah, gula darah, status gizi, merokok,
  aktivitas fisik, gigi, mata, telinga, kesehatan jiwa, tuberkulosis,
  hepatitis B dan C; kanker payudara dan leher rahim (perempuan mulai 30
  tahun), kanker paru dan usus (mulai 45 tahun); jantung, ginjal, risiko
  stroke (mulai 40 tahun bagi penyandang hipertensi/diabetes).
- **lansia** (60+ tahun): semua pemeriksaan dewasa (kecuali skrining calon
  pengantin) + pemeriksaan geriatri.

## Harga perkiraan lab 2026 (label "perkiraan", sumber: tarif publik klinik/lab)
- Gula darah puasa Rp 50.000; profil lipid lengkap Rp 260.000; HbA1c
  Rp 190.000; darah lengkap Rp 130.000; hepatitis B (HBsAg) Rp 150.000;
  hepatitis C Rp 150.000; skrining kanker serviks Rp 250.000; skrining
  kanker usus/paru Rp 200.000; hemoglobin (anemia) Rp 35.000.
- Nilai paket = jumlah item lab yang punya harga; pemeriksaan fisik
  (tekanan darah, gigi, mata, telinga, jiwa) dihitung Rp 0 dengan catatan
  "biasanya sudah termasuk".

## Requirements

### R1 — Cek Jatahku
- SHALL: form nama (opsional, default "Kamu"), tanggal lahir (wajib),
  jenis kelamin (Perempuan/Laki-laki, default Perempuan) menghitung usia
  dalam tahun pada hari ini.
- SHALL: usia dipetakan ke 1 dari 5 kelompok di atas; bayi baru lahir
  (usia < 1 tahun) masuk kelompok balita dengan catatan khusus, kecuali
  usia tepat 0 hari–2 hari (tetap tampil sebagai bayi baru lahir bila
  tanggal lahir dalam 2 hari terakhir).
- SHALL: hasil menampilkan: usia, nama kelompok, daftar pemeriksaan
  kelompok itu (dengan catatan khusus usia/jenis kelamin yang berlaku),
  status "Kamu berhak CKG tahun ini" dan tombol "Saya sudah cek tahun
  ini" yang mengubah status menjadi "Jatah 2026 sudah dipakai — jatah
  berikutnya 1 Januari 2027" (tahun dinamis).
- SHALL: countdown ke ulang tahun berikutnya (hari) tampil sebagai angka
  dan cincin progress.
- SHALL: hasil memicu confetti sekali saat pertama kali muncul.
- WHEN tanggal lahir kosong atau di masa depan THEN tampilkan pesan error
  yang menyebut masalahnya dan cara memperbaikinya.

### R2 — Keluarga Saya
- SHALL: pengguna bisa menambah profil (nama + tanggal lahir + jenis
  kelamin), maksimal 6 profil, tersimpan di localStorage.
- SHALL: tiap profil menampilkan nama, usia, kelompok, dan status jatah
  tahun berjalan (berhak / sudah dipakai).
- SHALL: profil bisa dihapus; penghapusan meminta konfirmasi.
- SHALL: profil yang ditambahkan muncul juga sebagai pilihan cepat di
  form Cek Jatahku (klik nama → isi form).

### R3 — Pemeriksaan per Kelompok Usia
- SHALL: 5 kelompok tampil sebagai accordion; tiap kelompok menampilkan
  daftar pemeriksaan resmi + tempat/waktu pemeriksaan + catatan khusus.
- SHALL: kelompok yang cocok dengan hasil Cek Jatahku otomatis terbuka
  dan ditandai "ini kelompokmu".

### R4 — Nilai Kalau Bayar Sendiri
- SHALL: tiap kelompok menampilkan perkiraan nilai paket (jumlah item
  ber-harga) dengan label "Perkiraan harga pasaran lab/klinik 2026 —
  bisa berbeda di tiap daerah".
- SHALL: rincian per item (nama + harga perkiraan) bisa dibuka.
- SHALL: bayi baru lahir TIDAK menampilkan rupiah; menampilkan catatan
  "nilai deteksi dini kondisi bawaan tidak bisa dinilai dengan uang".

### R5 — Cara Daftar
- SHALL: 3 jalur tampil dengan langkah berurutan: SATUSEHAT Mobile (6
  langkah), WhatsApp chatbot (pilih 2 bila belum punya tiket, 1 bila
  sudah), datang langsung ke puskesmas.
- SHALL: nomor WA resmi 0811-1050-0567 tampil dan bisa disalin (tombol
  salin dengan umpan balik "tersalin").
- SHALL: peringatan penipuan tampil: "Kemenkes hanya mengirim pesan CKG
  dari nomor ini. Jangan daftar lewat tautan/nomor lain di media sosial."

### R6 — Checklist Persiapan
- SHALL: checklist interaktif (centang) dengan progress "x dari y siap",
  tersimpan di localStorage.
- SHALL: item checklist: KTP/KIA/KK; buku KIA (balita); buku kesehatan
  lansia (bila punya); nomor WhatsApp aktif; catatan obat & riwayat
  penyakit; isi skrining mandiri; puasa 8–10 jam (hanya tampil bila usia
  40+ atau belum ada profil — tampil dengan label "bila usia 40+").
- SHALL: tombol "reset checklist".

### R7 — Mitos vs Fakta
- SHALL: 5 kartu mitos–fakta: (1) harus tunggu ulang tahun; (2) harus
  peserta BPJS aktif; (3) cuma buat yang sakit; (4) bayar di puskesmas;
  (5) anak sekolah daftar sendiri. Tiap kartu: pernyataan mitos → fakta
  singkat dengan dasar aturan.

### R8 — Setelah Cek
- SHALL: 3 alur tindak lanjut: hasil normal → ulang tahun depan; ada
  faktor risiko → edukasi & konseling; ditemukan penyakit → obat gratis
  15 hari pertama + rujukan via JKN.

### R9 — Umum
- SHALL: hero menampilkan angka "114 juta+ warga sudah cek (per 1 Nov
  2026)" dengan animasi count-up saat terlihat.
- SHALL: footer berisi disclaimer "Bukan situs resmi pemerintah. Bukan
  pengganti saran medis." + tautan kanal resmi + sumber data + tanggal
  data diperiksa.
- SHALL: seluruh copy Bahasa Indonesia natural, tanpa placeholder, tanpa
  lorem ipsum. Mobile-first, semua kontrol bisa dipakai lewat sentuhan.
- SHALL: tidak ada error console saat alur utama dijalankan.
