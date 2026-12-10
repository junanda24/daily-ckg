/* Independent verification harness for CKG! — Cek Kesehatan Gratis (2026-12-11-ckg).
 * Loads the exported artifact HTML in jsdom and drives the FULL user flow
 * through real DOM events: hero count-up -> cek jatah (all 5 age groups +
 * infant edge cases) -> sudah-cek toggle + localStorage persistence ->
 * family profiles (add/max-6/fill-form/delete) -> checklist -> value totals
 * -> copy WA -> accordion sync -> myths. Console/jsdom errors fail the run.
 */
const fs = require('fs');
const { JSDOM, VirtualConsole } = require('/home/hatch/workspace/tagihkandulu/node_modules/jsdom');

const HTML_PATH = '/home/hatch/workspace/daily-webs/2026-12-11-ckg/src/index.html';
const raw = fs.readFileSync(HTML_PATH, 'utf8');

let pass = 0, fail = 0;
const errors = [];
function check(name, cond, extra) {
  if (cond) { pass++; console.log('PASS  ' + name); }
  else { fail++; console.log('FAIL  ' + name + (extra ? ' — ' + extra : '')); }
}
function finish() {
  console.log('\n==== RESULT: ' + pass + ' PASS, ' + fail + ' FAIL ====');
  console.log('jsdom/console errors: ' + errors.length);
  errors.slice(0, 10).forEach(e => console.log('  ERR: ' + e));
  process.exit(fail > 0 || errors.length > 0 ? 1 : 0);
}
const sleep = ms => new Promise(r => setTimeout(r, ms));

function makeDom(seedStorage) {
  const vc = new VirtualConsole();
  vc.on('jsdomError', e => errors.push('jsdomError: ' + (e.detail && e.detail.stack ? e.detail.stack.split('\n')[0] : e.message || e)));
  vc.on('error', e => errors.push('console.error: ' + e));
  const dom = new JSDOM(raw, {
    url: 'https://example.test/ckg',
    pretendToBeVisual: true,
    runScripts: 'dangerously',
    virtualConsole: vc,
    beforeParse(window) {
      window.Element.prototype.scrollIntoView = function () {};
      // jsdom does not implement matchMedia; the page only uses it for a
      // reduced-motion check, so a false-returning stub is faithful.
      window.matchMedia = window.matchMedia || function () {
        return { matches: false, addListener: function () {}, removeListener: function () {} };
      };
      if (seedStorage) {
        for (const [k, v] of Object.entries(seedStorage)) window.localStorage.setItem(k, v);
      }
    }
  });
  return dom;
}

/* date helpers relative to the machine's today (same clock as jsdom) */
function iso(d) { return d.toISOString().slice(0, 10); }
function yearsAgo(n, monthOff = 0, dayOff = 0) {
  const t = new Date(); t.setHours(0, 0, 0, 0);
  return new Date(t.getFullYear() - n, t.getMonth() + monthOff, t.getDate() + dayOff);
}
function daysAgo(n) { const t = new Date(); t.setHours(0, 0, 0, 0); return new Date(t.getTime() - n * 86400000); }
function daysToNextBday(dob) {
  const now = new Date(); now.setHours(0, 0, 0, 0);
  let next = new Date(now.getFullYear(), dob.getMonth(), dob.getDate());
  if (next < now) next = new Date(now.getFullYear() + 1, dob.getMonth(), dob.getDate());
  return Math.round((next - now) / 86400000);
}
function ageYears(dob) {
  const now = new Date(); now.setHours(0, 0, 0, 0);
  let y = now.getFullYear() - dob.getFullYear();
  const m = now.getMonth() - dob.getMonth();
  if (m < 0 || (m === 0 && now.getDate() < dob.getDate())) y--;
  return y;
}

function submitJatah(window, { nama, dob, jk }) {
  const doc = window.document;
  doc.getElementById('fNama').value = nama || '';
  doc.getElementById('fDob').value = dob || '';
  if (jk) doc.querySelectorAll('input[name="jk"]').forEach(r => { r.checked = (r.value === jk); });
  doc.getElementById('jatahForm').dispatchEvent(new window.Event('submit', { bubbles: true, cancelable: true }));
}
function resultText(window) {
  const doc = window.document;
  return {
    shown: doc.getElementById('resultCard').classList.contains('show'),
    status: doc.getElementById('resultStatus').textContent,
    meta: doc.getElementById('resultMeta').textContent,
    checks: doc.getElementById('resultChecks').textContent,
    note: doc.getElementById('resultNote').textContent,
    ring: doc.getElementById('ringNum').textContent,
    nextJatah: doc.getElementById('nextJatah').textContent,
    sudahVisible: doc.getElementById('btnSudah').style.display !== 'none',
    confettiPieces: doc.getElementById('confetti').children.length
  };
}

(async () => {
  const dom = makeDom();
  const { window } = dom;
  const doc = window.document;
  await sleep(50);

  /* ---- R9 hero & static content ---- */
  check('hero: judul menyebut hadiah/kapan saja', /kapan saja/i.test(doc.body.textContent));
  check('hero: angka 114 juta tampil', doc.body.textContent.includes('114'));
  check('hero: target 130 juta tampil', doc.body.textContent.includes('130'));
  check('footer: disclaimer bukan situs resmi', /Bukan situs resmi pemerintah/i.test(doc.body.textContent));
  check('footer: bukan pengganti saran medis', /Bukan pengganti saran medis/i.test(doc.body.textContent));
  check('footer: tautan kanal resmi satusehat', doc.body.textContent.includes('satusehat.kemkes.go.id'));
  check('footer: tautan ayockg', doc.body.textContent.includes('ayockg.kemkes.go.id'));
  check('mitos: 5 kartu mitos tampil', doc.querySelectorAll('#mythWrap .myth').length === 5, 'got ' + doc.querySelectorAll('#mythWrap .myth').length);
  check('mitos: "tunggu ulang tahun" dibantah', /tidak perlu menunggu ulang tahun|kapan saja/i.test(doc.getElementById('mythWrap').textContent));
  check('cara daftar: nomor WA resmi tampil', doc.body.textContent.includes('0811-1050-0567'));
  check('cara daftar: peringatan penipuan tampil', /Jangan daftar lewat tautan/i.test(doc.body.textContent));
  check('accordion: 5 kelompok usia', doc.querySelectorAll('#accWrap .acc').length === 5, 'got ' + doc.querySelectorAll('#accWrap .acc').length);

  /* ---- count-up (rAF, pretendToBeVisual) ---- */
  await sleep(2200);
  check('count-up: mencapai 114', doc.getElementById('countUp').textContent.trim() === '114', 'got ' + doc.getElementById('countUp').textContent);
  const tf = doc.getElementById('targetFill').style.width;
  check('target bar: lebar 114/130', tf !== '' && Math.abs(parseFloat(tf) - 114 / 130 * 100) < 0.5, 'got ' + tf);

  /* ---- R1 validation ---- */
  submitJatah(window, { nama: '', dob: '', jk: 'Perempuan' });
  check('validasi: dob kosong -> error tampil', doc.getElementById('formError').classList.contains('show'));
  check('validasi: dob kosong -> kartu hasil tersembunyi', !doc.getElementById('resultCard').classList.contains('show'));
  const future = new Date(); future.setDate(future.getDate() + 30);
  submitJatah(window, { nama: '', dob: iso(future), jk: 'Perempuan' });
  check('validasi: dob masa depan -> error tampil', /masa depan/i.test(doc.getElementById('formError').textContent));

  /* ---- R1 dewasa perempuan 36 ---- */
  const dob36 = yearsAgo(36, -2); // 36 thn, ultah 2 bln lalu
  submitJatah(window, { nama: 'Sari', dob: iso(dob36), jk: 'Perempuan' });
  let r = resultText(window);
  check('dewasa P36: kartu tampil', r.shown);
  check('dewasa P36: status berhak', r.status === 'Kamu berhak CKG tahun ini', 'got ' + r.status);
  check('dewasa P36: meta usia 36 + Kelompok Dewasa', /Usia 36 tahun/.test(r.meta) && /Dewasa/.test(r.meta), 'got ' + r.meta);
  check('dewasa P36: ada gula darah', /Gula darah/.test(r.checks));
  check('dewasa P36: ada kanker payudara (P, 30+)', /kanker payudara/i.test(r.checks));
  check('dewasa P36: belum ada kanker paru (usia <45)', !/kanker paru/i.test(r.checks));
  check('dewasa P36: cincin = hari ke ultah berikut', r.ring === String(daysToNextBday(dob36)), 'got ' + r.ring + ' want ' + daysToNextBday(dob36));
  check('dewasa P36: confetti muncul', r.confettiPieces > 0, 'got ' + r.confettiPieces);
  check('dewasa P36: accordion dewasa terbuka + ditandai', doc.getElementById('acc-dewasa').open === true);

  /* ---- R1 dewasa laki-laki 36: tanpa skrining payudara ---- */
  submitJatah(window, { nama: 'Budi', dob: iso(dob36), jk: 'Laki-laki' });
  r = resultText(window);
  check('dewasa L36: tanpa kanker payudara', !/kanker payudara/i.test(r.checks));
  check('dewasa L36: tetap ada hepatitis B dan C', /hepatitis B dan C/i.test(r.checks));

  /* ---- R1 dewasa 47: kanker paru/usus + puasa 40+ ---- */
  const dob47 = yearsAgo(47);
  submitJatah(window, { nama: '', dob: iso(dob47), jk: 'Laki-laki' });
  r = resultText(window);
  check('dewasa 47: ada kanker paru dan usus (45+)', /kanker paru dan usus/i.test(r.checks));
  check('dewasa 47: catatan puasa 40+', /puasa 8–10 jam/i.test(r.note), 'note: ' + r.note.slice(0, 120));

  /* ---- R1 anak sekolah 10 ---- */
  const dob10 = yearsAgo(10);
  submitJatah(window, { nama: 'Dina', dob: iso(dob10), jk: 'Perempuan' });
  r = resultText(window);
  check('sekolah 10: Kelompok Anak Sekolah', /Anak Sekolah/.test(r.meta), 'got ' + r.meta);
  check('sekolah 10: catatan CKG Sekolah', /CKG Sekolah/i.test(r.note));
  check('sekolah 10: accordion sekolah terbuka', doc.getElementById('acc-sekolah').open === true);

  /* ---- R1 balita 3 ---- */
  const dob3 = yearsAgo(3);
  submitJatah(window, { nama: 'Kia', dob: iso(dob3), jk: 'Perempuan' });
  r = resultText(window);
  check('balita 3: Kelompok Balita', /Balita/.test(r.meta), 'got ' + r.meta);
  check('balita 3: ada gula darah', /Gula darah/.test(r.checks));

  /* ---- R1 bayi baru lahir (hari ini) ---- */
  const todayDob = new Date(); todayDob.setHours(0, 0, 0, 0);
  submitJatah(window, { nama: 'Bayi', dob: iso(todayDob), jk: 'Laki-laki' });
  r = resultText(window);
  check('bayi 0 hari: Kelompok Bayi Baru Lahir', /Bayi Baru Lahir/.test(r.meta), 'got ' + r.meta);
  check('bayi 0 hari: ada G6PD', /G6PD/.test(r.checks));
  check('bayi 0 hari: catatan tempat persalinan', /tempat persalinan/i.test(r.note));

  /* ---- R1 bayi 6 bulan -> balita + catatan KIA (BUGFIX) ---- */
  const dob6mo = daysAgo(180);
  submitJatah(window, { nama: 'Bayi6', dob: iso(dob6mo), jk: 'Perempuan' });
  r = resultText(window);
  check('bayi 6 bln: BUKAN kelompok bayi baru lahir', !/Bayi Baru Lahir/.test(r.meta), 'got ' + r.meta);
  check('bayi 6 bln: masuk kelompok Balita', /Balita/.test(r.meta), 'got ' + r.meta);
  check('bayi 6 bln: catatan jalur KIA', /jalur KIA/i.test(r.note), 'note: ' + r.note.slice(0, 140));
  check('bayi 6 bln: tanpa item G6PD', !/G6PD/.test(r.checks));

  /* ---- R1 lansia 65 ---- */
  const dob65 = yearsAgo(65);
  submitJatah(window, { nama: 'Mbah', dob: iso(dob65), jk: 'Perempuan' });
  r = resultText(window);
  check('lansia 65: Kelompok Lansia', /Lansia/.test(r.meta), 'got ' + r.meta);
  check('lansia 65: ada pemeriksaan geriatri', /geriatri/i.test(r.checks));
  check('lansia 65: catatan puasa 40+', /puasa 8–10 jam/i.test(r.note));

  /* ---- R1 sudah-cek toggle + persistensi ---- */
  const year = new Date().getFullYear();
  submitJatah(window, { nama: 'Sari', dob: iso(dob36), jk: 'Perempuan' });
  r = resultText(window);
  check('sudah-cek: tombol terlihat saat berhak', r.sudahVisible);
  doc.getElementById('btnSudah').click();
  r = resultText(window);
  check('sudah-cek: status berubah dipakai', r.status === 'Jatah tahun ini sudah kamu pakai. Kerja bagus sudah cek!', 'got ' + r.status);
  check('sudah-cek: tombol hilang', !r.sudahVisible);
  check('sudah-cek: jatah berikut 1 Januari tahun depan', r.nextJatah.includes('1 Januari ' + (year + 1)), 'got ' + r.nextJatah);
  const sudahStored = JSON.parse(window.localStorage.getItem('ckg_sudah_v1') || '{}');
  check('sudah-cek: tersimpan di localStorage', Object.keys(sudahStored).length === 1 && sudahStored['sari|' + iso(dob36)] === true, JSON.stringify(sudahStored));
  // reload dengan storage yang sama -> status tetap dipakai
  const dom2 = makeDom({ ckg_sudah_v1: window.localStorage.getItem('ckg_sudah_v1') });
  submitJatah(dom2.window, { nama: 'Sari', dob: iso(dob36), jk: 'Perempuan' });
  const r2 = resultText(dom2.window);
  check('sudah-cek: bertahan setelah reload', r2.status.includes('sudah kamu pakai'));

  /* ---- R2 keluarga ---- */
  const famForm = doc.getElementById('famForm');
  function addProfile(nama, dob, jk) {
    doc.getElementById('famNama').value = nama;
    doc.getElementById('famDob').value = dob;
    doc.querySelectorAll('input[name="famJk"]').forEach(x => { x.checked = (x.value === jk); });
    famForm.dispatchEvent(new window.Event('submit', { bubbles: true, cancelable: true }));
  }
  addProfile('Ayah', iso(yearsAgo(58)), 'Laki-laki');
  addProfile('Ibu', iso(yearsAgo(55)), 'Perempuan');
  addProfile('Adik', iso(yearsAgo(8)), 'Laki-laki');
  let famItems = doc.querySelectorAll('#famList .fam-item');
  check('keluarga: 3 profil tampil', famItems.length === 3, 'got ' + famItems.length);
  check('keluarga: profil Ayah kelompok Dewasa', /Dewasa/.test(famItems[0].textContent));
  check('keluarga: profil Adik kelompok Sekolah', /Sekolah/.test(famItems[2].textContent));
  check('keluarga: status Berhak tampil', /Berhak/.test(doc.getElementById('famList').textContent));
  const profStored = JSON.parse(window.localStorage.getItem('ckg_profiles_v1') || '[]');
  check('keluarga: tersimpan di localStorage', profStored.length === 3);
  // klik nama profil -> isi form jatah
  famItems[0].querySelector('.fam-name').click();
  check('keluarga: klik nama mengisi form', doc.getElementById('fNama').value === 'Ayah' && doc.getElementById('fDob').value === iso(yearsAgo(58)));
  // tambah sampai 6, yang ke-7 ditolak
  addProfile('P1', iso(yearsAgo(30)), 'Perempuan');
  addProfile('P2', iso(yearsAgo(31)), 'Perempuan');
  addProfile('P3', iso(yearsAgo(32)), 'Perempuan');
  check('keluarga: 6 profil tercapai', doc.querySelectorAll('#famList .fam-item').length === 6);
  addProfile('P4', iso(yearsAgo(33)), 'Perempuan');
  check('keluarga: profil ke-7 ditolak + pesan maks 6', /Maksimal 6 profil/i.test(doc.getElementById('famError').textContent));
  check('keluarga: tetap 6 profil', doc.querySelectorAll('#famList .fam-item').length === 6);
  // hapus dengan dialog konfirmasi
  doc.querySelector('#famList .fam-item .icon-btn').click();
  check('keluarga: dialog konfirmasi muncul', doc.getElementById('cfMsg').textContent.includes('Hapus profil'));
  doc.getElementById('cfOk').click();
  check('keluarga: profil terhapus setelah konfirmasi', doc.querySelectorAll('#famList .fam-item').length === 5);
  // batal hapus tidak menghapus
  doc.querySelector('#famList .fam-item .icon-btn').click();
  doc.getElementById('cfCancel').click();
  check('keluarga: batal hapus tidak menghapus', doc.querySelectorAll('#famList .fam-item').length === 5);

  /* ---- R6 checklist ---- */
  const boxes = doc.querySelectorAll('#clList input[type="checkbox"]');
  check('checklist: 7 item', boxes.length === 7, 'got ' + boxes.length);
  check('checklist: awal 0 dari 7 siap', doc.getElementById('clCount').textContent === '0 dari 7 siap');
  boxes[0].checked = true; boxes[0].dispatchEvent(new window.Event('change', { bubbles: true }));
  boxes[3].checked = true; boxes[3].dispatchEvent(new window.Event('change', { bubbles: true }));
  check('checklist: 2 dari 7 siap', doc.getElementById('clCount').textContent === '2 dari 7 siap');
  check('checklist: progress bar ~28%', Math.abs(parseFloat(doc.getElementById('clFill').style.width) - 2 / 7 * 100) < 0.5);
  const clStored = JSON.parse(window.localStorage.getItem('ckg_checklist_v1') || '[]');
  check('checklist: tersimpan di localStorage', clStored[0] === true && clStored[3] === true);
  doc.getElementById('btnResetCl').click();
  check('checklist: reset ke 0', doc.getElementById('clCount').textContent === '0 dari 7 siap');

  /* ---- R4 nilai paket ---- */
  const valText = doc.getElementById('valWrap').textContent;
  check('nilai: dewasa Rp 1.415.000', valText.includes('Rp 1.415.000'), 'valWrap: ' + valText.slice(0, 200));
  check('nilai: balita Rp 85.000', valText.includes('Rp 85.000'));
  check('nilai: sekolah Rp 215.000', valText.includes('Rp 215.000'));
  check('nilai: bayi "Tak ternilai" tanpa rupiah', /Tak ternilai/.test(valText));
  check('nilai: label perkiraan tampil', /Perkiraan harga pasaran lab\/klinik 2026/i.test(doc.body.textContent));
  check('nilai: rincian kondisional dijelaskan', /Rincian kondisional/i.test(valText));

  /* ---- R5 salin WA ---- */
  doc.getElementById('btnCopyWa').click();
  await sleep(50);
  check('salin WA: label berubah Tersalin', doc.getElementById('copyLabel').textContent === 'Tersalin', 'got ' + doc.getElementById('copyLabel').textContent);

  /* ---- umur tepi: ultah hari ini -> cincin 0 ---- */
  const dobToday = new Date(); dobToday.setHours(0, 0, 0, 0);
  const dobToday30 = new Date(dobToday.getFullYear() - 30, dobToday.getMonth(), dobToday.getDate());
  submitJatah(window, { nama: 'Ultah', dob: iso(dobToday30), jk: 'Perempuan' });
  r = resultText(window);
  check('tepi: ultah hari ini -> cincin 0 hari', r.ring === '0', 'got ' + r.ring);
  check('tepi: ultah hari ini -> usia 30', /Usia 30 tahun/.test(r.meta));

  finish();
})().catch(e => { console.log('HARNESS ERROR: ' + (e && e.stack || e)); fail++; finish(); });
