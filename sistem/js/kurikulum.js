/* Bagian Kurikulum & Jadwal di menu Akademik, dibawa dari Panel Admin (admin/kurikulum.js v31) supaya isi dan caranya sama.
 * Kelas & wali, pembagian mengajar, jam pelajaran, hari mengajar guru, jadwal otomatis tanpa bentrok, dan bobot nilai.
 * Datanya lewat window.DMA (kurikulum-data.js), yang menulis ke tabel di sistem ini dan menjaga batas program.
 * Yang berbeda dari Panel Admin: alamat halaman, semester mengikuti semester berjalan, tab sesuai izin akun,
 * salin pembagian semester lalu, bagi rata guru wali, dan daftar guru saat belum tersambung. */
(function () {
'use strict';
const D = () => window.DMA;
const h = (...a) => D().h(...a);
const toast = (...a) => D().toast(...a);
const galat = (e) => D().pesanGalat(e);
const HARI = ['', 'Senin', 'Selasa', 'Rabu', 'Kamis', "Jum'at", 'Sabtu', 'Ahad'];
// Daftar mapel bawaan; tiap program menyimpan daftarnya sendiri (SMP & SMA) di ag_pengaturan.data.mapel.
const JENJANG = ['SMP', 'SMA'];
const MAPEL_AWAL = {
  SMP: ['Pendidikan Agama Islam', 'Bahasa Indonesia', 'Bahasa Inggris', 'Bahasa Arab', 'Matematika', 'IPA', 'IPS', 'PPKn / Pendidikan Pancasila', 'Informatika', 'Seni Budaya', 'PJOK', 'Prakarya', 'Bahasa Daerah'],
  SMA: ['Pendidikan Agama Islam', 'Bahasa Indonesia', 'Bahasa Inggris', 'Bahasa Arab', 'Matematika', 'Fisika', 'Kimia', 'Biologi', 'Ekonomi', 'Geografi', 'Sosiologi', 'Sejarah', 'PPKn / Pendidikan Pancasila', 'Informatika', 'Seni Budaya', 'PJOK', 'Prakarya'] };
const KOMPONEN_AWAL = () => [
  { id: 'k1', nama: 'Keaktifan & Sikap', bobot: 15, ket: 'Partisipasi, adab, dan kedisiplinan di kelas' },
  { id: 'k2', nama: 'Praktik / Proyek', bobot: 15, ket: 'Hasil praktik, proyek, atau portofolio' },
  { id: 'k3', nama: 'Tugas', bobot: 20, kolom: 6, ket: 'Rata-rata tugas / penilaian harian (6 kolom)' },
  { id: 'k4', nama: 'Penilaian Tengah Semester', bobot: 20, ket: 'PTS' },
  { id: 'k5', nama: 'Penilaian Akhir Semester', bobot: 30, ket: 'PAS / PAT' }];
// Jumlah kolom isian satu komponen di Portal Guru (mis. Tugas/PH 6 kolom, dirata-rata). Sama dengan kolomK di guru/app.js.
const kolomK = (k) => { const n = Math.round(Number(k && k.kolom)); return Math.max(1, Math.min(20, n >= 1 ? n : /tugas|harian/i.test((k && k.nama) || '') ? 6 : 1)); };
const rapiKomponen = (ks) => ks.map(x => ({ id: x.id, nama: String(x.nama || '').trim(), bobot: Number(x.bobot), kolom: kolomK(x), ket: x.ket || '' }));
const sidikKomponen = (ks) => JSON.stringify((ks || []).map(x => [x.nama, Number(x.bobot), kolomK(x)]));
// Satu baris komponen: nama, bobot %, jumlah kolom nilai, hapus
function barisKomponen(x, i, ks, gambarK, hitung) {
  return h('div', { class: 'kur-komponen' },
    h('input', { type: 'text', value: x.nama, placeholder: 'Nama komponen', 'aria-label': 'Nama komponen', oninput: (e) => { x.nama = e.target.value; } }),
    h('div', { class: 'kur-persen' }, h('input', { type: 'number', min: 0, max: 100, value: x.bobot, 'aria-label': 'Bobot ' + x.nama, oninput: (e) => { x.bobot = Number(e.target.value) || 0; hitung(); } }), '%'),
    h('div', { class: 'kur-persen', title: 'Jumlah kolom nilai di Portal Guru; nilai komponen = rata-rata kolom yang terisi' }, h('input', { type: 'number', min: 1, max: 20, value: kolomK(x), 'aria-label': 'Jumlah kolom ' + x.nama, oninput: (e) => { const v = Math.round(Number(e.target.value)); if (v >= 1 && v <= 20) x.kolom = v; } }), 'kolom'),
    h('button', { class: 'ikon-btn', type: 'button', 'aria-label': 'Hapus komponen', onclick: () => { ks.splice(i, 1); gambarK(); hitung(); } }, '×'));
}
const JAM_AWAL = () => [['07:30', '08:10'], ['08:10', '08:50'], ['08:50', '09:30'], ['09:45', '10:25'], ['10:25', '11:05'], ['11:05', '11:45'], ['13:00', '13:40'], ['13:40', '14:20']].map(([mulai, selesai]) => ({ mulai, selesai }));
const ATUR_AWAL = () => ({ hari: [1, 2, 3, 4, 5, 6], jam: JAM_AWAL(), jml: { 5: 5 }, bobot: {} });
const TAB = [['pembagian', '👥', 'Pembagian Mengajar'], ['jadwal', '📅', 'Susun Jadwal'], ['jam', '⏰', 'Jam Pelajaran'], ['kelas', '🏫', 'Kelas & Wali'], ['mapel', '📚', 'Mata Pelajaran'], ['bobot', '⚖️', 'Bobot Nilai & Hadir'], ['guru', '🙋', 'Guru & Akun'], ['guruwali', '🧭', 'Bagi Guru Wali']];
const judulTab = () => (TAB.find(t => t[0] === ST.tab) || TAB[0])[2];
const menit = (t) => window.Penjadwal.menit(t);
const jpE = (e, jam) => window.Penjadwal.jpEntri(e, jam);
const urutNama = (a, b) => String(a.nama || '').localeCompare(String(b.nama || ''), 'id', { numeric: true });
// Urutan kelas: bawaan menurut tingkat (VII, VIII, IX, X, XI, XII), lalu nama. Bidang Kurikulum bisa
// mengubahnya per program; tersimpan di ag_pengaturan.data.urut_kelas (daftar id kelas).
const ROMAWI = { I: 1, II: 2, III: 3, IV: 4, V: 5, VI: 6, VII: 7, VIII: 8, IX: 9, X: 10, XI: 11, XII: 12 };
function tingkatKelas(nama) {
  const m = String(nama || '').trim().replace(/^kelas\s*/i, '').match(/^(\d+|[IVX]+)(?![IVX])/);
  if (!m) return 99;
  return /^\d/.test(m[1]) ? Number(m[1]) : (ROMAWI[m[1]] || 99);
}
const urutKelasBawaan = (a, b) => tingkatKelas(a.nama) - tingkatKelas(b.nama) || urutNama(a, b);
// Kelas yang belum ada di urutan tersimpan (misalnya kelas baru) disisipkan menurut tingkatnya.
function urutkanKelas(daftar, urut) {
  const bawaan = daftar.slice().sort(urutKelasBawaan);
  if (!Array.isArray(urut) || !urut.length) return bawaan;
  const pos = new Map(urut.map((id, i) => [id, i]));
  const hasil = bawaan.filter(k => pos.has(k.id)).sort((a, b) => pos.get(a.id) - pos.get(b.id));
  bawaan.filter(k => !pos.has(k.id)).forEach(k => { const i = hasil.findIndex(x => urutKelasBawaan(k, x) < 0); hasil.splice(i < 0 ? hasil.length : i, 0, k); });
  return hasil;
}
const kunciMapel = (m) => String(m || '').trim().toLowerCase();
const baca = (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } };
const tulis = (k, v) => { try { localStorage.setItem(k, v); } catch (e) { /* abaikan */ } };
function periodeAwal() { const [ta, sem] = window.DM.periode().split(' '); return { ta, sem }; }

const ST = { periode: null, berjalan: '', program: '', tab: 'pembagian', data: null, draf: null, gagal: {}, tampil: 'kelas', fokus: '', filterGuru: '' };

/* ---------- Data ---------- */
async function muat() {
  const sb = D().sb, P = ST.periode;
  const [rG, rK, rS, rA, rP, rT] = await Promise.all([
    sb.rpc('ag_daftar_guru'),
    sb.from('ag_kelas').select('*').eq('dihapus', false),
    sb.from('ag_siswa').select('kelas_id').eq('dihapus', false),
    sb.from('ag_ajar').select('id,guru_id,kelas_id,mapel,kode,tahun_ajaran,semester,target,kkm,jadwal,komponen,rencana,jp,blok').eq('dihapus', false).eq('tahun_ajaran', P.ta).eq('semester', P.sem),
    sb.from('ag_pengaturan').select('*'),
    sb.from('ag_ketersediaan').select('*')]);
  const g = [rG, rK, rS, rA, rP, rT].find(r => r.error);
  if (g) throw g.error;
  const santri = {}; (rS.data || []).forEach(s => { santri[s.kelas_id] = (santri[s.kelas_id] || 0) + 1; });
  const atur = {}; (rP.data || []).forEach(r => { atur[r.program] = r.data || {}; });
  const sedia = {}; (rT.data || []).forEach(r => { sedia[r.guru_id] = r; });
  const kelas = (rK.data || []).sort(urutKelasBawaan);
  const adaK = new Set(kelas.map(k => k.id));
  return { guru: rG.data || [], kelas, santri, ajar: (rA.data || []).filter(a => adaK.has(a.kelas_id)), atur, sedia };
}
function ctx() {
  const d = ST.data, prog = ST.program;
  const kelas = urutkanKelas(d.kelas.filter(k => (k.program || '') === prog), (d.atur[prog] || {}).urut_kelas);
  const idK = new Set(kelas.map(k => k.id));
  const ajar = d.ajar.filter(a => idK.has(a.kelas_id));
  const lain = d.ajar.filter(a => !idK.has(a.kelas_id));
  const simpanan = d.atur[prog] || {};
  const atur = Object.assign(ATUR_AWAL(), simpanan);
  atur.jam = (atur.jam || []).filter(p => p && p.mulai && p.selesai).sort((a, b) => menit(a.mulai) - menit(b.mulai));
  atur.bobot = atur.bobot || {};
  atur.jml = atur.jml || {};
  atur.jj = { SMP: aturJam(prog, 'SMP'), SMA: aturJam(prog, 'SMA') };
  return { prog, kelas, ajar, lain, atur, aturTersimpan: !!d.atur[prog] };
}
const jenjangKelas = (k) => /SMA/i.test((k && k.jenjang) || '') ? 'SMA' : 'SMP';
const jenjangId = (id) => jenjangKelas(ST.data.kelas.find(x => x.id === id));
// Jam pelajaran per jenjang: ag_pengaturan.data.jam_jenjang = { SMP: {jam, istirahat, jml, lama_jp, kunci_jp}, SMA: {...} }.
// Jenjang yang belum diatur sendiri memakai jam bersama program (data.jam, data.istirahat, ...). Hari sekolah tetap satu per program.
const JAM_BAKU = { SMP: { lama: 40, jp: 8, jeda: { 3: 15, 6: 60 } }, SMA: { lama: 45, jp: 7, jeda: { 3: 15, 5: 60 } } };
function jamJenjang(atur, j) {
  const s = (atur.jam_jenjang || {})[j];
  const sendiri = !!(s && Array.isArray(s.jam) && s.jam.length);
  const src = sendiri ? s : atur;
  const jam = (src.jam || []).filter(p => p && p.mulai && p.selesai).map(p => ({ mulai: p.mulai, selesai: p.selesai })).sort((a, b) => menit(a.mulai) - menit(b.mulai));
  return { jam, istirahat: Array.isArray(src.istirahat) ? src.istirahat : null, jml: Object.assign({}, src.jml || {}), lama_jp: src.lama_jp, kunci_jp: !!src.kunci_jp,
    mulai_hari: Object.assign({}, src.mulai_hari || {}), sendiri };
}
// Jam mulai JP 1 per hari (data.jam_jenjang[j].mulai_hari = { 6: '09:00' }): hari itu semua JP & istirahat bergeser.
const teksMenit = (m) => String(Math.floor(m / 60) % 24).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0');
const geserT = (t, x) => { const m = t && t.mulai_hari && t.mulai_hari[x]; return m && t.jam.length && !isNaN(menit(m)) ? menit(m) - menit(t.jam[0].mulai) : 0; };
function tHari(t, x) {
  const g = geserT(t, x); if (!g) return t;
  const cache = t._hari || (Object.defineProperty(t, '_hari', { value: {}, enumerable: false }), t._hari);
  if (!cache[x] || cache[x].g !== g) {
    const s = (p) => Object.assign({}, p, { mulai: teksMenit(menit(p.mulai) + g), selesai: teksMenit(menit(p.selesai) + g) });
    cache[x] = { g, t: Object.assign({}, t, { jam: t.jam.map(s), istirahat: t.istirahat ? t.istirahat.map(s) : null, mulai_hari: {} }) };
  }
  return cache[x].t;
}
// { hari: menit geser } untuk penyusun jadwal
const geserSemua = (t, hari) => { const o = {}; (hari || [1, 2, 3, 4, 5, 6, 7]).forEach(x => { const g = geserT(t, x); if (g) o[x] = g; }); return o; };
function aturJam(prog, j) {
  const cache = ST.data._jam = ST.data._jam || {};
  const k = prog + '|' + j, src = ST.data.atur[prog] || null;
  if (!cache[k] || cache[k].src !== src) cache[k] = { src, t: jamJenjang(Object.assign(ATUR_AWAL(), src || {}), j) };
  return cache[k].t;
}
const jamKelas = (kid) => { const k = ST.data.kelas.find(x => x.id === kid); return aturJam((k && k.program) || '', jenjangKelas(k)); };
// JP per hari di satu jenjang (misalnya Jum'at hanya sampai JP ke-5)
const maksJamT = (t, x) => Math.min(t.jam.length, Number(t.jml[x]) > 0 ? Number(t.jml[x]) : t.jam.length);
const kapasitasT = (t, hari) => hari.reduce((n, x) => n + maksJamT(t, x), 0);
// Nama istirahat di antara dua waktu
const namaJedaT = (t, m1, m2) => ((t.istirahat || []).filter(b => menit(b.mulai) < menit(m2) && menit(m1) < menit(b.selesai)).map(b => b.nama).join(' / ')) || 'Istirahat';
const unikMapel = (arr) => { const lihat = new Set(); return arr.map(m => String(m || '').trim()).filter(m => { const k = kunciMapel(m); if (!m || lihat.has(k)) return false; lihat.add(k); return true; }); };
// Daftar mapel satu jenjang di program ini. Belum disimpan: bawaan + mapel yang sudah dipakai pembagian.
function daftarMapel(c, jenjang) {
  const simpan = c.atur.mapel && c.atur.mapel[jenjang];
  if (Array.isArray(simpan)) return unikMapel(simpan);
  return unikMapel([...MAPEL_AWAL[jenjang], ...c.ajar.filter(a => jenjangId(a.kelas_id) === jenjang).map(a => a.mapel)]);
}
const mapelTersimpan = (c, jenjang) => !!(c.atur.mapel && Array.isArray(c.atur.mapel[jenjang]));
const adaDiDaftar = (c, jenjang, m) => daftarMapel(c, jenjang).some(x => kunciMapel(x) === kunciMapel(m));
const jenjangProgram = (c) => { const j = JENJANG.filter(x => c.kelas.some(k => jenjangKelas(k) === x)); return j.length ? j : JENJANG.slice(); };
const namaGuru = (id) => { const g = ST.data.guru.find(x => x.id === id); return g ? g.nama : '(bukan akun guru)'; };
const adaGuru = (id) => ST.data.guru.some(x => x.id === id);
const singkat = (nama) => { const b = String(nama || '').replace(/,.*$/, '').replace(/^(ustadz(ah)?|ust\.?|ustz\.?|bapak|ibu|pak|bu|drs?\.?|hj?\.?)\s+/i, '').trim().split(/\s+/); return b.slice(0, 2).join(' '); };
const namaKelas = (id) => { const k = ST.data.kelas.find(x => x.id === id); return k ? k.nama : '(kelas terhapus)'; };
const tersedia = () => { const m = {}; Object.values(ST.data.sedia).forEach(r => { if (r.hari && r.hari.length) m[r.guru_id] = r.hari.map(Number); }); return m; };
const hariGuru = (gid, atur) => { const t = tersedia()[gid]; return t ? atur.hari.filter(d => t.includes(d)) : atur.hari.slice(); };
const jpTerjadwal = (jadwal, t) => (jadwal || []).reduce((n, e) => n + jpE(e, tHari(t, Number(e.hari)).jam), 0);
const jpAjar = (a, jadwal) => jpTerjadwal(jadwal === undefined ? a.jadwal : jadwal, jamKelas(a.kelas_id));
const rpsLengkap = (a) => { const t = Number(a.target) || 0, m = (a.rencana && a.rencana.materi) || []; if (!t) return false; for (let i = 0; i < t; i++) if (!String(m[i] || '').trim()) return false; return true; };
const rpsTerisi = (a) => ((a.rencana && a.rencana.materi) || []).slice(0, Number(a.target) || 0).filter(x => String(x || '').trim()).length;
const teksEntri = (e) => HARI[e.hari] + ' ' + e.mulai + '–' + e.selesai;
const sibukLain = (c) => c.lain.flatMap(a => (a.jadwal || []).map(e => ({ guru_id: a.guru_id, hari: Number(e.hari), mulai: e.mulai, selesai: e.selesai })));
const warnaMapel = (m) => { let x = 0; for (const ch of kunciMapel(m)) x = (x * 31 + ch.charCodeAt(0)) >>> 0; return 'hsl(' + (x % 360) + ' 62% 92%)'; };
// Satu pertemuan = satu pekan (semua JP pekan itu diabsen per jam di Portal Guru).
// Jumlah pekan semester diatur per program & periode di ag_pengaturan.data.pekan {"2026/2027 Ganjil": 17}; bawaan 16.
// Nilai ini menjadi target semua pembagian = jumlah baris RPS yang wajib diisi guru sebelum bisa mengabsen.
const kunciPeriode = () => ST.periode.ta + ' ' + ST.periode.sem;
const pekanSemester = (c) => { const n = Math.round(Number(((c || ctx()).atur.pekan || {})[kunciPeriode()])); return n >= 1 && n <= 40 ? n : 16; };

/* ---------- Kosongkan data program (konfirmasi dengan mengetik nama program) ---------- */
function konfirmasiKetik(judul, uraian, kata, aksi, label) {
  const inp = h('input', { type: 'text', autocomplete: 'off', placeholder: kata });
  const btn = h('button', { class: 'btn btn-merah', type: 'button', disabled: true }, label || 'Hapus');
  inp.addEventListener('input', () => { btn.disabled = inp.value.trim().toLowerCase() !== kata.toLowerCase(); });
  const tutup = dialog(judul, [h('div', { class: 'pesan galat', style: 'margin-bottom:12px' }, uraian),
    h('label', null, 'Ketik ', h('b', null, kata), ' untuk melanjutkan'), inp],
    [h('button', { class: 'btn btn-garis', type: 'button', onclick: () => tutup() }, 'Batal'), btn]);
  btn.addEventListener('click', async () => { D().sibuk(btn, true, 'Memproses…'); try { await aksi(); } finally { tutup(); } });
  setTimeout(() => inp.focus(), 30);
}
function panelKosongkan(c) {
  const d = D(), np = d.namaProgram(d.programSaya() || c.prog), per = ST.periode.ta + ' ' + ST.periode.sem;
  const terjadwal = c.ajar.filter(a => (a.jadwal || []).length);
  const kosongkanJadwal = () => konfirmasiKetik('Kosongkan semua jadwal ' + np,
    'Semua jam pelajaran ' + terjadwal.length + ' pembagian di ' + np + ' ' + per + ' dihapus, termasuk yang dikunci 🔒. Pembagian mengajar (guru, mapel, kelas, JP) tetap ada, jadi jadwal bisa disusun ulang dengan "↻ Susun ulang semua". Program lain tidak tersentuh.',
    np, async () => {
      const ids = terjadwal.map(a => a.id);
      for (let i = 0; i < ids.length; i += 200) {
        const { error } = await d.sb.from('ag_ajar').update({ jadwal: [] }).in('id', ids.slice(i, i + 200));
        if (error) { toast('Gagal: ' + galat(error), true); return muatUlang(); }
      }
      ST.draf = null; ST.gagal = {}; d.bersih(); ST.bukaBahaya = true;
      toast('Jadwal ' + ids.length + ' pembagian ' + np + ' dikosongkan.'); muatUlang();
    }, 'Kosongkan jadwal');
  const hapusPembagian = () => konfirmasiKetik('Hapus semua pembagian mengajar ' + np,
    c.ajar.length + ' pembagian mengajar ' + np + ' ' + per + ' beserta jadwalnya akan dihapus. Daftar hadir, RPS, dan nilai yang sudah diisi guru untuk pembagian itu ikut tersembunyi dari Portal Guru. Kelas, santri, dan akun guru tetap ada. Program lain dan semester lain tidak tersentuh.',
    np, async () => {
      const ids = c.ajar.map(a => a.id);
      for (let i = 0; i < ids.length; i += 200) {
        const { error } = await d.sb.from('ag_ajar').update({ dihapus: true }).in('id', ids.slice(i, i + 200));
        if (error) { toast('Gagal: ' + galat(error), true); return muatUlang(); }
      }
      ST.draf = null; ST.gagal = {}; d.bersih(); ST.bukaBahaya = true;
      toast(ids.length + ' pembagian mengajar ' + np + ' dihapus.'); muatUlang();
    }, 'Hapus semua pembagian');
  const hapusAkun = async () => {
    const { data, error } = await d.sb.rpc('ag_kurikulum_daftar_akun');
    if (error) return toast('Gagal memuat akun guru: ' + galat(error), true);
    const prog = d.programSaya() || c.prog;
    const akun = (data || []).filter(a => a.program === prog);
    if (!akun.length) return toast('Tidak ada akun guru yang tercatat di ' + np + '.', true);
    konfirmasiKetik('Hapus semua akun guru ' + np,
      h('span', null, akun.length + ' akun guru yang tercatat di ' + np + ' akan dihapus PERMANEN: ', h('b', null, akun.map(a => a.nama).join(', ').replace(/\.$/, '')),
        '. Guru tidak bisa masuk lagi, dan daftar hadir, nilai, RPS, serta pembagian mereka ikut terhapus. Guru yang masih mengajar di program lain dilewati. Akun admin, Bidang Kurikulum, dan guru program lain tidak tersentuh.'),
      np, async () => {
        const { data: r, error: e2 } = await d.sb.rpc('ag_kurikulum_hapus_akun', { p_ids: akun.map(a => a.id) });
        if (e2) {
          const belum = /PGRST202|42883|could not find|schema cache/i.test((e2.message || '') + ' ' + (e2.code || ''));
          return toast(belum ? 'Fitur ini butuh versi terbaru supabase/kurikulum-akun.sql. Jalankan ulang file itu di Supabase → SQL Editor.' : 'Gagal: ' + galat(e2), true);
        }
        ST.bukaBahaya = true;
        toast(r.dihapus + ' akun guru dihapus' + (r.dilewati ? '; ' + r.dilewati + ' dilewati karena masih mengajar di program lain' : '') + '.', !!r.dilewati);
        muatUlang();
      }, 'Hapus akun guru');
  };
  // Kartu: bila datanya sudah kosong, tampil "✓ Sudah kosong" (bukan tombol pudar)
  const isiKartu = (judul, ket, n, tombol, aksi, kosong) => [h('b', null, judul),
    ...(n ? [h('p', { class: 'ket' }, ket), h('button', { class: 'btn btn-merah btn-kecil', type: 'button', onclick: aksi }, tombol)] : [h('p', { class: 'kur-sudah' }, '✓ ' + kosong)])];
  const kartu = (judul, ket, n, tombol, aksi, kosong) => h('div', { class: n ? null : 'kur-bahaya-kosong' }, ...isiKartu(judul, ket, n, tombol, aksi, kosong));
  const kartuAkun = h('div', null, h('b', null, 'Akun guru'), h('p', { class: 'ket' }, 'Memeriksa…'));
  let jmlAkun = null;
  const langkah = h('div');
  function segarLangkah() {
    if (c.ajar.length) return langkah.replaceChildren();
    const semuaKosong = jmlAkun === 0;
    langkah.replaceChildren(h('div', { class: 'pesan sukses', style: 'margin-top:14px' },
      h('b', null, semuaKosong ? '✓ ' + np + ' sudah kosong. ' : '✓ Pembagian & jadwal ' + np + ' ' + per + ' sudah kosong. '), 'Langkah berikutnya:',
      h('ol', { style: 'margin:6px 0 0 18px' },
        semuaKosong ? h('li', null, h('a', { href: D().alamat('guru') }, 'Buat akun guru'), ' (tab Guru & Akun, bisa unggah Excel).') : null,
        h('li', null, 'Isi pembagian mengajar: klik "⬇ Unduh templat pembagian" di bagian atas halaman ini, isi di Excel, lalu "⬆ Unggah pembagian".'),
        h('li', null, 'Jadwal tersusun otomatis tanpa bentrok. Periksa di tab ', h('a', { href: D().alamat('jadwal') }, 'Susun Jadwal'), '.'))));
  }
  (async () => {
    const { data, error } = await d.sb.rpc('ag_kurikulum_daftar_akun');
    const prog = d.programSaya() || c.prog;
    jmlAkun = error ? -1 : (data || []).filter(a => a.program === prog).length;
    kartuAkun.className = jmlAkun === 0 ? 'kur-bahaya-kosong' : '';
    kartuAkun.replaceChildren(...isiKartu('Akun guru', jmlAkun > 0 ? jmlAkun + ' akun guru tercatat di ' + np + '. Dihapus permanen beserta daftar hadir & nilainya.' : 'Akun guru yang tercatat di ' + np + ' dihapus permanen beserta datanya.',
      jmlAkun === 0 ? 0 : 1, 'Hapus akun guru…', hapusAkun, 'Tidak ada akun guru'));
    segarLangkah();
  })();
  segarLangkah();
  const terbuka = !c.ajar.length || ST.bukaBahaya;
  return h('details', { class: 'kur-panel kur-bahaya', open: terbuka ? true : null, ontoggle: (e) => { ST.bukaBahaya = e.target.open; } }, h('summary', null, '⚠️ Kosongkan / mulai ulang data ' + np),
    h('p', { class: 'ket', style: 'margin:10px 0' }, 'Hanya berlaku untuk ' + np + '. Setiap tombol meminta Anda mengetik nama program sebagai konfirmasi.'),
    h('div', { class: 'kur-bahaya-isi' },
      kartu('Jadwal', terjadwal.length + ' pembagian sudah terjadwal (' + per + '). Jam pelajarannya dihapus; pembagian tetap, jadi bisa disusun ulang.', terjadwal.length, 'Kosongkan jadwal…', kosongkanJadwal, 'Jadwal sudah kosong'),
      kartu('Pembagian mengajar', c.ajar.length + ' pembagian (' + per + ') beserta jadwalnya akan dihapus.', c.ajar.length, 'Hapus pembagian…', hapusPembagian, 'Pembagian sudah kosong'),
      kartuAkun),
    langkah);
}

/* ---------- Pemeriksaan: kenapa pembagian belum dapat jam ---------- */
// Menghitung hal yang membuat jadwal MUSTAHIL lengkap (beban melebihi jam yang tersedia).
function diagnosaJadwal(c) {
  const hariTeks = (hs) => hs.map(x => HARI[x]).join(', ');
  const perAjar = {}, umum = [];
  const tambah = (a, t) => { (perAjar[a.id] = perAjar[a.id] || []).push(t); };
  c.kelas.forEach(k => {
    const kapKelas = kapasitasT(c.atur.jj[jenjangKelas(k)], c.atur.hari);
    const aj = c.ajar.filter(a => a.kelas_id === k.id), butuh = aj.reduce((n, a) => n + (Number(a.jp) || 0), 0);
    if (butuh > kapKelas) {
      const nk = /^kelas\b/i.test(k.nama) ? k.nama : 'Kelas ' + k.nama;
      const t = nk + ' butuh ' + butuh + ' JP per pekan, padahal jam pelajaran hanya ' + kapKelas + ' JP. Kurangi JP mapel di kelas ini atau tambah jam/hari di tab Jam Pelajaran.';
      umum.push(t); aj.forEach(a => tambah(a, nk + ' kelebihan ' + (butuh - kapKelas) + ' JP.'));
    }
  });
  const guruIds = [...new Set(c.ajar.map(a => a.guru_id))];
  guruIds.forEach(gid => {
    const di = c.ajar.filter(a => a.guru_id === gid), luar = c.lain.filter(a => a.guru_id === gid);
    const hg = hariGuru(gid, c.atur), nama = namaGuru(gid);
    // Guru yang mengajar SMP & SMA dihitung dengan jam jenjang yang paling banyak ia ajar.
    const jpJ = (j) => di.filter(a => jenjangId(a.kelas_id) === j).reduce((n, a) => n + (Number(a.jp) || 0), 0);
    const tG = c.atur.jj[jpJ('SMA') > jpJ('SMP') ? 'SMA' : 'SMP'], NP = tG.jam.length, slot = (x) => maksJamT(tG, x);
    if (!hg.length) { umum.push(nama + ': hari mengajarnya tidak ada yang sama dengan hari sekolah program ini. Atur di tab Guru & Akun.'); di.forEach(a => tambah(a, 'Hari mengajar guru tidak cocok dengan hari sekolah.')); return; }
    const kap = hg.reduce((n, x) => n + slot(x), 0);
    const butuh = di.reduce((n, a) => n + (Number(a.jp) || 0), 0) + luar.reduce((n, a) => n + jpAjar(a), 0);
    if (butuh > kap) {
      umum.push(nama + ' mengajar ' + butuh + ' JP per pekan' + (luar.length ? ' (termasuk program lain)' : '') + ', padahal hari mengajarnya (' + hariTeks(hg) + ') hanya memuat ' + kap + ' JP. Tambah hari mengajarnya, kurangi bebannya, atau bagi ke guru lain.');
      di.forEach(a => tambah(a, nama + ' kelebihan beban ' + (butuh - kap) + ' JP.'));
      return;
    }
    // Blok panjang: misalnya 12 kelas × 3 JP berurutan butuh 12 blok, tetapi sehari hanya muat 2 blok
    for (let L = 4; L >= 2; L--) {
      const n = di.reduce((x, a) => { const b = Math.max(1, Math.min(Number(a.blok) || 2, NP)); const jp = Number(a.jp) || 0; return x + (b >= L ? Math.floor(jp / b) : 0); }, 0);
      const muat = hg.reduce((x, d) => x + Math.floor(slot(d) / L), 0);
      if (n > muat) {
        umum.push(nama + ' punya ' + n + ' blok ' + L + ' JP berurutan, padahal hari mengajarnya hanya muat ' + muat + ' blok sepanjang itu. Kecilkan "Maks JP berurutan" (tombol Ubah di Pembagian) atau tambah hari mengajarnya.');
        di.filter(a => (Number(a.blok) || 2) >= L).forEach(a => tambah(a, 'Blok ' + L + ' JP ' + nama + ' terlalu banyak.'));
        break;
      }
    }
  });
  return { umum, perAjar };
}

/* ---------- Kerangka halaman ---------- */
async function halaman(tab) {
  const d = D();
  if (tab && !TAB.some(t => t[0] === tab)) tab = '';
  ST.tab = tab || ST.tab || 'pembagian';
  if (ST.berjalan !== window.DM.periode()) { ST.berjalan = window.DM.periode(); ST.periode = periodeAwal(); }
  const kunci = d.programSaya();
  ST.program = kunci || ST.program || baca('kur-program') || 'tahfizh';
  d.kerangka(judulTab(), 'Memuat…');
  const awal = location.hash;
  try { ST.data = await muat(); } catch (e) {
    if (location.hash !== awal) return;
    const m = (e && (e.message || '')) + ' ' + (e && e.code || '');
    const belum = /PGRST20[0-9]|42P01|42703|does not exist|schema cache|could not find/i.test(m);
    return d.kerangka(judulTab(), null, h('div', { class: 'pesan ' + (belum ? 'peringatan' : 'galat') }, belum
      ? h('span', null, 'Fitur Bidang Kurikulum belum dipasang di database. Buka Supabase → SQL Editor → New query, tempel seluruh isi file ', h('b', null, 'supabase/kurikulum.sql'), ', lalu klik Run. Setelah itu muat ulang halaman ini.')
      : galat(e)));
  }
  if (location.hash !== awal) return;
  ST.draf = null; ST.gagal = {};
  gambar();
}
async function muatUlang() {
  try { ST.data = await muat(); } catch (e) { return toast('Gagal memuat ulang: ' + galat(e), true); }
  ST.draf = null; ST.modeBobot = null; gambar();
}
function gambar() {
  const d = D(), c = ctx(), y = window.scrollY;
  const kunci = d.programSaya();
  const saklar = h('div', { class: 'saklar-program', role: 'group', 'aria-label': 'Program' },
    d.PROGRAM_PPDB.filter(([k]) => !kunci || k === kunci).map(([k, t]) => h('button', { type: 'button', class: k === c.prog ? 'aktif' : null, 'aria-pressed': String(k === c.prog),
      onclick: () => { if (ST.program === k) return; if (ST.draf && drafBerubah(ctx()).length && !confirm('Perubahan jadwal belum disimpan. Pindah program?')) return; ST.program = k; ST.modeBobot = null; tulis('kur-program', k); ST.draf = null; ST.gagal = {}; d.bersih(); gambar(); } },
      h('span', null, t), h('span', { class: 'jml' }, ST.data.kelas.filter(x => x.program === k).length))));
  const y0 = new Date().getFullYear();
  const pTa = h('select', { onchange: () => { ST.periode = { ta: pTa.value, sem: pSem.value }; halaman(ST.tab); } }, [y0 - 1, y0, y0 + 1].map(t => t + '/' + (t + 1)).map(t => h('option', { value: t, selected: t === ST.periode.ta }, t)));
  const pSem = h('select', { onchange: () => { ST.periode = { ta: pTa.value, sem: pSem.value }; halaman(ST.tab); } }, ['Ganjil', 'Genap'].map(s => h('option', { value: s, selected: s === ST.periode.sem }, s)));
  const tanpaProgram = ST.data.kelas.filter(k => !k.program);
  const pilihan = kunciPeriode(), aku = window.DM.akun(), jadikan = pilihan !== window.DM.periode() && d.adalahAdmin() && !aku.prog && !aku.jenjang ? h('button', { class: 'btn btn-garis btn-kecil', type: 'button', onclick: () => {
    if (!confirm('Jadikan ' + pilihan + ' semester berjalan? Jadwal, daftar hadir, dan nilai semua guru di aplikasi ini berpindah ke semester itu. Data semester lain tetap tersimpan.')) return;
    window.DM.simpanAtur('umum', { periode: pilihan }); toast('Semester berjalan sekarang ' + pilihan + '.'); window.DM.gambar();
  } }, 'Jadikan semester berjalan') : null;
  const tab = h('nav', { class: 'tab-ppdb kur-tab' }, TAB.filter(t => d.bolehTab(t[0])).map(([k, ik, t]) => h('a', { href: D().alamat(k), class: k === ST.tab ? 'aktif' : null }, ik + ' ' + t)));
  requestAnimationFrame(() => { const a = tab.querySelector('.aktif'); if (a) tab.scrollLeft = a.offsetLeft - tab.offsetLeft - 40; });
  const isi0 = { pembagian: tabPembagian, jadwal: tabJadwal, kelas: tabKelas, mapel: tabMapel, guruwali: tabGuruWali, jam: tabJam, guru: tabGuru, bobot: tabBobot }[ST.tab](c);
  const isi = ST.tab === 'pembagian' ? [].concat(isi0, panelKosongkan(c)) : isi0;
  d.kerangka(judulTab(), (kunci ? 'Hanya untuk ' + d.namaProgram(c.prog) + '. ' : '') + (d.daring() ? 'Tersambung: perubahan di sini langsung tampil di Portal Guru, begitu juga sebaliknya.' : 'Perubahan di sini dipakai di jadwal, daftar hadir, dan nilai.'),
    h('div', { class: 'kur-panel kur-atas' }, saklar,
      h('div', { class: 'kur-periode' }, h('div', null, h('label', null, 'Tahun ajaran'), pTa), h('div', null, h('label', null, 'Semester'), pSem), jadikan,
        h('p', { class: 'ket' }, ST.data.guru.length + ' guru · ' + c.kelas.length + ' kelas · ' + c.ajar.length + ' pembagian di ' + d.namaProgram(c.prog) + '. ',
          d.adalahAdmin() ? h('a', { href: D().alamat('guru') }, 'Tambah guru') : null))),
    tanpaProgram.length && (d.adalahAdmin() || !kunci) && ST.tab !== 'kelas' ? h('div', { class: 'pesan peringatan', style: 'margin-bottom:14px' }, tanpaProgram.length + ' kelas belum punya program (' + tanpaProgram.map(k => k.nama).join(', ') + '). ', h('a', { href: D().alamat('kelas') }, 'Tentukan programnya'), ' agar ikut terjadwal.') : null,
    !ST.data.guru.length ? h('div', { class: 'pesan peringatan', style: 'margin-bottom:14px' }, 'Belum ada guru di program ini. Tambahkan di bagian Guru & Akun.') : null,
    tab, ...[].concat(isi));
  window.scrollTo(0, y);
}

/* ---------- Dialog sederhana ---------- */
function dialog(judul, isi, aksi) {
  const kembali = document.activeElement;
  const kotak = h('div', { class: 'kur-dialog', role: 'dialog', 'aria-modal': 'true', 'aria-label': judul }, h('h3', null, judul), h('div', { class: 'kur-dialog-isi' }, isi), h('div', { class: 'kur-dialog-aksi' }, aksi));
  const lapis = h('div', { class: 'kur kur-lapis', onclick: (e) => { if (e.target === lapis) tutup(); } }, kotak);
  const esc = (e) => { if (e.key === 'Escape') tutup(); };
  function tutup() { lapis.remove(); document.removeEventListener('keydown', esc); if (kembali && kembali.focus) kembali.focus({ preventScroll: true }); }
  document.addEventListener('keydown', esc);
  document.body.append(lapis);
  const f = kotak.querySelector('select,input,button'); if (f) f.focus();
  return tutup;
}

/* ---------- Penjadwalan ---------- */
// Semua program yang disusun (cs) diolah dalam SATU penyusunan: SMP & SMA (jam berbeda) dan program lain
// berbagi guru, jadi bentrok guru dicek menurut waktu. Jadwal program di luar cs dianggap tetap (sibuk).
function susunBanyak(cs, aturTetap, waktu, jpUntuk, saran) {
  const jpDari = (a) => jpUntuk ? jpUntuk(a) : Number(a.jp) || 0;
  const kelompok = {}, ajar = [], kosong = { jadwal: {}, gagal: [] };
  const idKelas = new Set(cs.flatMap(c => c.kelas.map(k => k.id)));
  cs.forEach(c => {
    JENJANG.forEach(j => { const t = c.atur.jj[j]; if (t.jam.length) kelompok[c.prog + '|' + j] = { jam: t.jam, jml: t.jml, geser: geserSemua(t, c.atur.hari), hari: c.atur.hari }; });
    c.ajar.forEach(a => {
      const j = jenjangId(a.kelas_id), kk = c.prog + '|' + j;
      if (!kelompok[kk]) { kosong.jadwal[a.id] = aturTetap(a); kosong.gagal.push({ id: a.id, sisa: Math.max(0, jpDari(a) - jpAjar(a, aturTetap(a))), alasan: 'Jam pelajaran ' + j + ' belum diatur.' }); return; }
      ajar.push({ id: a.id, guru_id: a.guru_id, kelas_id: a.kelas_id, jp: jpDari(a), blok: Number(a.blok) || 2, tetap: aturTetap(a), saran: saran ? saran(a) : [], kelompok: kk });
    });
  });
  const sibuk = ST.data.ajar.filter(a => !idKelas.has(a.kelas_id)).flatMap(a => (a.jadwal || []).map(e => ({ guru_id: a.guru_id, hari: Number(e.hari), mulai: e.mulai, selesai: e.selesai })));
  const r = ajar.length ? window.Penjadwal.susun({ kelompok, ajar, sibuk, tersedia: tersedia(), waktu: waktu || 1500 })
    : { jadwal: {}, gagal: [], unit: 0, ditempatkan: 0, ms: 0, mutu: { lubangKelas: 0, mapelDobel: 0 } };
  Object.assign(r.jadwal, kosong.jadwal); r.gagal = r.gagal.concat(kosong.gagal.filter(g => g.sisa > 0));
  return r;
}
function susun(c, aturTetap, waktu, jpUntuk) { return susunBanyak([c], aturTetap, waktu, jpUntuk); }
const samaEntri = (x, y) => Number(x.hari) === Number(y.hari) && x.mulai === y.mulai && x.selesai === y.selesai;
// Penyusunan "pintar":
//  • 'lengkapi': jam yang sudah ada tetap di tempatnya. Bila masih ada JP yang tidak muat, jam lama yang tidak
//    dikunci boleh digeser SEPERLUNYA (posisi lamanya jadi saran kuat) agar JP terjadwal sebanyak mungkin.
//  • 'ulang': hanya jam 🔒 yang tetap; sisanya disusun ulang dari awal untuk hasil paling rapi.
// kena(a): pembagian yang JP-nya diisi penuh (lainnya dipertahankan sebanyak yang sudah terjadwal).
function susunPintar(cs, mode, jdw, waktu, kena) {
  kena = kena || (() => true);
  const jpDari = (a) => kena(a) ? Number(a.jp) || 0 : jpAjar(a, jdw(a));
  const kunciSaja = (a) => jdw(a).filter(e => e.kunci);
  const kurang = (r) => r.gagal.reduce((n, g) => n + g.sisa, 0);
  if (mode === 'ulang') return Object.assign(susunBanyak(cs, a => kena(a) ? kunciSaja(a) : jdw(a), waktu, jpDari), { digeser: 0 });
  const r1 = Object.assign(susunBanyak(cs, a => jdw(a), waktu, jpDari), { digeser: 0 });
  if (!kurang(r1)) return r1;
  const r2 = susunBanyak(cs, kunciSaja, waktu, jpDari, a => jdw(a).filter(e => !e.kunci));
  if (kurang(r2) >= kurang(r1)) return r1;
  r2.digeser = cs.reduce((n, c) => n + c.ajar.reduce((m, a) => m + jdw(a).filter(e => !e.kunci && !(r2.jadwal[a.id] || []).some(x => samaEntri(x, e))).length, 0), 0);
  return r2;
}
// Jadwalkan kelas ajar tertentu tanpa menggeser jadwal lain lalu simpan.
async function jadwalkanDanSimpan(c, ids, tetapAwal) {
  if (!c.atur.jj.SMP.jam.length && !c.atur.jj.SMA.jam.length) return { pesan: 'Jam pelajaran belum diatur.' };
  // Kelas ajar lain tetap di tempatnya (JP-nya dianggap sebanyak yang sudah terjadwal)
  const r = susun(c, a => ids.has(a.id) ? (tetapAwal ? tetapAwal(a) : (a.jadwal || []).filter(e => e.kunci)) : (a.jadwal || []), 1200,
    a => ids.has(a.id) ? Number(a.jp) || 0 : jpAjar(a));
  const kirim = [...ids].map(id => ({ id, jadwal: r.jadwal[id] || [] }));
  const { error } = await D().sb.rpc('ag_simpan_jadwal', { p_data: kirim });
  if (error) return { error };
  return { r };
}
// Satu klik: jadwalkan semua pembagian yang JP-nya belum lengkap, di semua program yang boleh diatur — semua
// program disusun SEKALIGUS (guru lintas program/jenjang tidak bentrok). Mode 'lengkapi': jam yang ada tetap,
// kecuali perlu digeser sedikit agar semua muat; mode 'ulang' menyusun ulang semua kecuali jam 🔒.
async function jadwalkanSemua(mode, hanya) {
  const d = D(), kunci = d.programSaya(), asal = ST.program;
  const progs = d.PROGRAM_PPDB.map(([k]) => k).filter(k => (!kunci || k === kunci) && (!hanya || k === hanya));
  // Program yang sedang dibuka dikerjakan dulu
  progs.sort((x, y) => (y === asal) - (x === asal));
  const cs = [];
  try { progs.forEach(p => { ST.program = p; cs.push(ctx()); }); } finally { ST.program = asal; }
  const target = new Set(cs.flatMap(c => c.ajar.filter(a => mode === 'ulang' || jpAjar(a) < (Number(a.jp) || 0)).map(a => a.id)));
  const kena = (a) => target.has(a.id);
  const hasil = [], siap = [];
  cs.forEach(c => {
    const tg = c.ajar.filter(kena);
    if (!tg.length) return;
    if (!c.atur.jj.SMP.jam.length && !c.atur.jj.SMA.jam.length) { hasil.push({ np: d.namaProgram(c.prog), pesan: 'Jam pelajaran belum diatur', jp: tg.reduce((n, a) => n + (Number(a.jp) || 0), 0) }); return; }
    siap.push(c);
  });
  if (!siap.length) return hasil;
  if (mode === 'ulang') ST.gagal = {};
  const r = susunPintar(siap, mode, a => a.jadwal || [], 3000, kena);
  hasil.mutu = r.mutu; hasil.digeser = r.digeser || 0; hasil.dipecah = r.dipecah || 0;
  for (const c of siap) {
    const np = d.namaProgram(c.prog), tg = c.ajar.filter(kena);
    const sebelum = tg.reduce((n, a) => n + Math.min(Number(a.jp) || 0, jpAjar(a)), 0);
    const ubah = c.ajar.filter(a => r.jadwal[a.id] && JSON.stringify(r.jadwal[a.id]) !== JSON.stringify(a.jadwal || []));
    if (ubah.length) {
      const { error } = await d.sb.rpc('ag_simpan_jadwal', { p_data: ubah.map(a => ({ id: a.id, jadwal: r.jadwal[a.id] })) });
      if (error) { hasil.push({ np, pesan: galat(error) }); continue; }
      // Perbarui data di memori
      ubah.forEach(a => { a.jadwal = r.jadwal[a.id]; });
    }
    const gagalC = r.gagal.filter(g => c.ajar.some(a => a.id === g.id));
    gagalC.forEach(g => { ST.gagal[g.id] = g; });
    const sesudah = tg.reduce((n, a) => n + Math.min(Number(a.jp) || 0, jpAjar(a)), 0);
    hasil.push({ np, n: tg.length, tambah: sesudah - sebelum,
      gagal: gagalC.map(g => { const a = c.ajar.find(x => x.id === g.id); return { a, sisa: g.sisa, alasan: g.alasan }; }).filter(x => x.a) });
  }
  return hasil;
}
// Ringkasan kecerdasan penyusun untuk pesan: jam lama yang digeser, blok yang dipecah, kerapian.
function teksMutu(r) {
  const t = [];
  if (r.digeser) t.push(r.digeser + ' jam lama digeser seperlunya agar semua JP muat.');
  if (r.dipecah) t.push(r.dipecah + ' pembagian dipecah ke blok lebih kecil agar muat.');
  if (r.mutu) t.push(r.mutu.lubangKelas ? r.mutu.lubangKelas + ' jam kosong tersisa di tengah hari kelas.' : 'Tidak ada jam kosong di tengah hari kelas.');
  if (r.mutu && r.mutu.mapelDobel) t.push(r.mutu.mapelDobel + ' mapel terpaksa dua kali sehari di kelas yang sama.');
  return t.join(' ');
}
function laporanJadwalSemua(hasil, mode) {
  const kurang = hasil.reduce((n, x) => n + (x.gagal || []).reduce((m, g) => m + g.sisa, 0), 0);
  const tambah = hasil.reduce((n, x) => n + (x.tambah || 0), 0);
  const galatP = hasil.filter(x => x.pesan);
  if (!hasil.length) { toast('Semua pembagian sudah terjadwal lengkap. Tidak ada yang perlu dijadwalkan.'); return; }
  const info = teksMutu(hasil);
  if (!kurang && !galatP.length) { toast((mode === 'ulang' ? 'Jadwal disusun ulang. ' : tambah + ' JP baru terjadwal. ') + 'Semua pembagian kini terjadwal lengkap tanpa bentrok.' + (info ? ' ' + info : '')); muatUlang(); return; }
  const isi = [
    h('p', { style: 'margin:0 0 10px' }, mode === 'ulang' ? 'Jadwal disusun ulang dan disimpan.' : h('span', null, h('b', null, tambah + ' JP'), ' berhasil dijadwalkan dan langsung disimpan.'),
      kurang ? [' ', h('b', null, kurang + ' JP'), ' belum mendapat jam kosong:'] : null),
    info ? h('p', { class: 'ket', style: 'margin:0 0 10px' }, info) : null,
    ...hasil.map(x => h('div', { style: 'margin-bottom:10px' }, h('b', null, x.np), x.pesan ? h('div', { class: 'pesan galat', style: 'margin-top:4px' }, 'Belum dijadwalkan: ' + x.pesan + '.')
      : x.gagal.length ? h('ul', { style: 'margin:4px 0 0' }, x.gagal.map(g => h('li', null, g.a.mapel + ' · ' + namaKelas(g.a.kelas_id) + ' (' + namaGuru(g.a.guru_id) + '): kurang ' + g.sisa + ' JP.', g.alasan ? [' ', h('small', null, g.alasan)] : null)))
      : h('span', null, ' · semua lengkap ✓'))),
    kurang ? h('p', { class: 'ket' }, mode === 'ulang' ? 'Sisa JP ini tidak muat: periksa hari mengajar guru, jumlah jam per hari, atau JP per pekan. Atur manual di tab Susun Jadwal bila perlu.'
      : 'Coba "Susun ulang semua" agar jam yang sudah ada ikut digeser (jam 🔒 tetap). Atau atur manual di tab Susun Jadwal.') : null];
  const ulang = kurang && mode !== 'ulang' ? h('button', { class: 'btn btn-emas', type: 'button', onclick: async () => {
    if (!confirm('Susun ulang semua jadwal? Jam pelajaran yang sudah ada bisa berpindah (yang dikunci 🔒 tetap). Hasil langsung disimpan dan tampil di Portal Guru.')) return;
    D().sibuk(ulang, true, 'Menyusun ulang…'); const r = await jadwalkanSemua('ulang'); tutup(); laporanJadwalSemua(r, 'ulang');
  } }, '↻ Susun ulang semua') : null;
  const tutup = dialog('Hasil jadwal otomatis', isi, [h('button', { class: 'btn btn-garis', type: 'button', onclick: () => tutup() }, 'Tutup'), ulang].filter(Boolean));
  const kotak = document.querySelector('.kur-dialog'); if (kotak) kotak.classList.add('kur-dialog-lebar');
  muatUlang();
}
function tombolJadwalSemua(kelas) {
  const d = D(), kunci = d.programSaya();
  const btn = h('button', { class: 'btn btn-emas' + (kelas ? ' ' + kelas : ''), type: 'button', title: 'Jadwalkan semua pembagian yang belum lengkap sekaligus (SMP, SMA, dan semua program disusun bersama), tanpa bentrok, rapi tanpa jam kosong, lalu langsung disimpan', onclick: async () => {
    if (ST.draf && drafBerubah(ctx()).length && !confirm('Ada perubahan jadwal yang belum disimpan di tab Susun Jadwal; perubahan itu akan dibatalkan. Lanjutkan?')) return;
    ST.draf = null; d.bersih();
    d.sibuk(btn, true, 'Menjadwalkan semua…');
    let r; try { r = await jadwalkanSemua('lengkapi'); } catch (e) { d.sibuk(btn, false, label); return toast('Gagal: ' + galat(e), true); }
    d.sibuk(btn, false, label); laporanJadwalSemua(r, 'lengkapi');
  } });
  const label = '⚡ Jadwalkan otomatis semua' + (kunci ? '' : ' program');
  btn.textContent = label;
  return btn;
}
function drafBerubah(c) {
  if (!ST.draf) return [];
  return c.ajar.filter(a => JSON.stringify(ST.draf[a.id] || []) !== JSON.stringify(a.jadwal || [])).map(a => a.id);
}
function pastikanDraf(c) {
  if (!ST.draf) { ST.draf = {}; c.ajar.forEach(a => { ST.draf[a.id] = JSON.parse(JSON.stringify(a.jadwal || [])); }); }
}
function tandaiDraf() { const c = ctx(); if (drafBerubah(c).length) D().tandaiKotor(); else D().bersih(); }

/* ---------- Tab: Pembagian ---------- */
/* ---------- Templat & unggah pembagian mengajar ---------- */
const kunciGuru = (n) => String(n || '').toLowerCase().replace(/,.*$/, '').replace(/\./g, ' ')
  .replace(/^\s*((ustadz(ah)?|ustaz(ah)?|ust|ustz|bapak|ibu|pak|bu|dr|drs|dra|h|hj|kh|prof)\s+)+/g, '').replace(/\s+/g, ' ').trim();
function cariGuru(nama) {
  const L = window.Lembar, g = ST.data.guru;
  const persis = g.filter(x => L.rapi(x.nama) === L.rapi(nama));
  if (persis.length === 1) return { g: persis[0] };
  const k = kunciGuru(nama); if (!k) return { salah: 'Nama guru kosong' };
  const mirip = g.filter(x => kunciGuru(x.nama) === k);
  if (mirip.length === 1) return { g: mirip[0] };
  if (mirip.length > 1 || persis.length > 1) return { salah: 'Ada lebih dari satu guru bernama "' + nama + '"' };
  return { salah: 'Guru "' + nama + '" belum punya akun' };
}
function unduhTemplatPembagian(c, mapelAda) {
  const L = window.Lembar, guru = ST.data.guru.map(g => g.nama), kelas = c.kelas.map(k => k.nama);
  const n = Math.max(guru.length, kelas.length, mapelAda.length, 1);
  const ref = (kol, jml) => jml ? "'Daftar'!$" + kol + '$2:$' + kol + '$' + (jml + 1) : null;
  const blob = L.buatXlsx([
    { nama: 'Pembagian', batasBaris: 1000, kolom: [
      { judul: 'Nama Guru', lebar: 32, rujukan: ref('A', guru.length), bebas: 'Nama guru ini tidak ada di daftar akun. Klik Yes untuk tetap memakainya (baris akan dilewati bila akunnya belum ada).' },
      { judul: 'Mata Pelajaran', lebar: 28, rujukan: ref('C', mapelAda.length), bebas: 'Mapel ini tidak ada di daftar mata pelajaran program. Baris ini akan ditolak saat diunggah kecuali mapelnya ditambahkan dulu di tab Mata Pelajaran. Klik Yes untuk tetap memakainya.' },
      { judul: 'Kelas', lebar: 26, rujukan: ref('B', kelas.length), bebas: 'Untuk beberapa kelas sekaligus, pisahkan dengan koma, misalnya: VII A, VII B. Klik Yes untuk tetap memakainya.' },
      { judul: 'JP per Pekan', lebar: 13 }, { judul: 'Maks JP Berurutan', lebar: 18, pilihan: ['1', '2', '3', '4'] }], baris: [] },
    { nama: 'Daftar', kolom: [{ judul: 'Guru', lebar: 32 }, { judul: 'Kelas', lebar: 22 }, { judul: 'Mata Pelajaran', lebar: 28 }],
      baris: Array.from({ length: n }, (_, i) => [guru[i] || '', kelas[i] || '', mapelAda[i] || '']) },
    { nama: 'Petunjuk', kolom: [{ judul: 'Petunjuk mengisi', lebar: 110 }], baris: [
      ['1. Satu baris = satu guru mengajar satu mata pelajaran di satu kelas (atau beberapa kelas, dipisah koma: VII A, VII B; atau tulis "Semua").'],
      ['2. Nama Guru dipilih dari daftar (lembar "Daftar"). Guru yang belum ada di daftar ditambahkan dulu di bagian Guru & Akun.'],
      ['3. Mata Pelajaran dipilih dari daftar. Daftar mapel SMP dan SMA diatur Bidang Kurikulum di tab "Mata Pelajaran"; mapel yang tidak ada di daftar jenjang kelasnya ditolak.'],
      ['4. JP per Pekan wajib (contoh 4). Maks JP Berurutan bawaan 2. Jumlah pertemuan (baris RPS) mengikuti jumlah pekan semester yang diatur di tab Pembagian: ' + pekanSemester(c) + ' pekan.'],
      ['5. Simpan file (tetap .xlsx), lalu unggah di Akademik → Pembagian mengajar → "Unggah pembagian". Jadwal disusun otomatis tanpa bentrok.'],
      ['6. Pembagian yang sudah ada tidak digandakan. Mapel di kelas yang sudah dipegang guru lain dilewati (ubah lewat tombol Ubah).'],
      ['Program: ' + D().namaProgram(c.prog) + ' · ' + ST.periode.ta + ' ' + ST.periode.sem]] }]);
  L.unduh('templat-pembagian-' + amanFile(D().namaProgram(c.prog)) + '-' + amanFile(ST.periode.ta + ' ' + ST.periode.sem) + '.xlsx', blob);
}
function unggahPembagian(c, mapelAda) {
  const i = h('input', { type: 'file', accept: TERIMA_FILE, style: 'display:none', onchange: async () => {
    const f = i.files && i.files[0]; i.remove(); if (!f) return;
    let t;
    try {
      t = window.Lembar.tabel(await window.Lembar.baca(f), {
        guru: /^(nama )?(guru|pengajar|ustadz(ah)?)( pengampu)?$|^nama$/, mapel: /^(mata pelajaran|mapel|pelajaran|mata pelajaran yang diajar)$/,
        kelas: /^(kelas|rombel)( yang diajar)?$/, jp: /^(jp|jumlah jp|jp ?\/ ?(per )?(pekan|minggu)|jp per (pekan|minggu)|jam per (pekan|minggu))$/,
        blok: /^(maks\.? jp berurutan|blok|jp berurutan)$/, target: /^(target( pertemuan)?|jumlah pertemuan)$/ }, 'mapel', /pembagian/i);
    } catch (e) { return toast((e && e.message) || 'File tidak bisa dibaca.', true); }
    if (!t || !t.ada.guru || !t.ada.kelas) return toast('Kolom "Nama Guru", "Mata Pelajaran", dan "Kelas" tidak ditemukan. Pakai "Unduh templat pembagian".', true);
    if (!t.baris.length) return toast('Belum ada baris pembagian di ' + f.name + '. Isi di bawah judul kolom lalu unggah lagi.', true);
    dialogUnggahPembagian(c, t.baris, f.name, mapelAda);
  } });
  document.body.append(i); i.click();
}
function dialogUnggahPembagian(c, baris, namaFile, mapelAda) {
  const d = D(), L = window.Lembar;
  const resmi = new Map(mapelAda.map(m => [kunciMapel(m), m]));
  const pegang = new Map(); c.ajar.forEach(a => pegang.set(kunciMapel(a.mapel) + '|' + a.kelas_id, a.guru_id));
  const hasil = [];
  baris.forEach(b => {
    const o = { no: b._baris, guruTeks: b.guru, mapel: resmi.get(kunciMapel(b.mapel)) || b.mapel, kelasTeks: b.kelas, catatan: [] };
    const jpA = String(b.jp || '').replace(',', '.'), jp = Math.round(Number(jpA));
    o.jp = jpA === '' ? 2 : Math.max(1, Math.min(20, jp || 0));
    if (jpA !== '' && !(jp >= 1)) o.salah = 'JP "' + b.jp + '" bukan angka';
    if (jpA === '') o.catatan.push('JP kosong, dipakai 2');
    o.blok = Math.max(1, Math.min(4, Math.round(Number(b.blok)) || 2));
    o.target = pekanSemester(c);
    if (!o.mapel) o.salah = 'Mata pelajaran kosong';
    const g = cariGuru(b.guru); if (g.g) o.guru = g.g; else o.salah = o.salah || g.salah;
    const potong = String(b.kelas || '').split(/[,;\n]+|\s+(?:dan|&)\s+/i).map(x => x.trim()).filter(Boolean);
    let kelas = [];
    if (potong.some(x => /^semua( kelas)?$/i.test(x))) kelas = c.kelas.slice();
    else {
      const tak = [];
      potong.forEach(x => { const k = c.kelas.find(y => L.santri.samaKelas(y.nama, x)); if (k) kelas.push(k); else tak.push(x); });
      if (tak.length) o.salah = o.salah || 'Kelas tidak ada di ' + d.namaProgram(c.prog) + ': ' + tak.join(', ');
    }
    if (!potong.length) o.salah = o.salah || 'Kelas kosong';
    if (o.salah) { hasil.push(o); return; }
    kelas.forEach(k => {
      const x = Object.assign({}, o, { kelas: k, catatan: o.catatan.slice() });
      const kunci = kunciMapel(x.mapel) + '|' + k.id, siapa = pegang.get(kunci);
      if (!adaDiDaftar(c, jenjangKelas(k), x.mapel)) x.salah = 'Mapel "' + x.mapel + '" tidak ada di daftar mapel ' + jenjangKelas(k);
      else if (siapa === x.guru.id) x.lewat = 'Sudah ada';
      else if (siapa) x.lewat = 'Sudah dipegang ' + namaGuru(siapa);
      else pegang.set(kunci, x.guru.id);
      hasil.push(x);
    });
  });
  const baru = hasil.filter(x => !x.salah && !x.lewat);
  const salah = hasil.filter(x => x.salah), lewat = hasil.filter(x => x.lewat);
  const auto = h('input', { type: 'checkbox', checked: true });
  const tb = h('tbody', null, hasil.map(x => h('tr', { class: x.salah ? 'kur-baris-salah' : x.lewat ? 'kur-baris-lewat' : null },
    h('td', null, x.no), h('td', null, x.guru ? x.guru.nama : x.guruTeks || '-'), h('td', null, x.mapel || '-'), h('td', null, x.kelas ? x.kelas.nama : x.kelasTeks || '-'),
    h('td', null, x.salah ? '' : x.jp + ' JP'),
    h('td', null, x.salah ? '✗ ' + x.salah : x.lewat ? '– ' + x.lewat : '✓ Baru' + (x.catatan.length ? ' (' + x.catatan.join('; ') + ')' : '')))));
  const simpan = h('button', { class: 'btn btn-emas', type: 'button', disabled: !baru.length, onclick: async () => {
    const isi = baru.map(x => { const bobot = bobotMapel(c, x.mapel); return { guru_id: x.guru.id, kelas_id: x.kelas.id, mapel: x.mapel, tahun_ajaran: ST.periode.ta, semester: ST.periode.sem,
      jp: x.jp, blok: x.blok, target: x.target, kkm: bobot ? Number(bobot.kkm) || 75 : 75, jadwal: [],
      komponen: bobot && bobot.komponen && bobot.komponen.length ? bobot.komponen : KOMPONEN_AWAL(), rencana: { link: '', materi: [] } }; });
    d.sibuk(simpan, true, 'Menyimpan…');
    const rows = [];
    for (let i = 0; i < isi.length; i += 300) {
      const { data, error } = await d.sb.from('ag_ajar').insert(isi.slice(i, i + 300)).select('*');
      if (error) { d.sibuk(simpan, false, 'Simpan ' + baru.length + ' pembagian'); if (rows.length) muatUlang(); return toast('Gagal: ' + galat(error) + (rows.length ? ' (' + rows.length + ' pembagian pertama sudah tersimpan)' : ''), true); }
      rows.push(...(data || []));
    }
    ST.data.ajar.push(...rows);
    let pesan = rows.length + ' pembagian disimpan.', buruk = false;
    if (auto.checked) {
      d.sibuk(simpan, true, 'Menyusun jadwal…');
      const r = await jadwalkanDanSimpan(ctx(), new Set(rows.map(x => x.id)));
      if (r.error || r.pesan) { pesan += ' Jadwal otomatis belum dibuat: ' + (r.pesan || galat(r.error)); buruk = true; }
      else {
        const kurang = r.r.gagal.reduce((n, g) => n + g.sisa, 0);
        r.r.gagal.forEach(g => { ST.gagal[g.id] = g; });
        pesan += kurang ? ' ' + kurang + ' JP belum dapat jam kosong; lihat tab Susun Jadwal.' : ' Semua langsung terjadwal tanpa bentrok.'; buruk = !!kurang;
      }
    }
    tutup(); toast(pesan, buruk); muatUlang();
  } }, baru.length ? 'Simpan ' + baru.length + ' pembagian' : 'Tidak ada pembagian baru');
  const tutup = dialog('Unggah pembagian: ' + namaFile, [
    h('p', { style: 'margin:0 0 10px' }, h('b', null, baru.length + ' baru'), ' · ' + lewat.length + ' dilewati · ' + salah.length + ' bermasalah'),
    salah.some(x => /belum punya akun/.test(x.salah)) ? h('div', { class: 'pesan peringatan', style: 'margin-bottom:10px' }, 'Guru yang belum punya akun perlu ditambahkan dulu di bagian ',
      d.adalahAdmin() ? h('a', { href: D().alamat('guru') }, 'Guru & Akun') : 'Guru & Akun', ' (bisa unggah Excel juga), lalu unggah file ini lagi. Baris lain tetap bisa disimpan sekarang.') : null,
    h('div', { class: 'tabel-wrap kur-tabel-unggah' }, h('table', null, h('thead', null, h('tr', null, ['Baris', 'Guru', 'Mapel', 'Kelas', 'JP', 'Status'].map(t => h('th', null, t)))), tb)),
    h('label', { class: 'kur-cek', style: 'margin-top:12px;display:flex;gap:8px;align-items:center' }, auto, 'Langsung susun jadwal otomatis tanpa bentrok')],
    [h('button', { class: 'btn btn-garis', type: 'button', onclick: () => tutup() }, 'Batal'), simpan]);
  const kotak = document.querySelector('.kur-dialog'); if (kotak) kotak.classList.add('kur-dialog-lebar');
}

// Jumlah pekan semester: satu angka untuk semua pembagian program ini di periode aktif.
function panelPekan(c) {
  const d = D(), pekan = pekanSemester(c), per = kunciPeriode();
  const beda = c.ajar.filter(a => Number(a.target) !== pekan);
  const inp = h('input', { type: 'number', min: 1, max: 40, inputmode: 'numeric', value: pekan, style: 'max-width:90px;text-align:center', 'aria-label': 'Jumlah pekan semester' });
  const semuaTombol = [];
  const sibuk = (ya) => semuaTombol.forEach(x => { x.disabled = ya; });
  // Simpan jumlah pekan program ini lalu samakan target semua pembagian (= jumlah baris RPS guru).
  async function terapkan(n, label) {
    if (!(n >= 1 && n <= 40)) return toast('Jumlah pekan harus 1 sampai 40.', true);
    const ubah = c.ajar.filter(a => Number(a.target) !== n);
    const jadiKurang = ubah.filter(a => n > (Number(a.target) || 0) && rpsLengkap(a));
    if (n < pekan && c.ajar.length) {
      // Pekan yang dihapus: materi RPS-nya disimpan tapi tidak ditampilkan; cek dulu apakah sudah ada daftar hadirnya.
      const { data: pt } = await d.sb.from('ag_pertemuan').select('ajar_id').in('ajar_id', c.ajar.map(a => a.id)).gt('ke', n).limit(1000);
      const nPt = (pt || []).length;
      if (!confirm('Hapus pekan ' + (n + 1) + (pekan > n + 1 ? '–' + pekan : '') + '? Semester jadi ' + n + ' pekan dan RPS guru jadi ' + n + ' baris. Materi RPS pekan itu disimpan, akan muncul lagi bila pekannya ditambah kembali.' + (nPt ? '\n\nPerhatian: sudah ada ' + nPt + ' daftar hadir di pekan tersebut; datanya tidak dihapus tetapi di luar jumlah pekan semester.' : ''))) { inp.value = pekan; return; }
    } else if (jadiKurang.length && !confirm((n > pekan ? 'Tambah pekan: ' : '') + jadiKurang.length + ' RPS yang sudah lengkap akan butuh ' + n + ' baris materi. Daftar hadir kelas itu terkunci lagi sampai gurunya mengisi baris baru. Lanjutkan?')) { inp.value = pekan; return; }
    sibuk(true);
    const lama = ST.data.atur[c.prog] || ATUR_AWAL();
    const data = Object.assign({}, lama, { pekan: Object.assign({}, lama.pekan || {}, { [per]: n }) });
    const { error } = await d.sb.from('ag_pengaturan').upsert({ program: c.prog, data });
    if (error) { sibuk(false); return toast('Gagal: ' + galat(error), true); }
    ST.data.atur[c.prog] = data;
    const ids = ubah.map(a => a.id);
    for (let i = 0; i < ids.length; i += 200) {
      const { error: e2 } = await d.sb.from('ag_ajar').update({ target: n }).in('id', ids.slice(i, i + 200));
      if (e2) { sibuk(false); toast('Jumlah pekan tersimpan, tetapi sebagian pembagian gagal diperbarui: ' + galat(e2), true); return muatUlang(); }
    }
    ubah.forEach(a => { a.target = n; });
    toast((label ? label + '. ' : '') + 'Semester ' + per + ': ' + n + ' pekan' + (ubah.length ? '; RPS ' + ubah.length + ' pembagian kini ' + n + ' baris.' : '.'));
    gambar();
  }
  const kurang = h('button', { class: 'btn btn-garis', type: 'button', title: 'Hapus pekan terakhir', disabled: pekan <= 1, onclick: () => terapkan(pekan - 1, 'Pekan ' + pekan + ' dihapus') }, '− Hapus pekan');
  const tambah = h('button', { class: 'btn btn-garis', type: 'button', title: 'Tambah satu pekan di akhir semester', disabled: pekan >= 40, onclick: () => terapkan(pekan + 1, 'Pekan ' + (pekan + 1) + ' ditambahkan') }, '+ Tambah pekan');
  const btn = h('button', { class: 'btn btn-emas', type: 'button', onclick: () => terapkan(Math.round(Number(inp.value))) }, 'Simpan & terapkan');
  semuaTombol.push(kurang, tambah, btn);
  return h('div', { class: 'kur-panel' }, h('h2', null, 'Jumlah pekan semester ' + per),
    h('div', { class: 'kur-baris', style: 'gap:10px;align-items:center;flex-wrap:wrap' }, kurang, inp, h('span', null, 'pekan'), tambah, btn),
    h('p', { class: 'ket', style: 'margin-top:8px' }, '1 pekan = 1 pertemuan. Salah hitung? Pakai "+ Tambah pekan" atau "− Hapus pekan" (pekan terakhir), atau ketik angkanya lalu "Simpan & terapkan". RPS tiap guru langsung berisi baris materi sebanyak ini, dan daftar hadir baru terbuka setelah semua baris terisi. Berlaku untuk semua pembagian ' + d.namaProgram(c.prog) + ' di semester ini.'),
    beda.length ? h('div', { class: 'pesan peringatan', style: 'margin-top:8px' }, beda.length + ' pembagian belum ' + pekan + ' pekan (' + beda.slice(0, 5).map(a => a.mapel + ' ' + namaKelas(a.kelas_id) + ': ' + (a.target || 0)).join(', ') + (beda.length > 5 ? ', …' : '') + '). Klik "Simpan & terapkan" untuk menyamakan.') : null);
}
function tabPembagian(c) {
  const d = D();
  const guru = ST.data.guru;
  const yatim = c.ajar.filter(a => !adaGuru(a.guru_id));
  const infoYatim = yatim.length ? h('div', { class: 'pesan peringatan', style: 'margin-bottom:14px' },
    h('b', null, yatim.length + ' pembagian dipegang akun yang bukan Guru'), ' (admin, Bidang Kurikulum, atau akun nonaktif). Admin dan Bidang Kurikulum tidak dihitung sebagai guru. ',
    'Pada baris bertanda ⚠ di daftar bawah, klik ', h('b', null, 'Ubah'), ' lalu pilih guru pengganti, atau hapus barisnya.') : null;
  const opsiGuru = (v) => [h('option', { value: '' }, '— pilih guru —'), ...guru.map(g => h('option', { value: g.id, selected: g.id === v }, g.nama))];
  const aGuru = h('select', { onchange: () => { ST.filterGuru = aGuru.value; } }, ...opsiGuru(ST.filterGuru));
  const jjg = jenjangProgram(c);
  const mapelAda = unikMapel(jjg.flatMap(j => daftarMapel(c, j)));
  const labelMapel = (m) => { const di = jjg.filter(j => adaDiDaftar(c, j, m)); return m + (jjg.length > 1 && di.length === 1 ? ' (' + di[0] + ')' : ''); };
  const aMapel = h('select', { onchange: () => segarKelasMapel() }, h('option', { value: '' }, mapelAda.length ? '— pilih mapel —' : '— daftar mapel kosong —'), mapelAda.map(m => h('option', { value: m }, labelMapel(m))));
  const aJp = h('input', { type: 'number', min: 1, max: 20, value: 2 });
  const aBlok = h('select', null, [1, 2, 3, 4].map(n => h('option', { value: n, selected: n === 2 }, n + ' JP')));
  const pekan = pekanSemester(c);
  const jpKelas = {}; c.ajar.forEach(a => { jpKelas[a.kelas_id] = (jpKelas[a.kelas_id] || 0) + (Number(a.jp) || 0); });
  const kapasitas = (k) => kapasitasT(c.atur.jj[jenjangKelas(k)], c.atur.hari);
  const cek = c.kelas.map(k => ({ k, el: h('input', { type: 'checkbox', value: k.id }), ket: h('small', null, (jpKelas[k.id] || 0) + '/' + kapasitas(k) + ' JP terisi') }));
  const kotakKelas = h('div', { class: 'kur-pilih-kelas' }, cek.map(({ k, el, ket }) => h('label', null, el, h('span', null, k.nama, ket))));
  // Kelas yang jenjangnya tidak punya mapel terpilih tidak bisa dicentang.
  function segarKelasMapel() {
    const m = aMapel.value;
    cek.forEach(x => {
      const ok = !m || adaDiDaftar(c, jenjangKelas(x.k), m);
      x.el.disabled = !ok; if (!ok) x.el.checked = false;
      x.el.closest('label').style.opacity = ok ? '' : '.5';
      x.ket.textContent = ok ? (jpKelas[x.k.id] || 0) + '/' + kapasitas(x.k) + ' JP terisi' : m + ' tidak ada di daftar ' + jenjangKelas(x.k);
    });
  }
  const aBtn = h('button', { class: 'btn btn-emas', type: 'button', onclick: async () => {
    const dipilih = cek.filter(x => x.el.checked).map(x => x.k.id);
    if (!aGuru.value) return toast('Pilih guru.', true);
    const mapel = aMapel.value.trim();
    if (!mapel) return toast('Pilih mata pelajaran. Daftarnya diatur di tab Mata Pelajaran.', true);
    if (!dipilih.length) return toast('Centang minimal satu kelas.', true);
    const luarDaftar = dipilih.filter(id => !adaDiDaftar(c, jenjangId(id), mapel));
    if (luarDaftar.length) return toast(mapel + ' tidak ada di daftar mapel ' + jenjangId(luarDaftar[0]) + ' (' + luarDaftar.map(namaKelas).join(', ') + '). Tambahkan dulu di tab Mata Pelajaran.', true);
    const jp = Math.max(1, Math.min(20, Number(aJp.value) || 2)), blok = Number(aBlok.value) || 2;
    const sama = c.ajar.filter(a => kunciMapel(a.mapel) === kunciMapel(mapel) && dipilih.includes(a.kelas_id));
    const sudahSaya = new Set(sama.filter(a => a.guru_id === aGuru.value).map(a => a.kelas_id));
    const guruLain = sama.filter(a => a.guru_id !== aGuru.value);
    if (guruLain.length && !confirm(mapel + ' di ' + guruLain.map(a => namaKelas(a.kelas_id) + ' (' + namaGuru(a.guru_id) + ')').join(', ') + ' sudah dipegang guru lain. Tetap tambahkan?')) return;
    const bobot = bobotMapel(c, mapel);
    const baru = dipilih.filter(id => !sudahSaya.has(id)).map(id => ({ guru_id: aGuru.value, kelas_id: id, mapel, tahun_ajaran: ST.periode.ta, semester: ST.periode.sem,
      jp, blok, target: pekan, kkm: bobot ? Number(bobot.kkm) || 75 : 75,
      jadwal: [], komponen: bobot && bobot.komponen && bobot.komponen.length ? bobot.komponen : KOMPONEN_AWAL(), rencana: { link: '', materi: [] } }));
    if (!baru.length) return toast('Pembagian itu sudah ada.', true);
    d.sibuk(aBtn, true, 'Menyimpan & menjadwalkan…');
    const { data: rows, error } = await d.sb.from('ag_ajar').insert(baru).select('*');
    if (error) { d.sibuk(aBtn, false, 'Simpan & jadwalkan otomatis'); return toast('Gagal: ' + galat(error), true); }
    ST.filterGuru = aGuru.value;
    ST.data.ajar.push(...rows);
    const c2 = ctx();
    const ids = new Set(rows.map(r => r.id));
    const hasil = await jadwalkanDanSimpan(c2, ids);
    d.sibuk(aBtn, false, 'Simpan & jadwalkan otomatis');
    if (hasil.error || hasil.pesan) toast('Pembagian tersimpan, tetapi jadwal otomatis belum dibuat: ' + (hasil.pesan || galat(hasil.error)), true);
    else {
      const kurang = hasil.r.gagal.reduce((n, g) => n + g.sisa, 0);
      rows.forEach(r => { r.jadwal = hasil.r.jadwal[r.id] || []; });
      hasil.r.gagal.forEach(g => { ST.gagal[g.id] = g; });
      toast(kurang ? rows.length + ' pembagian disimpan. ' + kurang + ' JP belum dapat jam kosong; lihat tab Susun Jadwal.' : rows.length + ' pembagian disimpan dan langsung terjadwal tanpa bentrok.', !!kurang);
    }
    muatUlang();
  } }, 'Simpan & jadwalkan otomatis');

  // Daftar pembagian
  const fGuru = h('select', { onchange: () => { ST.filterGuru = fGuru.value; gambarDaftar(); } }, h('option', { value: '' }, 'Semua guru'), ...guru.map(g => h('option', { value: g.id, selected: g.id === ST.filterGuru }, g.nama)));
  const tb = h('tbody');
  const urut = c.ajar.slice().sort((a, b) => (namaGuru(a.guru_id) + a.mapel + namaKelas(a.kelas_id)).localeCompare(namaGuru(b.guru_id) + b.mapel + namaKelas(b.kelas_id), 'id', { numeric: true }));
  function editor(a, tr) {
    const eGuru = h('select', null, ...opsiGuru(a.guru_id));
    const jA = jenjangId(a.kelas_id), opsiM = daftarMapel(c, jA);
    const eMapel = h('select', null, opsiM.some(m => kunciMapel(m) === kunciMapel(a.mapel)) ? null : h('option', { value: a.mapel, selected: true }, a.mapel + ' (tidak ada di daftar ' + jA + ')'),
      opsiM.map(m => h('option', { value: m, selected: kunciMapel(m) === kunciMapel(a.mapel) }, m)));
    const eJp = h('input', { type: 'number', min: 1, max: 20, value: a.jp || 2 });
    const eBlok = h('select', null, [1, 2, 3, 4].map(n => h('option', { value: n, selected: n === (Number(a.blok) || 2) }, n + ' JP')));
    const simpan = h('button', { class: 'btn btn-kecil', type: 'button', onclick: async () => {
      if (!eGuru.value || !eMapel.value.trim()) return toast('Guru dan mapel wajib diisi.', true);
      const jp = Math.max(1, Number(eJp.value) || 2), blok = Number(eBlok.value) || 2;
      const ganti = eGuru.value !== a.guru_id;
      const terpakai = jpAjar(a);
      d.sibuk(simpan, true, 'Menyimpan…');
      const isian = { guru_id: eGuru.value, mapel: eMapel.value.trim(), jp, blok, target: pekan };
      if (ganti) isian.jadwal = [];
      const { error } = await d.sb.from('ag_ajar').update(isian).eq('id', a.id);
      if (error) { d.sibuk(simpan, false, 'Simpan'); return toast('Gagal: ' + galat(error), true); }
      Object.assign(a, isian);
      let pesan = 'Tersimpan.';
      if (ganti || terpakai !== jp || Number(a.blok) !== blok) {
        // Atur ulang jam kelas ajar ini saja; yang dikunci tetap bila guru sama
        const hasil = await jadwalkanDanSimpan(ctx(), new Set([a.id]), x => ganti ? [] : terpakai > jp ? (x.jadwal || []).filter(e => e.kunci) : (x.jadwal || []));
        if (hasil.error) pesan = 'Tersimpan, tetapi jadwal belum diperbarui: ' + galat(hasil.error);
        else if (hasil.r) { const g = hasil.r.gagal[0]; if (g) ST.gagal[g.id] = g; pesan = g ? 'Tersimpan. ' + g.sisa + ' JP belum dapat jam kosong.' : 'Tersimpan dan jadwal diperbarui otomatis.'; }
      }
      toast(pesan, /belum/.test(pesan)); muatUlang();
    } }, 'Simpan');
    const ed = h('tr', { class: 'kur-editor' }, h('td', { colspan: 6 },
      h('div', { class: 'form-tambah' }, h('div', null, h('label', null, 'Guru'), eGuru), h('div', null, h('label', null, 'Mapel'), eMapel),
        h('div', null, h('label', null, 'JP per pekan'), eJp), h('div', null, h('label', null, 'Maks. JP berurutan'), eBlok)),
      h('p', { class: 'ket', style: 'margin:8px 0' }, 'Ganti guru atau JP: jam pelajaran kelas ajar ini disusun ulang otomatis tanpa bentrok. Jam yang diatur manual bisa diubah di tab Susun Jadwal.'),
      h('div', { style: 'display:flex;gap:8px' }, simpan, h('button', { class: 'btn btn-garis btn-kecil', type: 'button', onclick: () => ed.remove() }, 'Batal'))));
    tr.after(ed);
  }
  function gambarDaftar() {
    const daftar = urut.filter(a => !ST.filterGuru || a.guru_id === ST.filterGuru);
    tb.replaceChildren(...(daftar.length ? daftar.map(a => {
      const tj = jpAjar(a), jp = Number(a.jp) || 0;
      const yatim = !adaGuru(a.guru_id);
      const tr = h('tr', { class: yatim ? 'kur-yatim' : null }, h('td', null, yatim ? h('span', { style: 'color:var(--merah,#b42318)', title: 'Akun ini bukan Guru (admin, Bidang Kurikulum, atau tidak aktif). Klik Ubah lalu pilih guru.' }, '⚠ ' + namaGuru(a.guru_id)) : namaGuru(a.guru_id)), h('td', null, h('b', null, a.mapel)), h('td', null, namaKelas(a.kelas_id)),
        h('td', null, h('span', { class: 'kur-jp ' + (tj >= jp ? 'ok' : 'kurang'), title: (a.jadwal || []).map(teksEntri).join('\n') || 'Belum terjadwal' }, tj + '/' + jp + ' JP')),
        h('td', null, rpsLengkap(a) ? h('span', { class: 'kur-jp ok' }, '✓ Lengkap') : h('span', { class: 'kur-jp kurang', title: 'Guru belum bisa mengisi daftar hadir sampai RPS lengkap' }, rpsTerisi(a) + '/' + (a.target || 0))),
        h('td', { style: 'white-space:nowrap' },
          h('button', { class: 'btn btn-garis btn-kecil', onclick: () => { const n = tr.nextElementSibling; if (n && n.classList.contains('kur-editor')) n.remove(); else editor(a, tr); } }, 'Ubah'), ' ',
          h('button', { class: 'btn btn-merah btn-kecil', onclick: async () => {
            if (!confirm('Hapus pembagian ' + a.mapel + ' · ' + namaKelas(a.kelas_id) + ' dari ' + namaGuru(a.guru_id) + '? Jam pelajarannya dikosongkan. Daftar hadir & nilai yang sudah diisi ikut tersembunyi.')) return;
            const { error } = await d.sb.from('ag_ajar').update({ dihapus: true }).eq('id', a.id);
            if (error) return toast('Gagal: ' + galat(error), true);
            toast('Pembagian dihapus.'); muatUlang();
          } }, 'Hapus')));
      return tr;
    }) : [h('tr', null, h('td', { colspan: 6, class: 'kur-kosong' }, 'Belum ada pembagian mengajar di ' + D().namaProgram(c.prog) + ' ' + ST.periode.ta + ' ' + ST.periode.sem + '.'))]));
  }
  gambarDaftar();
  const salinBtn = h('button', { class: 'btn btn-garis btn-kecil', onclick: () => {
    const t = [['Guru', 'Mata pelajaran', 'Kelas', 'JP/pekan', 'Jadwal', 'RPS'], ...urut.map(a => [namaGuru(a.guru_id), a.mapel, namaKelas(a.kelas_id), a.jp, (a.jadwal || []).map(teksEntri).join('; '), rpsLengkap(a) ? 'Lengkap' : rpsTerisi(a) + '/' + a.target])].map(r => r.join('\t')).join('\n');
    navigator.clipboard.writeText(t).then(() => toast('Disalin. Tempel di Excel.'), () => toast('Gagal menyalin.', true));
  } }, 'Salin ke Excel');

  // Beban guru
  const sedia = ST.data.sedia;
  const beban = guru.map(g => {
    const di = c.ajar.filter(a => a.guru_id === g.id), luar = c.lain.filter(a => a.guru_id === g.id);
    return { g, n: di.length, jp: di.reduce((s, a) => s + (Number(a.jp) || 0), 0), luar: luar.reduce((s, a) => s + (Number(a.jp) || 0), 0), hari: sedia[g.id] };
  }).filter(b => b.n && (!ST.filterGuru || b.g.id === ST.filterGuru));
  const belumMengajar = guru.filter(g => !c.ajar.some(a => a.guru_id === g.id));

  const lalu = !c.ajar.length ? window.DM.pembagianLalu(c.prog, kunciPeriode()) : null;
  const salinLalu = lalu ? h('div', { class: 'pesan info', style: 'margin-bottom:14px' }, 'Pembagian ' + d.namaProgram(c.prog) + ' ' + lalu.periode + ' berisi ' + lalu.isi.length + ' kelas ajar. ', h('button', { class: 'btn btn-kecil', type: 'button', onclick: async () => {
    const n = pekanSemester(c), { data, error } = await d.sb.from('ag_ajar').insert(lalu.isi.map(a => Object.assign(a, { tahun_ajaran: ST.periode.ta, semester: ST.periode.sem, target: n })));
    if (error) return toast('Gagal: ' + galat(error), true);
    toast(data.length + ' kelas ajar dan jadwalnya disalin. RPS, hadir, dan nilai mulai dari kosong.'); muatUlang();
  } }, 'Salin beserta jadwalnya')) : null;
  return [infoYatim, salinLalu, panelPekan(c),
    h('div', { class: 'kur-panel' }, h('h2', null, 'Bagikan mata pelajaran ke guru'),
      c.kelas.length ? h('div', { class: 'kur-baris kur-unggah', style: 'gap:8px;margin-bottom:14px' },
        h('button', { class: 'btn btn-garis', type: 'button', onclick: () => unduhTemplatPembagian(c, mapelAda) }, '⬇ Unduh templat pembagian (Excel)'),
        h('button', { class: 'btn', type: 'button', onclick: () => unggahPembagian(c, mapelAda) }, '⬆ Unggah pembagian (Excel/CSV)'),
        h('span', { class: 'ket' }, 'Isi banyak guru & mapel sekaligus di Excel, lalu unggah. Jadwal langsung disusun otomatis.')) : null,
      c.kelas.length ? [
        h('div', { class: 'form-tambah' }, h('div', null, h('label', null, 'Nama guru'), aGuru), h('div', null, h('label', null, 'Mata pelajaran'), aMapel, h('small', { class: 'ket' }, 'Tidak ada di pilihan? ', h('a', { href: D().alamat('mapel') }, 'Atur daftar mapel'))),
          h('div', null, h('label', null, 'JP per pekan'), aJp), h('div', null, h('label', null, 'Maks. JP berurutan'), aBlok)),
        h('label', { style: 'margin-top:12px' }, 'Kelas yang diajar'), kotakKelas,
        h('div', { style: 'margin-top:12px;display:flex;gap:12px;align-items:center;flex-wrap:wrap' }, aBtn,
          h('span', { class: 'ket' }, 'Jam pelajaran dicarikan otomatis: tidak bentrok dengan jadwal guru itu (termasuk di program lain) maupun jadwal kelasnya, dan hanya di hari guru bisa mengajar.'))]
        : h('div', { class: 'pesan info' }, 'Belum ada kelas di ' + D().namaProgram(c.prog) + '. ', h('a', { href: D().alamat('kelas') }, 'Tambahkan kelas dulu'), '.')),
    h('div', { class: 'kur-panel' }, h('div', { class: 'kur-baris' }, h('h2', null, 'Daftar pembagian ' + ST.periode.ta + ' ' + ST.periode.sem), fGuru, salinBtn),
      (() => { const n = c.ajar.filter(a => jpAjar(a) < (Number(a.jp) || 0)); const jp = n.reduce((t, a) => t + Math.max(0, (Number(a.jp) || 0) - jpAjar(a)), 0);
        return c.ajar.length ? h('div', { class: 'kur-baris', style: 'gap:12px;margin:4px 0 12px;flex-wrap:wrap;align-items:center' }, tombolJadwalSemua(),
          h('span', { class: 'ket' }, n.length ? n.length + ' pembagian di program ini belum lengkap (' + jp + ' JP). Satu klik: semua dijadwalkan tanpa bentrok dan langsung disimpan.' : 'Semua pembagian di program ini sudah terjadwal lengkap.')) : null; })(),
      h('div', { class: 'tabel-wrap' }, h('table', null, h('thead', null, h('tr', null, ['Guru', 'Mapel', 'Kelas', 'Terjadwal', 'RPS', ''].map(t => h('th', null, t)))), tb)),
      h('p', { class: 'ket', style: 'margin-top:8px' }, 'Kolom RPS: guru baru bisa mengisi daftar hadir setelah materi semua pertemuan di RPS-nya terisi.')),
    h('div', { class: 'kur-panel' }, h('h2', null, 'Beban mengajar'),
      beban.length ? h('div', { class: 'tabel-wrap' }, h('table', null,
        h('thead', null, h('tr', null, ['Guru', 'Kelas ajar', 'JP/pekan di program ini', 'JP di program lain', 'Hari mengajar'].map(t => h('th', null, t)))),
        h('tbody', null, beban.map(b => h('tr', null, h('td', null, b.g.nama), h('td', null, String(b.n)), h('td', null, String(b.jp)), h('td', null, String(b.luar || '-')),
          h('td', null, b.hari && b.hari.hari && b.hari.hari.length ? b.hari.hari.map(x => HARI[x].slice(0, 3)).join(', ') : h('small', { style: 'color:var(--abu)' }, 'Semua hari sekolah')))))))
        : h('p', { class: 'ket' }, 'Belum ada guru yang mengajar di ' + D().namaProgram(c.prog) + ' ' + ST.periode.ta + ' ' + ST.periode.sem + '.'),
      belumMengajar.length && !ST.filterGuru ? h('details', { style: 'margin-top:10px' }, h('summary', { class: 'ket', style: 'cursor:pointer' }, belumMengajar.length + ' akun belum mengajar di program ini'),
        h('p', { class: 'ket', style: 'margin-top:6px' }, belumMengajar.map(g => g.nama).join(', '))) : null)];
}

/* ---------- Tampilan gabungan SMA & SMP (seperti jadwal di kertas) ---------- */
// Satu hari dipecah per jenjang menjadi segmen JP yang dipisah istirahat; segmen ke-n SMA sejajar dengan segmen ke-n SMP.
function segmenHari(t, x) {
  t = tHari(t, x);
  const n = maksJamT(t, x), jp = [], jeda = []; let seg = [];
  for (let p = 0; p < n; p++) {
    seg.push(p);
    if (p < n - 1 && menit(t.jam[p + 1].mulai) > menit(t.jam[p].selesai)) {
      jp.push(seg); seg = [];
      jeda.push({ mulai: t.jam[p].selesai, selesai: t.jam[p + 1].mulai, nama: namaJedaT(t, t.jam[p].selesai, t.jam[p + 1].mulai) });
    }
  }
  if (seg.length) jp.push(seg);
  return { jp, jeda };
}
// → [{ jeda: bool, SMA: {p} | {jeda} | null, SMP: ... }]
function barisGabungan(c, x, jj) {
  const seg = {}; jj.forEach(j => { seg[j] = segmenHari(c.atur.jj[j], x); });
  const nSeg = Math.max(0, ...jj.map(j => seg[j].jp.length));
  const rows = [];
  for (let i = 0; i < nSeg; i++) {
    const L = Math.max(...jj.map(j => (seg[j].jp[i] || []).length));
    for (let r = 0; r < L; r++) { const row = {}; jj.forEach(j => { const s = seg[j].jp[i]; row[j] = s && r < s.length ? { p: s[r] } : null; }); rows.push(row); }
    if (jj.some(j => seg[j].jeda[i])) { const row = { jeda: true }; jj.forEach(j => { const d = seg[j].jeda[i]; row[j] = d ? { jeda: d } : null; }); rows.push(row); }
  }
  return rows;
}
// Nomor & warna guru untuk legenda (urut nama)
function legendaGuru(c) {
  const ids = [...new Set(c.ajar.map(a => a.guru_id))].sort((x, y) => namaGuru(x).localeCompare(namaGuru(y), 'id'));
  const peta = {}; ids.forEach((id, i) => { peta[id] = { no: i + 1, warna: 'hsl(' + Math.round((i * 137.508) % 360) + ' 70% ' + (i % 2 ? 78 : 70) + '%)' }; });
  return { ids, peta };
}
const SINGKAT_MAPEL = { 'matematika': 'MTK', 'bahasa indonesia': 'B.IND', 'bahasa inggris': 'B.ING', 'bahasa arab': 'B.ARB', 'bahasa daerah': 'B.DAE',
  'pendidikan agama islam': 'PAI', 'ppkn / pendidikan pancasila': 'PPKN', 'ppkn': 'PPKN', 'pendidikan pancasila': 'PPKN', 'informatika': 'INF', 'seni budaya': 'SBD', 'prakarya': 'PKY',
  'fisika': 'FIS', 'kimia': 'KIM', 'biologi': 'BIO', 'ekonomi': 'EKO', 'geografi': 'GEO', 'sosiologi': 'SOS', 'sejarah': 'SEJ', 'tahfizh': 'THF', 'tahsin': 'THS', 'fiqih': 'FIQ', 'hadits': 'HDS', 'aqidah': 'AQD' };
// Singkatan mapel untuk sel jadwal gabungan: kode mapel bila diisi, singkatan umum, atau huruf depan.
const singkatMapel = (a) => {
  if (a.kode && String(a.kode).trim()) return String(a.kode).trim();
  const m = kunciMapel(a.mapel); if (SINGKAT_MAPEL[m]) return SINGKAT_MAPEL[m];
  const k = String(a.mapel || '').replace(/\(.*?\)/g, '').split(/[\s/]+/).filter(w => w && !/^(dan|&)$/i.test(w));
  return k.length > 1 ? k.map(w => w[0].toUpperCase()).join('').slice(0, 5) : (k[0] || '').slice(0, 4).toUpperCase();
};
// Entri jadwal kelas k yang menutup JP p (jam t) di hari x
function cariIsi(c, jdw, kid, x, t, p) {
  const P = tHari(t, x).jam[p]; if (!P) return null;
  for (const a of c.ajar) {
    if (a.kelas_id !== kid) continue;
    const d = jdw(a), i = d.findIndex(e => Number(e.hari) === x && menit(e.mulai) < menit(P.selesai) && menit(P.mulai) < menit(e.selesai));
    if (i >= 0) return { a, e: d[i], i };
  }
  return null;
}

/* ---------- Tab: Jadwal ---------- */
/* ---------- Unduh jadwal sebagai Excel (per kelas / per guru) ---------- */
function unduhJadwalExcel(c, jenis) {
  const L = window.Lembar, d = D();
  const hari = c.atur.hari;
  const jdw = (a) => (ST.draf && ST.draf[a.id]) || a.jadwal || [];
  const jjAda = JENJANG.filter(j => c.kelas.some(k => jenjangKelas(k) === j));
  // Baris: JP dan istirahat di antaranya (per jenjang)
  const barisJam = (t) => { const b = []; t.jam.forEach((p, i) => {
    b.push({ p: i, label: 'JP ' + (i + 1) + '\n' + p.mulai + '–' + p.selesai });
    if (t.jam[i + 1] && menit(t.jam[i + 1].mulai) > menit(p.selesai)) b.push({ jeda: true, label: namaJedaT(t, p.selesai, t.jam[i + 1].mulai) + '\n' + p.selesai + '–' + t.jam[i + 1].mulai });
  }); return b; };
  const tutup = (e, t, p) => { const P = tHari(t, Number(e.hari)).jam[p]; return !!P && menit(e.mulai) < menit(P.selesai) && menit(P.mulai) < menit(e.selesai); };
  function lembarUntuk(nama, daftar, teks, t) { // daftar: [{a, e}]
    const isi = barisJam(t).map(b => [b.label, ...hari.map(x => {
      if (b.jeda) return '';
      if (b.p >= maksJamT(t, x)) return '—';
      return daftar.filter(({ e }) => Number(e.hari) === x && tutup(e, t, b.p)).map(teks).join('\n');
    })]);
    return { nama, kolom: [{ judul: 'Jam', lebar: 16 }, ...hari.map(x => ({ judul: HARI[x], lebar: 24 }))], baris: isi, bungkus: true, tinggi: 34 };
  }
  const entri = (ajar) => ajar.flatMap(a => jdw(a).map(e => ({ a, e })));
  const np = d.namaProgram(c.prog), per = ST.periode.ta + ' ' + ST.periode.sem;
  const lembar = [];
  if (jenis === 'kelas') {
    // Gabungan SMA & SMP: baris hari+jam, SMA di kiri, SMP di kanan
    if (jjAda.length > 1) {
      const jj = ['SMA', 'SMP'], kls = {}; jj.forEach(j => { kls[j] = c.kelas.filter(k => jenjangKelas(k) === j); });
      const lg = legendaGuru(c), gab = [];
      hari.forEach(x => barisGabungan(c, x, jj).forEach((row, ri) => {
        const sisi = (j) => { const t = c.atur.jj[j], s = row[j];
          if (!s) return ['', '', ...kls[j].map(() => '')];
          if (s.jeda) return ['', s.jeda.mulai + '–' + s.jeda.selesai, s.jeda.nama.toUpperCase(), ...kls[j].slice(1).map(() => '')];
          const P = tHari(t, x).jam[s.p];
          return [String(s.p + 1), P.mulai + '–' + P.selesai, ...kls[j].map(k => { const z = cariIsi(c, jdw, k.id, x, t, s.p); return z ? lg.peta[z.a.guru_id].no + '. ' + singkatMapel(z.a) : ''; })];
        };
        gab.push([ri === 0 ? HARI[x] : '', ...sisi('SMA'), ...sisi('SMP')]);
      }));
      lembar.push({ nama: 'Gabungan SMA & SMP', kolom: [{ judul: 'Hari', lebar: 10 }, ...jj.flatMap(j => [{ judul: j + ' Jam', lebar: 7 }, { judul: 'Waktu', lebar: 13 }, ...kls[j].map(k => ({ judul: k.nama, lebar: 11 }))])], baris: gab, bungkus: true, tinggi: 20 });
      lembar.push({ nama: 'Nama Guru', kolom: [{ judul: 'No', lebar: 6 }, { judul: 'Nama guru', lebar: 36 }, { judul: 'Mata pelajaran (singkatan)', lebar: 60 }],
        baris: lg.ids.map(id => [lg.peta[id].no, namaGuru(id), [...new Set(c.ajar.filter(a => a.guru_id === id).map(a => a.mapel + ' (' + singkatMapel(a) + ')'))].join(', ')]), bungkus: true, tinggi: 20 });
    }
    // Jadwal induk per jenjang: baris hari+jam, kolom kelas
    jjAda.forEach(j => {
      const t = c.atur.jj[j], kls = c.kelas.filter(k => jenjangKelas(k) === j), induk = [];
      hari.forEach(x => barisJam(tHari(t, x)).forEach(b => {
        if (b.p >= maksJamT(t, x)) return;
        induk.push([HARI[x], b.label, ...kls.map(k => b.jeda ? '' : c.ajar.filter(a => a.kelas_id === k.id).flatMap(a => jdw(a).filter(e => Number(e.hari) === x && tutup(e, t, b.p)).map(() => a.mapel + '\n' + singkat(namaGuru(a.guru_id)))).join('\n'))]);
      }));
      lembar.push({ nama: 'Jadwal Induk ' + j, kolom: [{ judul: 'Hari', lebar: 10 }, { judul: 'Jam', lebar: 16 }, ...kls.map(k => ({ judul: k.nama, lebar: 20 }))], baris: induk, bungkus: true, tinggi: 34 });
    });
    c.kelas.forEach(k => lembar.push(lembarUntuk(k.nama, entri(c.ajar.filter(a => a.kelas_id === k.id)), ({ a }) => a.mapel + '\n' + namaGuru(a.guru_id), c.atur.jj[jenjangKelas(k)])));
  } else {
    const guruIds = [...new Set(c.ajar.map(a => a.guru_id))].sort((x, y) => namaGuru(x).localeCompare(namaGuru(y), 'id'));
    const rekap = guruIds.map(gid => {
      const di = c.ajar.filter(a => a.guru_id === gid), luar = c.lain.filter(a => a.guru_id === gid);
      const jp = di.reduce((n, a) => n + jpAjar(a, jdw(a)), 0), harus = di.reduce((n, a) => n + (Number(a.jp) || 0), 0);
      return [namaGuru(gid), [...new Set(di.map(a => a.mapel))].join(', '), [...new Set(di.map(a => namaKelas(a.kelas_id)))].join(', '), jp + '/' + harus, luar.length ? luar.reduce((n, a) => n + jpAjar(a), 0) : '', [...new Set(di.flatMap(a => jdw(a).map(e => Number(e.hari))))].sort().map(x => HARI[x]).join(', ')];
    });
    lembar.push({ nama: 'Rekap Guru', kolom: [{ judul: 'Guru', lebar: 32 }, { judul: 'Mata pelajaran', lebar: 30 }, { judul: 'Kelas', lebar: 34 }, { judul: 'JP terjadwal', lebar: 13 }, { judul: 'JP program lain', lebar: 15 }, { judul: 'Hari mengajar', lebar: 36 }], baris: rekap, bungkus: true, tinggi: 30 });
    guruIds.forEach(gid => {
      const di = c.ajar.filter(a => a.guru_id === gid);
      const jjG = JENJANG.filter(j => di.some(a => jenjangId(a.kelas_id) === j));
      jjG.forEach(j => {
        const sini = di.filter(a => jenjangId(a.kelas_id) === j), lainJ = di.filter(a => jenjangId(a.kelas_id) !== j);
        lembar.push(lembarUntuk(namaGuru(gid) + (jjG.length > 1 ? ' ' + j : ''), [...entri(sini), ...entri(lainJ).map(x => Object.assign({}, x, { luar: jenjangId(x.a.kelas_id) })), ...entri(c.lain.filter(a => a.guru_id === gid)).map(x => Object.assign({}, x, { luar: 'program lain' }))],
          ({ a, luar }) => a.mapel + '\n' + namaKelas(a.kelas_id) + (luar ? ' (' + luar + ')' : ''), c.atur.jj[j]));
      });
    });
  }
  L.unduh('jadwal-' + (jenis === 'kelas' ? 'per-kelas' : 'per-guru') + '-' + amanFile(np) + '-' + amanFile(per) + '.xlsx', L.buatXlsx(lembar));
  if (ST.draf && drafBerubah(c).length) toast('Catatan: file berisi jadwal di layar, termasuk perubahan yang belum disimpan.');
}

function tabJadwal(c) {
  const d = D();
  pastikanDraf(c);
  if (!c.atur.jj.SMP.jam.length && !c.atur.jj.SMA.jam.length) return h('div', { class: 'pesan peringatan' }, 'Jam pelajaran belum diatur. ', h('a', { href: D().alamat('jam') }, 'Atur jam pelajaran'), '.');
  if (!c.ajar.length) return h('div', { class: 'pesan info' }, 'Belum ada pembagian mengajar. ', h('a', { href: D().alamat('pembagian') }, 'Bagikan mata pelajaran ke guru'), ' — jadwal langsung tersusun otomatis.');
  const tA = (a) => c.atur.jj[jenjangId(a.kelas_id)];
  const jjAda = JENJANG.filter(j => c.kelas.some(k => jenjangKelas(k) === j));
  const jdw = (a) => ST.draf[a.id] || [];
  const ubah = drafBerubah(c);
  const totalJp = c.ajar.reduce((n, a) => n + (Number(a.jp) || 0), 0);
  const terjadwal = c.ajar.reduce((n, a) => n + Math.min(Number(a.jp) || 0, jpAjar(a, ST.draf[a.id])), 0);
  const kurang = c.ajar.map(a => ({ a, sisa: (Number(a.jp) || 0) - jpAjar(a, ST.draf[a.id]) })).filter(x => x.sisa > 0);
  const semuaDraf = () => [...c.ajar.map(a => ({ id: a.id, guru_id: a.guru_id, kelas_id: a.kelas_id, jadwal: ST.draf[a.id] || [], a })), ...c.lain.map(a => ({ id: a.id, guru_id: a.guru_id, kelas_id: a.kelas_id, jadwal: a.jadwal || [], a, luar: true }))];

  function jalankan(mode) {
    const btns = document.querySelectorAll('.kur-alat button'); btns.forEach(b => { b.disabled = true; });
    toast('Menyusun jadwal…');
    setTimeout(() => {
      const r = susunPintar([c], mode, a => ST.draf[a.id] || [], 2500);
      c.ajar.forEach(a => { ST.draf[a.id] = r.jadwal[a.id] || []; });
      ST.gagal = {}; r.gagal.forEach(g => { ST.gagal[g.id] = g; });
      const k = r.gagal.reduce((n, g) => n + g.sisa, 0);
      tandaiDraf(); gambar();
      const info = teksMutu(r);
      toast((k ? 'Tersusun, tetapi ' + k + ' JP belum dapat jam kosong. Lihat daftar di atas jadwal. ' : 'Jadwal tersusun tanpa bentrok. ') + (info ? info + ' ' : '') + (k ? 'Belum disimpan.' : 'Periksa lalu klik "Simpan jadwal".'), !!k);
    }, 30);
  }
  const btnSimpan = h('button', { class: 'btn', disabled: !ubah.length, onclick: async () => {
    const kirim = drafBerubah(c).map(id => ({ id, jadwal: ST.draf[id] }));
    d.sibuk(btnSimpan, true, 'Menyimpan…');
    const { error } = await d.sb.rpc('ag_simpan_jadwal', { p_data: kirim });
    if (error) { d.sibuk(btnSimpan, false, '💾 Simpan jadwal'); return toast('Gagal menyimpan: ' + galat(error), true); }
    d.bersih(); toast('Jadwal ' + kirim.length + ' kelas ajar tersimpan. Guru langsung melihatnya di Portal Guru.'); muatUlang();
  } }, '💾 Simpan jadwal' + (ubah.length ? ' (' + ubah.length + ')' : ''));
  const alat = h('div', { class: 'kur-alat' },
    kurang.length ? tombolJadwalSemua() : null,
    h('button', { class: 'btn btn-garis', onclick: () => jalankan('lengkapi'), title: 'Isi JP yang belum terjadwal. Jadwal yang sudah ada tetap; hanya digeser seperlunya bila tanpa itu JP tidak muat (jam 🔒 tidak pernah digeser)' }, '⚡ Lengkapi otomatis'),
    h('button', { class: 'btn btn-garis', onclick: () => { if (confirm('Susun ulang semua jadwal ' + d.namaProgram(c.prog) + '? Jam yang dikunci 🔒 tetap di tempatnya; yang lain diatur ulang. Belum tersimpan sampai Anda klik Simpan.')) jalankan('ulang'); } }, '↻ Susun ulang semua'),
    btnSimpan,
    ubah.length ? h('button', { class: 'btn btn-garis', onclick: () => { ST.draf = null; ST.gagal = {}; d.bersih(); gambar(); } }, 'Batalkan perubahan') : null,
    h('button', { class: 'btn btn-garis', onclick: () => window.DM.cetak('', h('div', { class: 'kur kur-cetak' }, [...document.querySelectorAll('.kur .kur-grid')].map(x => x.cloneNode(true))), { kaki: d.namaProgram(c.prog) + ', ' + kunciPeriode() + '.' }) }, '🖨️ Cetak'),
    window.Lembar ? h('button', { class: 'btn btn-garis', onclick: () => unduhJadwalExcel(c, 'kelas'), title: 'Gabungan SMA & SMP, jadwal induk, dan satu lembar per kelas' }, '⬇ Excel per kelas') : null,
    window.Lembar ? h('button', { class: 'btn btn-garis', onclick: () => unduhJadwalExcel(c, 'guru'), title: 'Rekap beban + satu lembar per guru' }, '⬇ Excel per guru') : null);

  // Pilihan tampilan
  const pilihan = [['kelas', 'Per kelas'], ['guru', 'Per guru'], ['induk', 'Jadwal induk']];
  if (jjAda.length > 1) pilihan.push(['gabungan', 'Gabungan SMA & SMP']);
  if (ST.tampil === 'gabungan' && jjAda.length < 2) ST.tampil = 'induk';
  const tampil = h('div', { class: 'kur-seg', role: 'group', 'aria-label': 'Tampilan' }, pilihan.map(([k, t]) =>
    h('button', { type: 'button', class: ST.tampil === k ? 'aktif' : null, 'aria-pressed': String(ST.tampil === k), onclick: () => { ST.tampil = k; ST.fokus = ''; gambar(); } }, t)));
  const guruAda = [...new Set(c.ajar.map(a => a.guru_id))].map(id => ({ id, nama: namaGuru(id) })).sort(urutNama);
  const fokus = ST.tampil === 'induk' || ST.tampil === 'gabungan' ? null : h('select', { onchange: (e) => { ST.fokus = e.target.value; gambar(); } }, h('option', { value: '' }, ST.tampil === 'kelas' ? 'Semua kelas' : 'Semua guru'),
    (ST.tampil === 'kelas' ? c.kelas : guruAda).map(x => h('option', { value: x.id, selected: x.id === ST.fokus }, x.nama)));

  // Ringkasan & kekurangan
  const ringkas = h('div', { class: 'kur-ringkas' },
    h('div', null, h('b', null, terjadwal + '/' + totalJp), h('small', null, 'JP terjadwal')),
    h('div', null, h('b', null, String(kurang.length)), h('small', null, 'pembagian belum lengkap')),
    h('div', null, h('b', null, String(c.ajar.reduce((n, a) => n + (ST.draf[a.id] || []).filter(e => e.kunci).length, 0))), h('small', null, 'jam dikunci 🔒')),
    h('div', { class: ubah.length ? 'belum' : null }, h('b', null, String(ubah.length)), h('small', null, 'perubahan belum disimpan')));
  const dg = diagnosaJadwal(c);
  const tanpaBagian = ST.data.guru.filter(g => !c.ajar.some(a => a.guru_id === g.id) && !c.lain.some(a => a.guru_id === g.id));
  const daftarKurang = kurang.length ? h('div', { class: 'pesan peringatan kur-kurang' },
    h('b', null, kurang.length + ' pembagian belum mendapat jam lengkap (' + kurang.reduce((n, x) => n + x.sisa, 0) + ' JP).'),
    dg.umum.length ? [h('p', { style: 'margin:6px 0 2px' }, h('b', null, '🔎 Penyebab yang membuat jadwal tidak mungkin lengkap:')), h('ul', null, dg.umum.map(t => h('li', null, t)))]
      : h('p', { style: 'margin:6px 0 2px' }, 'Beban guru dan kelas masih muat. Klik "⚡ Lengkapi otomatis" (atau "↻ Susun ulang semua" untuk hasil terbaik), lalu "💾 Simpan jadwal".'),
    h('details', { open: kurang.length <= 8 ? true : null }, h('summary', null, 'Lihat daftar pembagian yang kurang'),
      h('ul', null, kurang.map(({ a, sisa }) => h('li', null, a.mapel + ' · ' + namaKelas(a.kelas_id) + ' (' + namaGuru(a.guru_id) + '): kurang ' + sisa + ' JP. ',
        h('small', null, (dg.perAjar[a.id] || []).join(' ') || (ST.gagal[a.id] && ST.gagal[a.id].alasan) || 'Klik "⚡ Lengkapi otomatis", atau klik sel kosong di jadwal kelasnya untuk mengatur manual.'))))))
    : null;
  const infoTanpa = tanpaBagian.length ? h('div', { class: 'pesan info', style: 'margin-bottom:10px' }, h('b', null, tanpaBagian.length + ' akun belum punya pembagian mengajar'),
    ' (jadi belum punya jadwal): ', tanpaBagian.map(g => g.nama).join(', ').replace(/\.?$/, '. '), h('a', { href: D().alamat('pembagian') }, 'Bagikan mata pelajaran'), ' (bisa lewat unggah Excel).') : null;
  const belumBeda = jjAda.length > 1 && !(c.atur.jj.SMP.sendiri && c.atur.jj.SMA.sendiri) ? h('div', { class: 'pesan peringatan', style: 'margin-bottom:10px' },
    'Jam pelajaran SMP dan SMA ' + d.namaProgram(c.prog) + ' belum dibedakan (masih memakai satu susunan jam). ', h('a', { href: D().alamat('jam') }, 'Atur jam SMP & SMA'), ' lalu simpan; jadwal yang ada ikut pindah ke jam baru.') : null;

  // Grid satu jenjang (t = jam jenjang itu)
  function petakan(item, t) { // item: {a, e, i}
    const m1 = menit(item.e.mulai), m2 = menit(item.e.selesai);
    const jh = tHari(t, Number(item.e.hari)).jam;
    const ps = []; for (let p = 0; p < jh.length; p++) if (m1 < menit(jh[p].selesai) && menit(jh[p].mulai) < m2) ps.push(p);
    return ps;
  }
  function grid(judul, item, mode, kunci, j) {
    const t = c.atur.jj[j], jam = t.jam, NP = jam.length;
    const sel = {}; // `${hari}:${p}` → {item, awal, span}
    item.forEach(it => { const ps = petakan(it, t); ps.forEach((p, ix) => { const k = it.e.hari + ':' + p; if (!sel[k]) sel[k] = { it, awal: ix === 0, span: ps.length, ganda: false }; else sel[k].ganda = true; }); });
    const tbody = h('tbody');
    for (let p = 0; p < NP; p++) {
      const tr = h('tr', null, h('th', { class: 'kur-jam' }, h('b', null, 'Jam ' + (p + 1)), h('small', null, jam[p].mulai + '–' + jam[p].selesai)));
      c.atur.hari.forEach(x => {
        const s = sel[x + ':' + p];
        if (s && !s.awal) return;
        if (s) {
          const { a, e } = s.it, luar = s.it.luar;
          const td = h('td', { rowspan: s.span > 1 ? s.span : null, class: 'kur-isi' + (e.kunci ? ' terkunci' : '') + (luar ? ' luar' : ''), style: 'background:' + (luar ? '#eef1ef' : warnaMapel(a.mapel)),
            tabindex: luar ? null : '0', title: luar ? 'Mengajar di ' + luar + ' ' + e.mulai + '–' + e.selesai : 'Klik untuk mengunci, memindahkan, atau menghapus',
            onclick: luar ? null : () => dialogEntri(a, s.it.i), onkeydown: luar ? null : (ev) => { if (ev.key === 'Enter') dialogEntri(a, s.it.i); } },
            h('b', null, a.mapel), h('small', null, mode === 'kelas' ? singkat(namaGuru(a.guru_id)) : namaKelas(a.kelas_id) + (luar && luar !== 'program lain' ? ' · ' + e.mulai + '–' + e.selesai : '')), e.kunci ? h('span', { class: 'kur-gembok', 'aria-label': 'dikunci' }, '🔒') : null);
          tr.append(td);
        } else if (p >= maksJamT(t, x)) tr.append(h('td', { class: 'kur-mati' }));
        else tr.append(h('td', { class: 'kur-kosong-sel', tabindex: '0', title: 'Atur manual', onclick: () => dialogTambah(mode, kunci, x, p, j), onkeydown: (ev) => { if (ev.key === 'Enter') dialogTambah(mode, kunci, x, p, j); } }, '+'));
      });
      tbody.append(tr);
      if (p < NP - 1 && menit(jam[p + 1].mulai) - menit(jam[p].selesai) > 0)
        tbody.append(h('tr', { class: 'kur-jeda' }, h('th', null, ''), h('td', { colspan: c.atur.hari.length }, namaJedaT(t, jam[p].selesai, jam[p + 1].mulai) + ' ' + jam[p].selesai + '–' + jam[p + 1].mulai)));
    }
    return h('div', { class: 'kur-panel kur-grid' }, h('h2', null, judul),
      h('div', { class: 'tabel-wrap' }, h('table', null, h('thead', null, h('tr', null, h('th', null, ''), c.atur.hari.map(x => h('th', null, HARI[x],
        geserT(t, x) ? h('small', { style: 'display:block;font-weight:400', title: 'Jam hari ini bergeser ' + geserT(t, x) + ' menit dari jam di kiri' }, 'mulai ' + tHari(t, x).jam[0].mulai) : null)))), tbody)));
  }
  const kotak = [];
  if (ST.tampil === 'kelas') {
    (ST.fokus ? c.kelas.filter(k => k.id === ST.fokus) : c.kelas).forEach(k => {
      const item = []; c.ajar.filter(a => a.kelas_id === k.id).forEach(a => jdw(a).forEach((e, i) => item.push({ a, e, i })));
      const wali = k.wali ? ' · Wali kelas: ' + namaGuru(k.wali) : '';
      kotak.push(grid('Kelas ' + k.nama + ' (' + jenjangKelas(k) + ')' + wali, item, 'kelas', k.id, jenjangKelas(k)));
    });
  } else if (ST.tampil === 'guru') {
    (ST.fokus ? guruAda.filter(g => g.id === ST.fokus) : guruAda).forEach(g => {
      const di = c.ajar.filter(a => a.guru_id === g.id);
      const jjG = JENJANG.filter(j => di.some(a => jenjangId(a.kelas_id) === j));
      const hg = hariGuru(g.id, c.atur);
      // Guru yang mengajar SMP & SMA mendapat dua tabel (jam tiap jenjang berbeda); jam di jenjang lain tampil abu-abu.
      jjG.forEach(j => {
        const item = [];
        di.forEach(a => { const jA = jenjangId(a.kelas_id); jdw(a).forEach((e, i) => item.push(jA === j ? { a, e, i } : { a, e, i, luar: jA })); });
        c.lain.filter(a => a.guru_id === g.id).forEach(a => (a.jadwal || []).forEach((e, i) => item.push({ a, e, i, luar: 'program lain' })));
        kotak.push(grid(g.nama + (jjG.length > 1 || jjAda.length > 1 ? ' · ' + j : '') + (hg.length < c.atur.hari.length ? ' · hanya ' + hg.map(x => HARI[x]).join(', ') : ''), item, 'guru', g.id, j));
      });
    });
  } else if (ST.tampil === 'gabungan') kotak.push(gabungan());
  else jjAda.forEach(j => kotak.push(induk(j)));

  function induk(j) {
    const t = c.atur.jj[j], jam = t.jam, kls = c.kelas.filter(k => jenjangKelas(k) === j);
    const thead = h('thead', null, h('tr', null, h('th', null, 'Hari'), h('th', null, 'Jam'), kls.map(k => h('th', null, k.nama))));
    const tbody = h('tbody');
    c.atur.hari.forEach(x => {
      for (let p = 0; p < maksJamT(t, x); p++) {
        const tr = h('tr', { class: p === 0 ? 'kur-hari-baru' : null });
        if (p === 0) tr.append(h('th', { rowspan: maksJamT(t, x), class: 'kur-hari' }, HARI[x]));
        tr.append(h('td', { class: 'kur-jam-kecil' }, (p + 1) + '. ' + tHari(t, x).jam[p].mulai));
        kls.forEach(k => {
          const isi = cariIsi(c, jdw, k.id, x, t, p);
          const buka = isi ? () => dialogEntri(isi.a, isi.i) : () => dialogTambah('kelas', k.id, x, p, j);
          tr.append(h('td', { class: isi ? 'kur-induk-isi' + (isi.e.kunci ? ' terkunci' : '') : 'kur-induk-kosong', style: isi ? 'background:' + warnaMapel(isi.a.mapel) : null, tabindex: '0',
            title: isi ? isi.a.mapel + ' · ' + namaGuru(isi.a.guru_id) + ' — klik untuk kunci/pindah/hapus' : 'Klik untuk mengisi manual: ' + k.nama + ', ' + HARI[x] + ' JP ' + (p + 1),
            onclick: buka, onkeydown: (ev) => { if (ev.key === 'Enter') buka(); } },
            isi ? [h('b', null, isi.a.mapel), h('small', null, singkat(namaGuru(isi.a.guru_id))), isi.e.kunci ? h('span', { class: 'kur-gembok' }, '🔒') : null] : '+'));
        });
        tbody.append(tr);
      }
    });
    return h('div', { class: 'kur-panel kur-grid' }, h('h2', null, 'Jadwal induk ' + j + ' ' + d.namaProgram(c.prog) + ' · ' + ST.periode.ta + ' ' + ST.periode.sem),
      h('div', { class: 'tabel-wrap' }, h('table', { class: 'kur-induk' }, thead, tbody)));
  }

  // Gabungan: SMA di kiri, SMP di kanan; warna & nomor menurut guru (legenda di bawah)
  function gabungan() {
    const jj = ['SMA', 'SMP'], kls = {}; jj.forEach(j => { kls[j] = c.kelas.filter(k => jenjangKelas(k) === j); });
    const lg = legendaGuru(c), lebar = (j) => 2 + kls[j].length;
    const thead = h('thead', null,
      h('tr', null, h('th', { rowspan: 2 }, 'Hari'), jj.map(j => h('th', { colspan: lebar(j), class: 'kur-gab-jenjang' }, j))),
      h('tr', null, jj.flatMap(j => [h('th', null, 'Jam'), h('th', null, 'Waktu'), ...kls[j].map(k => h('th', null, k.nama))])));
    const tbody = h('tbody');
    c.atur.hari.forEach(x => {
      const rows = barisGabungan(c, x, jj);
      rows.forEach((row, ri) => {
        const tr = h('tr', { class: (ri === 0 ? 'kur-hari-baru' : '') + (row.jeda ? ' kur-gab-jeda' : '') || null });
        if (ri === 0) tr.append(h('th', { rowspan: rows.length, class: 'kur-hari kur-hari-tegak' }, HARI[x]));
        jj.forEach(j => {
          const t = c.atur.jj[j], s = row[j];
          if (!s) { tr.append(h('td', { colspan: lebar(j), class: 'kur-gab-kosong' })); return; }
          if (s.jeda) { tr.append(h('td', { class: 'kur-gab-ist' }), h('td', { class: 'kur-gab-ist kur-jam-kecil' }, s.jeda.mulai + '–' + s.jeda.selesai), h('td', { class: 'kur-gab-ist', colspan: kls[j].length || 1 }, s.jeda.nama.toUpperCase())); return; }
          const P = tHari(t, x).jam[s.p];
          tr.append(h('td', { class: 'kur-jam-kecil' }, String(s.p + 1)), h('td', { class: 'kur-jam-kecil kur-gab-waktu' }, P.mulai + '–' + P.selesai));
          kls[j].forEach(k => {
            const isi = cariIsi(c, jdw, k.id, x, t, s.p), g = isi && lg.peta[isi.a.guru_id];
            const buka = isi ? () => dialogEntri(isi.a, isi.i) : () => dialogTambah('kelas', k.id, x, s.p, j);
            tr.append(h('td', { class: isi ? 'kur-gab-isi' + (isi.e.kunci ? ' terkunci' : '') : 'kur-induk-kosong', style: g ? 'background:' + g.warna : null, tabindex: '0',
              title: isi ? isi.a.mapel + ' · ' + namaGuru(isi.a.guru_id) + ' · ' + k.nama + ' ' + HARI[x] + ' JP ' + (s.p + 1) : 'Klik untuk mengisi manual: ' + k.nama + ', ' + HARI[x] + ' JP ' + (s.p + 1),
              onclick: buka, onkeydown: (ev) => { if (ev.key === 'Enter') buka(); } },
              isi ? h('b', null, g.no + '. ' + singkatMapel(isi.a)) : '+'));
          });
        });
        tbody.append(tr);
      });
    });
    const legenda = h('div', { class: 'kur-legenda' }, h('h3', null, 'Nama guru'),
      h('ol', null, lg.ids.map(id => h('li', null, h('span', { class: 'kur-legenda-no', style: 'background:' + lg.peta[id].warna }, String(lg.peta[id].no)),
        h('span', null, h('b', null, namaGuru(id)), h('small', null, [...new Set(c.ajar.filter(a => a.guru_id === id).map(a => singkatMapel(a) + ' = ' + a.mapel))].join(' · ')))))));
    return h('div', { class: 'kur-panel kur-grid kur-gabungan' }, h('h2', null, 'Jadwal pelajaran ' + d.namaProgram(c.prog) + ' · ' + ST.periode.ta + ' ' + ST.periode.sem),
      h('p', { class: 'ket', style: 'margin:-4px 0 8px' }, 'SMA di kiri, SMP di kanan; masing-masing dengan jam sendiri. Isi sel = nomor guru (lihat daftar nama guru) + singkatan mapel. Klik sel untuk mengatur manual.'),
      h('div', { class: 'tabel-wrap' }, h('table', { class: 'kur-induk kur-tabel-gab' }, thead, tbody)), legenda);
  }

  // --- Dialog atur manual (jam mengikuti jenjang kelasnya)
  function cekLetak(a, x, s, L, kecuali) {
    const t = tA(a), jam = tHari(t, x).jam;
    if (!c.atur.hari.includes(x)) return { pesan: HARI[x] + ' bukan hari sekolah.' };
    if (s + L > maksJamT(t, x)) return { pesan: 'Melewati jam terakhir ' + jenjangId(a.kelas_id) + ' hari ' + HARI[x] + ' (jam ke-' + maksJamT(t, x) + ').' };
    const e = { hari: x, mulai: jam[s].mulai, selesai: jam[s + L - 1].selesai };
    const b = window.Penjadwal.cariBentrok(semuaDraf(), a, e, kecuali);
    if (b.length) { const z = b[0]; return { pesan: 'Bentrok: ' + (z.jenis === 'guru' ? namaGuru(a.guru_id) + ' sudah mengajar ' + z.ajar.a.mapel + ' di ' + namaKelas(z.ajar.kelas_id) : 'kelas ' + namaKelas(a.kelas_id) + ' sudah ada ' + z.ajar.a.mapel) + ' pada ' + teksEntri(z.entri) + '.' }; }
    const hg = hariGuru(a.guru_id, c.atur);
    return { e, peringatan: !hg.includes(x) ? namaGuru(a.guru_id) + ' tercatat hanya bisa mengajar hari ' + hg.map(y => HARI[y]).join(', ') + '.' : null };
  }
  function pasangManual(a, x, s, L, kecuali) {
    const r = cekLetak(a, x, s, L, kecuali);
    if (r.pesan) { toast(r.pesan, true); return false; }
    if (r.peringatan && !confirm(r.peringatan + ' Tetap pasang di hari ' + HARI[x] + '?')) return false;
    const daftar = ST.draf[a.id] = (ST.draf[a.id] || []).slice();
    const entri = Object.assign({ ruang: '' }, kecuali != null ? daftar[kecuali] : {}, r.e, { jp: L, kunci: true });
    if (kecuali != null) daftar.splice(kecuali, 1, entri); else daftar.push(entri);
    daftar.sort((p1, p2) => p1.hari - p2.hari || menit(p1.mulai) - menit(p2.mulai));
    delete ST.gagal[a.id];
    tandaiDraf(); gambar();
    return true;
  }
  function opsiJam(t, x, pilih) { return Array.from({ length: maksJamT(t, x) }, (_, p) => h('option', { value: p, selected: p === pilih }, 'Jam ' + (p + 1) + ' (' + tHari(t, x).jam[p].mulai + ')')); }
  function dialogEntri(a, i) {
    const e = (ST.draf[a.id] || [])[i]; if (!e) return;
    const t = tA(a), jam = tHari(t, Number(e.hari)).jam;
    const L = jpE(e, jam);
    const awalP = Math.max(0, jam.findIndex(p => p.mulai === e.mulai));
    const pHari = h('select', { onchange: () => { pJam.replaceChildren(...opsiJam(t, Number(pHari.value), 0)); } }, c.atur.hari.map(x => h('option', { value: x, selected: x === Number(e.hari) }, HARI[x])));
    const pJam = h('select', null, ...opsiJam(t, Number(e.hari), awalP));
    const tutup = dialog(a.mapel + ' · ' + namaKelas(a.kelas_id), [
      h('p', null, h('b', null, namaGuru(a.guru_id))),
      h('p', null, teksEntri(e) + ' · ' + L + ' JP' + (e.kunci ? ' · 🔒 dikunci (tidak berubah saat susun ulang)' : '')),
      h('fieldset', { class: 'grup', style: 'margin-top:12px' }, h('legend', null, 'Pindahkan ke'), h('div', { class: 'form-tambah' }, h('div', null, h('label', null, 'Hari'), pHari), h('div', null, h('label', null, 'Mulai'), pJam),
        h('div', null, h('button', { class: 'btn btn-kecil', type: 'button', onclick: () => { if (pasangManual(a, Number(pHari.value), Number(pJam.value), L, i)) { tutup(); toast('Dipindah & dikunci. Jangan lupa Simpan jadwal.'); } } }, 'Pindahkan'))))],
      [h('button', { class: 'btn btn-garis', onclick: () => { const dft = ST.draf[a.id] = ST.draf[a.id].slice(); dft[i] = Object.assign({}, e, { kunci: !e.kunci }); if (!dft[i].kunci) delete dft[i].kunci; tutup(); tandaiDraf(); gambar(); } }, e.kunci ? '🔓 Buka kunci' : '🔒 Kunci di sini'),
        h('button', { class: 'btn btn-merah', onclick: () => { const dft = ST.draf[a.id] = ST.draf[a.id].slice(); dft.splice(i, 1); tutup(); tandaiDraf(); gambar(); toast('Dihapus dari jadwal. JP-nya bisa diisi lagi lewat Lengkapi otomatis.'); } }, 'Hapus dari jadwal'),
        h('button', { class: 'btn btn-garis', onclick: () => tutup() }, 'Tutup')]);
  }
  function dialogTambah(mode, kunci, x, p, j) {
    const t = c.atur.jj[j], jam = tHari(t, x).jam;
    const calon = c.ajar.filter(a => (mode === 'kelas' ? a.kelas_id === kunci : a.guru_id === kunci) && jenjangId(a.kelas_id) === j)
      .map(a => ({ a, sisa: (Number(a.jp) || 0) - jpAjar(a, ST.draf[a.id]) })).sort((u, v) => v.sisa - u.sisa || u.a.mapel.localeCompare(v.a.mapel, 'id'));
    if (!calon.length) return toast(mode === 'kelas' ? 'Kelas ' + namaKelas(kunci) + ' belum punya pembagian mengajar. Bagikan dulu mapel & gurunya di tab Pembagian Mengajar, lalu isi jamnya di sini.' : 'Guru ini belum punya pembagian ' + j + ' di program ini. Tambahkan dulu di tab Pembagian Mengajar.', true);
    const pA = h('select', null, calon.map(({ a, sisa }) => h('option', { value: a.id }, a.mapel + ' · ' + (mode === 'kelas' ? namaGuru(a.guru_id) : namaKelas(a.kelas_id)) + (sisa > 0 ? ' — sisa ' + sisa + ' JP' : ' — sudah lengkap'))));
    const pL = h('select', null, [1, 2, 3, 4].filter(n => p + n <= maksJamT(t, x)).map(n => h('option', { value: n }, n + ' JP')));
    const setL = () => { const a = c.ajar.find(z => z.id === pA.value); const sisa = calon.find(z => z.a.id === pA.value).sisa; const mau = Math.max(1, Math.min(Number(a.blok) || 2, sisa > 0 ? sisa : Number(a.blok) || 2)); pL.value = String(Math.min(mau, pL.options.length)); };
    pA.addEventListener('change', setL); setL();
    const tutup = dialog('Atur manual · ' + HARI[x] + ' jam ' + (p + 1) + ' ' + j + ' (' + jam[p].mulai + ')', [
      h('div', null, h('label', null, 'Pelajaran'), pA), h('div', { style: 'margin-top:10px' }, h('label', null, 'Lama'), pL),
      h('p', { class: 'ket', style: 'margin-top:10px' }, 'Jam yang diatur manual otomatis dikunci 🔒, jadi tidak berubah saat jadwal disusun ulang. Bentrok guru/kelas ditolak (juga antara jam SMP dan SMA).')],
      [h('button', { class: 'btn', onclick: () => {
        const a = c.ajar.find(z => z.id === pA.value), sisa = calon.find(z => z.a.id === pA.value).sisa;
        if (sisa < Number(pL.value) && !confirm(a.mapel + ' sudah ' + (sisa <= 0 ? 'lengkap ' + a.jp + ' JP' : 'hanya kurang ' + sisa + ' JP') + ' per pekan. Tetap tambahkan sehingga melebihi JP-nya?')) return;
        if (pasangManual(a, x, p, Number(pL.value), null)) { tutup(); toast('Dipasang & dikunci. Jangan lupa Simpan jadwal.'); } } }, 'Pasang di sini'),
        h('button', { class: 'btn btn-garis', onclick: () => tutup() }, 'Batal')]);
  }

  return [h('div', { class: 'kur-panel kur-panel-alat' }, alat, h('div', { class: 'kur-baris', style: 'margin-top:12px' }, tampil, fokus), ringkas,
      h('p', { class: 'ket kur-cara' }, h('b', null, 'Atur manual: '), 'klik sel "+" yang kosong untuk memasang pelajaran, atau klik pelajaran untuk mengunci 🔒, memindah, atau menghapusnya (bisa di semua tampilan). Setelah selesai, klik "💾 Simpan jadwal". Abu-abu = guru mengajar di jenjang/program lain.')),
    belumBeda, infoTanpa, daftarKurang, ...kotak];
}

/* ---------- Daftar santri per kelas (tempel dari Excel) ---------- */
function uraiSantri(teks) {
  return String(teks || '').split(/\r?\n/).map(b => b.trim()).filter(Boolean).map(b => {
    const c = b.split(/\t|;|,(?=\s*\S)/).map(x => x.trim()).filter(x => x !== '');
    if (c.some(x => /^(nama( lengkap)?|nama santri|nama siswa|nis|nisn|no\.?|jk|l\/p)$/i.test(x)) && !c.some(x => /^\d{3,}$/.test(x))) return null;
    let nis = '', nama = '', jk = '';
    c.forEach(x => { if (/^\d[\d.\-/]*$/.test(x) && !nis) nis = x; else if (/^(L|P|Laki-laki|Perempuan)$/i.test(x) && !jk) jk = x[0].toUpperCase(); else if (!nama) nama = x; });
    return { nis, nama, jk };
  }).filter(x => x && x.nama);
}
const amanFile = (x) => String(x || '').replace(/[^\w\- ]+/g, '').trim().replace(/\s+/g, '-') || 'kelas';
const TERIMA_FILE = '.xlsx,.csv,.txt,.xls,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,text/csv';
// Pilih file Excel/CSV lalu baca daftar santrinya
function unggahSantri(cb) {
  const i = h('input', { type: 'file', accept: TERIMA_FILE, style: 'display:none', onchange: async () => {
    const f = i.files && i.files[0]; i.remove(); if (!f) return;
    try { cb(window.Lembar.santri.urai(await window.Lembar.baca(f)), f.name); }
    catch (e) { toast((e && e.message) || 'File tidak bisa dibaca.', true); }
  } });
  document.body.append(i); i.click();
}
async function dialogSantri(k) {
  const d = D();
  const daftarEl = h('div', { class: 'kur-santri-daftar' }, 'Memuat…');
  const ta = h('textarea', { rows: 7, placeholder: 'Salin dari Excel lalu tempel di sini, satu santri per baris:\n2526001\tAhmad Fauzan\tL\n2526002\tMuhammad Hafiz\tL\n…atau cukup nama saja per baris' });
  const pratinjau = h('p', { class: 'ket', style: 'margin-top:6px' });
  let ada = [], dariFile = null;
  async function muatSantri() {
    const { data, error } = await d.sb.from('ag_siswa').select('id,nama,nis,jk').eq('kelas_id', k.id).eq('dihapus', false).order('nama');
    if (error) { daftarEl.replaceChildren(h('div', { class: 'pesan galat' }, galat(error))); return; }
    ada = data || [];
    ST.data.santri[k.id] = ada.length;
    daftarEl.replaceChildren(ada.length ? h('ol', null, ada.map(x => h('li', null, h('span', null, x.nama, x.nis || x.jk ? h('small', null, ' ' + [x.nis, x.jk].filter(Boolean).join(' · ')) : null),
      h('button', { class: 'ikon-btn', type: 'button', 'aria-label': 'Hapus ' + x.nama, title: 'Hapus dari kelas', onclick: async () => {
        if (!confirm('Hapus ' + x.nama + ' dari kelas ' + k.nama + '?')) return;
        const { error: e } = await d.sb.from('ag_siswa').update({ dihapus: true }).eq('id', x.id);
        if (e) return toast('Gagal: ' + galat(e), true);
        muatSantri();
      } }, '×')))) : h('p', { class: 'ket' }, 'Belum ada santri di kelas ini.'));
    judul.textContent = 'Santri kelas ' + k.nama + ' (' + ada.length + ')';
  }
  ta.addEventListener('input', () => { dariFile = null; const x = uraiSantri(ta.value); pratinjau.textContent = x.length ? x.length + ' santri terbaca. Contoh: ' + x.slice(0, 3).map(y => y.nama).join(', ') + (x.length > 3 ? ', …' : '') : ''; });
  const btn = h('button', { class: 'btn', type: 'button', onclick: async () => {
    const x = dariFile || uraiSantri(ta.value);
    if (!x.length) return toast('Tempel daftar nama santri atau unggah file dulu.', true);
    const sudah = new Set(ada.map(y => y.nama.toLowerCase()));
    const baru = x.filter(y => { const n = y.nama.toLowerCase(); if (sudah.has(n)) return false; sudah.add(n); return true; }).map(y => ({ kelas_id: k.id, nama: y.nama, nis: y.nis || null, jk: y.jk || null }));
    if (!baru.length) return toast('Semua nama itu sudah ada di kelas ini.', true);
    d.sibuk(btn, true, 'Menyimpan…');
    const { error } = await d.sb.from('ag_siswa').insert(baru);
    d.sibuk(btn, false, 'Tambahkan ke kelas');
    if (error) return toast('Gagal: ' + galat(error), true);
    toast(baru.length + ' santri ditambahkan ke ' + k.nama + (x.length > baru.length ? ' (' + (x.length - baru.length) + ' nama sudah ada)' : '') + '.');
    ta.value = ''; pratinjau.textContent = ''; dariFile = null; muatSantri();
  } }, 'Tambahkan ke kelas');
  const templatBtn = h('button', { class: 'btn btn-garis', type: 'button', title: 'File Excel berisi kolom NIS, Nama Lengkap, L/P (dan santri yang sudah ada)', onclick: () => {
    window.Lembar.unduh('templat-santri-' + amanFile(k.nama) + '.xlsx', window.Lembar.santri.templat({ isi: ada }));
  } }, '⬇ Unduh templat Excel');
  const unggahBtn = h('button', { class: 'btn btn-garis', type: 'button', onclick: () => unggahSantri((r, nama) => {
    let b = r.baris;
    if (r.adaKolomKelas) { const cocok = b.filter(y => !y.kelas || window.Lembar.santri.samaKelas(y.kelas, k.nama)); if (cocok.length) b = cocok; }
    if (!b.length) return toast('Tidak ada nama santri yang terbaca di ' + nama + '. Pastikan ada kolom "Nama Lengkap".', true);
    ta.value = b.map(y => [y.nis, y.nama, y.jk].join('\t')).join('\n');
    ta.dispatchEvent(new Event('input'));
    dariFile = b;
    const lain = r.baris.length - b.length;
    pratinjau.textContent = b.length + ' santri terbaca dari ' + nama + (lain ? ' (' + lain + ' baris untuk kelas lain dilewati)' : '') + '. Periksa daftarnya lalu klik "Tambahkan ke kelas".';
  }) }, '⬆ Unggah file Excel/CSV');
  const salinBtn = h('button', { class: 'btn btn-garis', type: 'button', onclick: () => {
    const t = [['No', 'NIS', 'Nama', 'L/P'], ...ada.map((y, i) => [i + 1, y.nis || '', y.nama, y.jk || ''])].map(r => r.join('\t')).join('\n');
    navigator.clipboard.writeText(t).then(() => toast('Daftar santri disalin. Tempel di Excel.'), () => toast('Gagal menyalin.', true));
  } }, 'Salin ke Excel');
  const tutup = dialog('Santri kelas ' + k.nama, [
    h('div', { class: 'kur-baris', style: 'gap:8px;margin-bottom:10px' }, templatBtn, unggahBtn),
    h('p', { class: 'ket', style: 'margin-bottom:8px' }, 'Cara cepat: unduh templat, isi di Excel, simpan, lalu unggah. Atau salin kolom NIS, Nama, L/P dari Excel dan tempel di bawah (boleh hanya Nama).'),
    ta, pratinjau, h('div', { style: 'margin:8px 0 14px' }, btn),
    daftarEl],
    [salinBtn, h('button', { class: 'btn btn-garis', onclick: () => { tutup(); gambar(); } }, 'Selesai')]);
  const judul = document.querySelector('.kur-dialog h3');
  muatSantri();
}

// Unggah satu file berisi santri banyak kelas (kolom Kelas)
async function dialogUnggahSemua(c, r, namaFile) {
  const d = D();
  if (!r.baris.length) return toast('Tidak ada nama santri yang terbaca di ' + namaFile + '. Pastikan ada kolom "Nama Lengkap".', true);
  if (!r.adaKolomKelas && c.kelas.length !== 1) return toast('File ini tidak punya kolom "Kelas". Pakai "Unduh templat semua kelas", atau unggah lewat tombol 👥 pada kelasnya.', true);
  const S = window.Lembar.santri;
  const per = new Map(c.kelas.map(k => [k.id, []])), asing = new Map(); let tanpa = 0;
  r.baris.forEach(y => {
    const k = r.adaKolomKelas ? c.kelas.find(x => S.samaKelas(x.nama, y.kelas)) : c.kelas[0];
    if (k) per.get(k.id).push(y);
    else if (!y.kelas) tanpa++;
    else asing.set(y.kelas, (asing.get(y.kelas) || 0) + 1);
  });
  const ids = [...per.keys()].filter(id => per.get(id).length);
  let sudah = [];
  if (ids.length) {
    const { data, error } = await d.sb.from('ag_siswa').select('kelas_id,nama').in('kelas_id', ids).eq('dihapus', false);
    if (error) return toast('Gagal memuat santri: ' + galat(error), true);
    sudah = data || [];
  }
  const baru = [], ringkas = [];
  ids.forEach(id => {
    const ada = new Set(sudah.filter(x => x.kelas_id === id).map(x => x.nama.toLowerCase()));
    const b = per.get(id).filter(y => { const n = y.nama.toLowerCase(); if (ada.has(n)) return false; ada.add(n); return true; });
    b.forEach(y => baru.push({ kelas_id: id, nama: y.nama, nis: y.nis || null, jk: y.jk || null }));
    ringkas.push([c.kelas.find(k => k.id === id).nama, per.get(id).length, b.length, per.get(id).length - b.length]);
  });
  const simpan = h('button', { class: 'btn', type: 'button', disabled: !baru.length, onclick: async () => {
    d.sibuk(simpan, true, 'Menyimpan…');
    for (let i = 0; i < baru.length; i += 500) {
      const { error } = await d.sb.from('ag_siswa').insert(baru.slice(i, i + 500));
      if (error) { d.sibuk(simpan, false, 'Simpan ' + baru.length + ' santri'); return toast('Gagal: ' + galat(error) + (i ? ' (' + i + ' santri pertama sudah tersimpan)' : ''), true); }
    }
    baru.forEach(y => { ST.data.santri[y.kelas_id] = (ST.data.santri[y.kelas_id] || 0) + 1; });
    tutup(); toast(baru.length + ' santri disimpan ke ' + ringkas.filter(x => x[2]).length + ' kelas.'); gambar();
  } }, baru.length ? 'Simpan ' + baru.length + ' santri' : 'Tidak ada santri baru');
  const tutup = dialog('Unggah santri: ' + namaFile, [
    ringkas.length ? h('div', { class: 'tabel-wrap' }, h('table', null, h('thead', null, h('tr', null, ['Kelas', 'Di file', 'Baru', 'Sudah ada'].map(t => h('th', null, t)))),
      h('tbody', null, ringkas.map(x => h('tr', null, h('td', null, h('b', null, x[0])), h('td', null, x[1]), h('td', null, x[2]), h('td', null, x[3])))))) : null,
    asing.size ? h('div', { class: 'pesan peringatan', style: 'margin-top:10px' }, h('b', null, 'Tidak disimpan, kelasnya tidak ada di ' + d.namaProgram(c.prog) + ': '),
      [...asing].map(([n, j]) => '"' + n + '" (' + j + ' santri)').join(', '), '. Tambahkan kelasnya dulu atau perbaiki nama kelas di file.') : null,
    tanpa ? h('div', { class: 'pesan peringatan', style: 'margin-top:10px' }, tanpa + ' baris tidak diisi kelasnya dan dilewati.') : null,
    h('p', { class: 'ket', style: 'margin-top:10px' }, 'Nama yang sudah ada di kelasnya tidak digandakan.')],
    [h('button', { class: 'btn btn-garis', type: 'button', onclick: () => tutup() }, 'Batal'), simpan]);
}

/* ---------- Tab: Kelas & wali ---------- */
function tabKelas(c) {
  const d = D();
  const kNama = h('input', { type: 'text', placeholder: 'Contoh: VII A Putra' });
  const kJenjang = h('select', null, h('option', { value: 'SMP' }, 'SMP'), h('option', { value: 'SMA' }, 'SMA'));
  const kBanyak = h('textarea', { rows: 3, placeholder: 'Atau tempel banyak kelas, satu per baris:\nVII A Putra\nVII B Putri' });
  const kBtn = h('button', { class: 'btn btn-garis', type: 'button', onclick: async () => {
    const nama = [kNama.value.trim(), ...kBanyak.value.split(/\r?\n/).map(x => x.trim())].filter(Boolean);
    if (!nama.length) return toast('Isi nama kelas.', true);
    const ada = new Set(c.kelas.map(k => k.nama.toLowerCase()));
    const baru = [...new Set(nama)].filter(n => !ada.has(n.toLowerCase())).map(n => ({ nama: n, jenjang: /^(X|XI|XII|10|11|12)\b/i.test(n) ? 'SMA' : kJenjang.value, tahun_ajaran: ST.periode.ta, program: c.prog }));
    if (!baru.length) return toast('Kelas itu sudah ada.', true);
    d.sibuk(kBtn, true, 'Menyimpan…');
    const { error } = await d.sb.from('ag_kelas').insert(baru);
    d.sibuk(kBtn, false, '+ Tambah kelas');
    if (error) return toast('Gagal: ' + galat(error), true);
    toast(baru.length + ' kelas ditambahkan ke ' + d.namaProgram(c.prog) + '.'); muatUlang();
  } }, '+ Tambah kelas');
  const simpanUrut = async (daftar, pesan, el) => {
    const lama = ST.data.atur[c.prog] || ATUR_AWAL();
    const data = Object.assign({}, lama, { urut_kelas: daftar.map(k => k.id) });
    if (el) el.disabled = true;
    const { error } = await d.sb.from('ag_pengaturan').upsert({ program: c.prog, data });
    if (el) el.disabled = false;
    if (error) return toast('Gagal menyimpan urutan: ' + galat(error), true);
    ST.data.atur[c.prog] = data; toast(pesan); gambar();
  };
  const geser = (i, arah) => { const b = c.kelas.slice(), j = i + arah; if (j < 0 || j >= b.length) return; [b[i], b[j]] = [b[j], b[i]]; simpanUrut(b, 'Urutan kelas disimpan.'); };
  const baris = c.kelas.map((k, i) => {
    const w = h('select', { onchange: async () => {
      const { error } = await d.sb.from('ag_kelas').update({ wali: w.value || null }).eq('id', k.id);
      if (error) return toast('Gagal: ' + galat(error), true);
      k.wali = w.value || null; toast('Wali kelas ' + k.nama + ' disimpan.');
    } }, h('option', { value: '' }, '— belum ada —'), ...ST.data.guru.map(g => h('option', { value: g.id, selected: g.id === k.wali }, g.nama)));
    const jp = c.ajar.filter(a => a.kelas_id === k.id).reduce((n, a) => n + (Number(a.jp) || 0), 0);
    return h('tr', null, h('td', { style: 'white-space:nowrap' },
        h('button', { class: 'ikon-btn', type: 'button', title: 'Naikkan', 'aria-label': 'Naikkan ' + k.nama, disabled: i === 0, onclick: () => geser(i, -1) }, '↑'),
        h('button', { class: 'ikon-btn', type: 'button', title: 'Turunkan', 'aria-label': 'Turunkan ' + k.nama, disabled: i === c.kelas.length - 1, onclick: () => geser(i, 1) }, '↓')),
      h('td', null, h('b', null, k.nama)), h('td', null, k.jenjang),
      h('td', null, h('button', { class: 'btn btn-garis btn-kecil', onclick: () => dialogSantri(k) }, '👥 ' + (ST.data.santri[k.id] || 0) + ' santri · Isi/ubah')), h('td', null, jp + ' JP'), h('td', null, w),
      h('td', null, h('button', { class: 'btn btn-merah btn-kecil', onclick: async () => {
        if (!confirm('Hapus kelas ' + k.nama + '?' + (d.daring() ? ' Kelas hilang juga dari Portal Guru.' : ''))) return;
        const { error } = await d.sb.from('ag_kelas').update({ dihapus: true }).eq('id', k.id);
        if (error) return toast('Gagal: ' + galat(error), true);
        toast('Kelas dihapus.'); muatUlang();
      } }, 'Hapus')));
  });
  const tanpa = ST.data.kelas.filter(k => !k.program);
  const bisaSemua = d.adalahAdmin() || !d.programSaya();
  return [
    tanpa.length && bisaSemua ? h('div', { class: 'kur-panel', style: 'border-color:#f3c77b' }, h('h2', null, 'Kelas yang belum punya program'),
      h('p', { class: 'ket', style: 'margin-bottom:10px' }, 'Kelas lama dibuat sebelum ada pembagian program. Tentukan programnya agar bisa diatur Bidang Kurikulum program itu.'),
      h('div', { class: 'tabel-wrap' }, h('table', null, h('tbody', null, tanpa.map(k => {
        const s = h('select', { onchange: async () => {
          if (!s.value) return;
          const { error } = await d.sb.from('ag_kelas').update({ program: s.value }).eq('id', k.id);
          if (error) return toast('Gagal: ' + galat(error), true);
          toast(k.nama + ' masuk ' + d.namaProgram(s.value) + '.'); muatUlang();
        } }, h('option', { value: '' }, '— pilih program —'), d.PROGRAM_PPDB.map(([kk, t]) => h('option', { value: kk }, t)));
        return h('tr', null, h('td', null, h('b', null, k.nama)), h('td', null, k.jenjang), h('td', null, s));
      }))))) : null,
    h('div', { class: 'kur-panel' }, h('h2', null, 'Tambah kelas ' + d.namaProgram(c.prog)),
      h('div', { class: 'form-tambah' }, h('div', null, h('label', null, 'Nama kelas'), kNama), h('div', null, h('label', null, 'Jenjang'), kJenjang), h('div', null, kBtn)),
      h('div', { style: 'margin-top:10px' }, kBanyak)),
    h('div', { class: 'kur-panel' }, h('h2', null, 'Kelas & wali kelas ' + d.namaProgram(c.prog)),
      c.kelas.length ? h('div', { class: 'kur-baris', style: 'gap:8px;margin-bottom:12px' },
        h('button', { class: 'btn btn-garis', type: 'button', onclick: () => window.Lembar.unduh('templat-santri-' + amanFile(d.namaProgram(c.prog)) + '.xlsx', window.Lembar.santri.templat({ daftarKelas: c.kelas.map(k => k.nama) })) }, '⬇ Unduh templat santri semua kelas'),
        h('button', { class: 'btn', type: 'button', onclick: () => unggahSantri((r, n) => dialogUnggahSemua(c, r, n)) }, '⬆ Unggah daftar santri (Excel/CSV)'),
        c.kelas.length > 1 ? h('button', { class: 'btn btn-garis', type: 'button', title: 'Urutkan menurut tingkat: VII, VIII, IX, X, XI, XII', onclick: (e) => simpanUrut(c.kelas.slice().sort(urutKelasBawaan), 'Kelas diurutkan menurut tingkat.', e.target) }, '↕ Urutkan otomatis (VII → XII)') : null) : null,
      c.kelas.length ? h('div', { class: 'tabel-wrap' }, h('table', null, h('thead', null, h('tr', null, ['Urutan', 'Kelas', 'Jenjang', 'Santri', 'Beban', 'Wali kelas', ''].map(t => h('th', null, t)))), h('tbody', null, baris)))
        : h('p', { class: 'ket' }, 'Belum ada kelas.'),
      c.kelas.length > 1 ? h('p', { class: 'ket', style: 'margin-top:10px' }, 'Urutan kelas (tombol ↑ ↓) dipakai di semua daftar kelas: Jadwal, Jadwal Induk, unduhan Excel, Pembagian, Guru Wali, dan Portal Guru.') : null,
      h('p', { class: 'ket', style: 'margin-top:10px' }, 'Paling cepat: unduh templat semua kelas, isi santri (pilih kelasnya di kolom Kelas), simpan, lalu unggah sekaligus. Bisa juga per kelas lewat tombol "👥 santri" (unggah file atau tempel dari Excel). Wali kelas juga bisa mengisinya di Portal Guru → Kelas & Santri.'))];
}

/* ---------- Tab: Jam pelajaran ---------- */
// Pindahkan entri jadwal ke jam baru menurut urutan JP (JP 3–4 tetap JP 3–4), memakai jam hari entri itu.
function sesuaikanJadwal(ajar, tLama, tBaru) {
  const kirim = []; let lepas = 0;
  const iris = (a1, a2, b1, b2) => a1 < b2 && b1 < a2;
  ajar.forEach(a => {
    let ubah = false;
    const baru = (a.jadwal || []).map(e => {
      const jamLama = tHari(tLama, Number(e.hari)).jam, jamBaru = tHari(tBaru, Number(e.hari)).jam;
      const m1 = menit(e.mulai), m2 = menit(e.selesai);
      const idx = jamLama.map((p, i) => iris(m1, m2, menit(p.mulai), menit(p.selesai)) ? i : -1).filter(i => i >= 0);
      if (!idx.length) return e;
      const i1 = idx[0], i2 = idx[idx.length - 1];
      if (i2 >= jamBaru.length) { lepas++; return e; }
      const x = Object.assign({}, e, { mulai: jamBaru[i1].mulai, selesai: jamBaru[i2].selesai });
      if (x.mulai !== e.mulai || x.selesai !== e.selesai) ubah = true;
      return x;
    });
    if (ubah) kirim.push({ id: a.id, jadwal: baru });
  });
  return { kirim, lepas };
}
// Usulan susunan waktu satu jenjang: mulai, lama 1 JP, jumlah JP, istirahat {setelah JP ke: menit}
function buatSlot(mulai, L, N, jeda, nama) {
  const f2 = (x) => String(x).padStart(2, '0'), keTeks = (m) => f2(Math.floor(m / 60) % 24) + ':' + f2(m % 60);
  const baru = []; let m = menit(mulai);
  for (let i = 1; i <= N; i++) {
    baru.push({ jenis: 'jp', mulai: keTeks(m), selesai: keTeks(m + L) }); m += L;
    if (jeda[i] && i < N) { baru.push({ jenis: 'istirahat', mulai: keTeks(m), selesai: keTeks(m + jeda[i]), nama: (nama && nama[i]) || (jeda[i] >= 45 ? 'Istirahat siang' : 'Istirahat') }); m += jeda[i]; }
  }
  return baru;
}
// Bentrok guru antar-entri (dipakai setelah jam SMP/SMA berubah): kembalikan entri yang harus dilepas
function cariBentrokGuru(ajar, jadwalBaru) {
  const lepas = new Map(); // id → Set(index)
  const per = {};
  ajar.forEach(a => (jadwalBaru[a.id] || []).forEach((e, i) => { (per[a.guru_id + '|' + e.hari] = per[a.guru_id + '|' + e.hari] || []).push({ a, e, i }); }));
  Object.values(per).forEach(daftar => {
    daftar.sort((x, y) => (y.e.kunci ? 1 : 0) - (x.e.kunci ? 1 : 0) || menit(x.e.mulai) - menit(y.e.mulai));
    const tetap = [];
    daftar.forEach(x => {
      if (tetap.some(y => menit(x.e.mulai) < menit(y.e.selesai) && menit(y.e.mulai) < menit(x.e.selesai))) { if (!lepas.has(x.a.id)) lepas.set(x.a.id, new Set()); lepas.get(x.a.id).add(x.i); }
      else tetap.push(x);
    });
  });
  return lepas;
}
function tabJam(c) {
  const d = D();
  const f2 = (x) => String(x).padStart(2, '0');
  const keTeks = (m) => f2(Math.floor(m / 60) % 24) + ':' + f2(m % 60);
  const jjAda = JENJANG.filter(j => c.kelas.some(k => jenjangKelas(k) === j));
  const hariK = { hari: c.atur.hari.slice() };
  // Susunan waktu tiap jenjang: JP dan istirahat ditulis sendiri-sendiri (jam & menit)
  const dariSimpan = (t) => {
    const slot = t.jam.map(p => ({ jenis: 'jp', mulai: p.mulai, selesai: p.selesai }));
    if (t.istirahat) t.istirahat.forEach(b => slot.push({ jenis: 'istirahat', mulai: b.mulai, selesai: b.selesai, nama: b.nama || 'Istirahat' }));
    else for (let i = 1; i < t.jam.length; i++) if (menit(t.jam[i].mulai) > menit(t.jam[i - 1].selesai)) slot.push({ jenis: 'istirahat', mulai: t.jam[i - 1].selesai, selesai: t.jam[i].mulai, nama: 'Istirahat' });
    const jp0 = t.jam[0];
    return { slot, jml: Object.assign({}, t.jml), lama: Number(t.lama_jp) > 0 ? Number(t.lama_jp) : jp0 ? menit(jp0.selesai) - menit(jp0.mulai) : 40, kunci: !!t.kunci_jp, mulai_hari: Object.assign({}, t.mulai_hari || {}) };
  };
  const usulan = (j) => {
    const b = JAM_BAKU[j], t = c.atur.jj[j], mulai = (t.jam[0] && t.jam[0].mulai) || '07:30';
    return { slot: buatSlot(mulai, b.lama, b.jp, b.jeda), jml: Object.assign({}, t.jml), lama: b.lama, kunci: true, usulan: true, mulai_hari: Object.assign({}, t.mulai_hari || {}) };
  };
  // Jenjang yang belum punya jam sendiri langsung diberi usulan (SMP 40 menit × 8 JP, SMA 45 menit × 7 JP); belum tersimpan sampai Simpan.
  const kerjaJ = {}; JENJANG.forEach(j => { kerjaJ[j] = c.atur.jj[j].sendiri ? dariSimpan(c.atur.jj[j]) : usulan(j); });
  if (!ST.jamJenjang || !JENJANG.includes(ST.jamJenjang)) ST.jamJenjang = jjAda[0] || 'SMP';
  let J = ST.jamJenjang, kerja = kerjaJ[J];
  const urut = () => kerja.slot.sort((a, b) => menit(a.mulai) - menit(b.mulai) || (a.jenis === 'jp' ? -1 : 1));
  const jpSaja = (k) => (k || kerja).slot.filter(s => s.jenis === 'jp');
  const wadah = h('div'), wadahJml = h('div', { class: 'kur-jml' }), wadahMulai = h('div'), info = h('div', { 'aria-live': 'polite' }), atas = h('div'), saklar = h('div');
  const iLama = h('input', { type: 'number', min: 10, max: 120, step: 5, style: 'max-width:110px', 'aria-label': 'Lama 1 JP (menit)',
    onchange: () => { const v = Math.round(Number(iLama.value)); if (!(v >= 10 && v <= 120)) { iLama.value = kerja.lama; return toast('Lama 1 JP harus 10 sampai 120 menit.', true); } kerja.lama = v; lamaJp.value = v; if (kerja.kunci) { rapikan(); toast('Semua JP ' + J + ' jadi ' + v + ' menit; jam setelahnya ikut bergeser. Klik Simpan untuk menerapkan.'); } gambar(); } });
  const cKunci = h('input', { type: 'checkbox', onchange: () => { kerja.kunci = cKunci.checked; if (kerja.kunci) rapikan(); gambar(); } });
  // Samakan semua JP dengan lama 1 JP; istirahat dan jeda tetap, jam sesudahnya bergeser.
  function rapikan() {
    urut();
    let akhirLama = null, akhirBaru = null;
    kerja.slot.forEach(x => {
      const m1 = menit(x.mulai), m2 = menit(x.selesai);
      const mulai = akhirLama === null ? m1 : akhirBaru + Math.max(0, m1 - akhirLama);
      const dur = x.jenis === 'jp' ? kerja.lama : Math.max(1, m2 - m1);
      akhirLama = m2; akhirBaru = mulai + dur;
      x.mulai = keTeks(mulai); x.selesai = keTeks(mulai + dur);
    });
  }

  // Pilihan jam & menit (00–23 dan 00–59)
  function pilihWaktu(nilai, ubah, label) {
    const m = menit(nilai);
    const j = h('select', { 'aria-label': label + ' (jam)', class: 'kur-jam-pilih' }, Array.from({ length: 24 }, (_, i) => h('option', { value: i, selected: Math.floor(m / 60) === i }, f2(i))));
    const n = h('select', { 'aria-label': label + ' (menit)', class: 'kur-jam-pilih' }, Array.from({ length: 60 }, (_, i) => h('option', { value: i, selected: m % 60 === i }, f2(i))));
    const ganti = () => ubah(f2(j.value) + ':' + f2(n.value));
    j.addEventListener('change', ganti); n.addEventListener('change', ganti);
    return h('span', { class: 'kur-waktu' }, j, h('b', null, ':'), n);
  }
  function periksa(k) {
    const pesan = [], sl = (k || kerja).slot;
    sl.forEach(s => { if (!(menit(s.mulai) < menit(s.selesai))) pesan.push((s.jenis === 'jp' ? 'Ada JP' : 'Ada istirahat') + ' (' + s.mulai + '–' + s.selesai + ') yang selesainya tidak setelah mulai.'); });
    for (let i = 1; i < sl.length; i++) {
      const a = sl[i - 1], b = sl[i];
      if (menit(b.mulai) < menit(a.selesai)) pesan.push(a.mulai + '–' + a.selesai + ' beririsan dengan ' + b.mulai + '–' + b.selesai + '.');
    }
    return pesan;
  }
  // Posisi istirahat: "setelah JP ke-n" (memindahkan istirahat menggeser jam sesudahnya bila dikunci)
  function pindahIstirahat(s, n) {
    urut();
    const jp = jpSaja(); if (!jp[n - 1]) return;
    const dur = Math.max(1, menit(s.selesai) - menit(s.mulai));
    kerja.slot.splice(kerja.slot.indexOf(s), 1);
    // Tutup celah bekas istirahat: JP sesudahnya maju, lalu sisipkan istirahat setelah JP ke-n
    const tanpa = kerja.slot.slice().sort((a, b) => menit(a.mulai) - menit(b.mulai));
    let m = tanpa.length ? menit(tanpa[0].mulai) : 7 * 60 + 30; const baru = []; let ke = 0;
    tanpa.forEach(x => {
      const lama = Math.max(1, menit(x.selesai) - menit(x.mulai));
      x.mulai = keTeks(m); x.selesai = keTeks(m + lama); m += lama; baru.push(x);
      if (x.jenis === 'jp') { ke++; if (ke === n) { baru.push(Object.assign(s, { mulai: keTeks(m), selesai: keTeks(m + dur) })); m += dur; } }
    });
    kerja.slot = baru; gambar();
    toast(s.nama + ' dipindah ke setelah JP ' + n + '; jam sesudahnya ikut bergeser. Klik Simpan untuk menerapkan.');
  }
  function gambarSaklar() {
    saklar.replaceChildren(h('div', { class: 'kur-seg', role: 'group', 'aria-label': 'Jenjang' }, JENJANG.map(j => h('button', { type: 'button', class: j === J ? 'aktif' : null, 'aria-pressed': String(j === J),
      onclick: () => { if (j === J) return; J = ST.jamJenjang = j; kerja = kerjaJ[j]; gambar(); } },
      'Jam ' + j + ' · ' + jpSaja(kerjaJ[j]).length + ' JP × ' + kerjaJ[j].lama + "'"))));
  }
  function gambarAtas() {
    const t = c.atur.jj[J];
    atas.replaceChildren(...[
      kerja.usulan ? h('div', { class: 'pesan info', style: 'margin:10px 0' }, h('b', null, 'Usulan, belum disimpan: '),
        J + ' ' + JAM_BAKU[J].lama + ' menit per JP, ' + JAM_BAKU[J].jp + ' JP per hari, istirahat 15 menit setelah JP 3 dan istirahat siang setelah JP ' + (J === 'SMA' ? 5 : 6) + '. Ubah seperlunya (tambah/kurangi JP, lama, posisi istirahat), lalu klik Simpan. ',
        t.jam.length ? h('button', { class: 'btn btn-garis btn-kecil', type: 'button', onclick: () => { kerja = kerjaJ[J] = dariSimpan(t); gambar(); toast('Memakai susunan jam bersama yang lama untuk ' + J + '.'); } }, 'Pakai jam lama') : null) : null,
      !jjAda.includes(J) ? h('p', { class: 'ket', style: 'margin:8px 0' }, d.namaProgram(c.prog) + ' belum punya kelas ' + J + '. Jam ini dipakai bila nanti ada kelas ' + J + '.') : null].filter(Boolean));
  }
  function gambar() {
    urut();
    iLama.value = kerja.lama; cKunci.checked = kerja.kunci; lamaJp.value = kerja.lama;
    gambarSaklar(); gambarAtas();
    let ke = 0;
    const nJp = jpSaja().length;
    const baris = kerja.slot.map((s, i) => {
      const jp = s.jenis === 'jp'; if (jp) ke++;
      const lama = menit(s.selesai) - menit(s.mulai);
      const sebelum = kerja.slot[i - 1];
      const celah = sebelum && menit(s.mulai) > menit(sebelum.selesai) ? h('tr', { class: 'kur-celah' }, h('td', { colspan: 6 }, 'Jeda ' + sebelum.selesai + '–' + s.mulai + ' (tidak dipakai)')) : null;
      const posisi = !jp && nJp > 1 ? h('select', { class: 'kur-ist-posisi', 'aria-label': 'Posisi istirahat', title: 'Pindahkan istirahat ini ke setelah JP ke-…', onchange: (e) => pindahIstirahat(s, Number(e.target.value)) },
        Array.from({ length: nJp - 1 }, (_, k) => h('option', { value: k + 1, selected: k + 1 === ke }, 'setelah JP ' + (k + 1)))) : null;
      return [celah, h('tr', { class: jp ? null : 'kur-baris-ist' },
        h('td', null, jp ? h('b', null, 'JP ' + ke) : h('span', { class: 'kur-label-ist' }, '☕')),
        h('td', null, jp ? 'Jam pelajaran' : h('div', { class: 'kur-ist-nama' }, h('input', { type: 'text', value: s.nama || 'Istirahat', 'aria-label': 'Nama istirahat', placeholder: 'Istirahat / Sholat Dzuhur / Agenda Keasramaan', oninput: (e) => { s.nama = e.target.value; } }), posisi)),
        h('td', null, pilihWaktu(s.mulai, (v) => { const dur = menit(s.selesai) - menit(s.mulai); s.mulai = v; if (jp && kerja.kunci) s.selesai = keTeks(menit(v) + kerja.lama); else if (dur > 0 && menit(s.selesai) <= menit(v)) s.selesai = keTeks(menit(v) + dur); gambar(); }, 'Mulai')),
        h('td', null, jp && kerja.kunci ? h('span', { class: 'kur-waktu', title: 'Dikunci: selesai = mulai + ' + kerja.lama + ' menit' }, '🔒 ' + s.selesai) : pilihWaktu(s.selesai, (v) => { s.selesai = v; gambar(); }, 'Selesai')),
        h('td', { class: lama > 0 ? null : 'kur-salah' }, lama + ' menit'),
        h('td', null, h('button', { class: 'btn btn-merah btn-kecil', type: 'button', 'aria-label': 'Hapus', onclick: () => { kerja.slot.splice(kerja.slot.indexOf(s), 1); gambar(); } }, '×')))];
    }).flat();
    wadah.replaceChildren(h('div', { class: 'tabel-wrap' }, h('table', { class: 'kur-tabel-jam' },
      h('thead', null, h('tr', null, ['', 'Jenis', 'Mulai (jam : menit)', 'Selesai (jam : menit)', 'Lama', ''].map(t => h('th', null, t)))),
      h('tbody', null, baris.length ? baris : h('tr', null, h('td', { colspan: 6, class: 'kur-kosong' }, 'Belum ada jam. Klik "+ JP" atau pakai "Buat cepat" di bawah.'))))));
    const p = periksa();
    info.replaceChildren(...(p.length ? [h('div', { class: 'pesan galat', style: 'margin-top:10px' }, p.join(' '))] : []));
    judulJml.textContent = 'Jumlah JP per hari · ' + J;
    judulMulai.textContent = 'Jam mulai per hari · ' + J;
    gambarJml(); gambarMulai();
  }
  function tambah(jenis) {
    urut();
    const akhir = kerja.slot[kerja.slot.length - 1];
    const jpAkhir = jpSaja().slice(-1)[0];
    const dur = jenis === 'jp' ? (kerja.kunci ? kerja.lama : jpAkhir ? menit(jpAkhir.selesai) - menit(jpAkhir.mulai) : kerja.lama) : 15;
    const m = akhir ? menit(akhir.selesai) : 7 * 60 + 30;
    kerja.slot.push(jenis === 'jp' ? { jenis, mulai: keTeks(m), selesai: keTeks(m + dur) } : { jenis, mulai: keTeks(m), selesai: keTeks(m + dur), nama: 'Istirahat' });
    gambar();
  }
  // Kurangi 1 JP: hapus JP terakhir (beserta istirahat yang jadi menggantung di akhir)
  function kurangi() {
    urut();
    const jp = jpSaja(); if (jp.length <= 1) return toast('Minimal 1 JP.', true);
    kerja.slot.splice(kerja.slot.indexOf(jp[jp.length - 1]), 1);
    while (kerja.slot.length && kerja.slot[kerja.slot.length - 1].jenis !== 'jp') kerja.slot.pop();
    gambar();
  }
  function gambarJml() {
    const n = jpSaja().length;
    wadahJml.replaceChildren(...hariK.hari.map(x => h('div', null, h('label', null, HARI[x]), h('select', { onchange: (e) => { const v = Number(e.target.value); if (v >= n) delete kerja.jml[x]; else kerja.jml[x] = v; } },
      Array.from({ length: Math.max(1, n) }, (_, i) => i + 1).map(k => h('option', { value: k, selected: k === Math.min(n, Number(kerja.jml[x]) > 0 ? Number(kerja.jml[x]) : n) }, k + ' JP'))))));
  }
  // Jam mulai JP 1 per hari. Hari tanpa isian ikut susunan di atas; hari yang diubah (misalnya Sabtu 09:00) bergeser seluruhnya.
  const awalK = (k) => { const jp = jpSaja(k)[0]; return jp ? jp.mulai : null; };
  const mulaiHari = (k, x) => { const m = (k.mulai_hari || {})[x]; return m && !isNaN(menit(m)) ? m : awalK(k); };
  function aturMulai(k, x, v) { k.mulai_hari = k.mulai_hari || {}; if (!v || v === awalK(k)) delete k.mulai_hari[x]; else k.mulai_hari[x] = v; }
  function gambarMulai() {
    const awal = awalK(kerja), jp = jpSaja(), n = jp.length;
    if (!awal) { wadahMulai.replaceChildren(h('p', { class: 'ket' }, 'Tambahkan JP dulu.')); return; }
    const akhirHari = (x) => { const g = menit(mulaiHari(kerja, x)) - menit(awal); const k = Math.min(n, Number(kerja.jml[x]) > 0 ? Number(kerja.jml[x]) : n); return teksMenit(menit(jp[k - 1].selesai) + g); };
    const pilihH = new Set();
    let mulaiPakai = awal;
    const kartu = hariK.hari.map(x => {
      const beda = mulaiHari(kerja, x) !== awal;
      return h('div', { class: 'kur-mulai-hari' + (beda ? ' beda' : '') },
        h('label', null, HARI[x]),
        pilihWaktu(mulaiHari(kerja, x), (v) => { aturMulai(kerja, x, v); gambarMulai(); }, 'Mulai JP 1 hari ' + HARI[x]),
        h('small', null, beda ? 'Beda sendiri · selesai ' + akhirHari(x) + ' ' : 'Sama dengan susunan di atas · selesai ' + akhirHari(x)),
        beda ? h('button', { class: 'btn btn-garis btn-kecil', type: 'button', title: 'Kembalikan ke jam susunan di atas', onclick: () => { aturMulai(kerja, x, null); gambarMulai(); } }, '↺ Samakan') : null);
    });
    const cek = hariK.hari.map(x => h('label', { class: 'kur-cek' }, h('input', { type: 'checkbox', onchange: (e) => { if (e.target.checked) pilihH.add(x); else pilihH.delete(x); } }), HARI[x]));
    const lain = JENJANG.find(j => j !== J);
    wadahMulai.replaceChildren(h('div', { class: 'kur-jml kur-mulai-grid' }, kartu),
      h('div', { class: 'kur-baris', style: 'gap:10px;flex-wrap:wrap;align-items:center;margin-top:12px' },
        h('b', null, 'Samakan beberapa hari:'), h('span', null, 'mulai'), pilihWaktu(awal, (v) => { mulaiPakai = v; }, 'Jam mulai untuk hari terpilih'), h('span', null, 'untuk'), ...cek,
        h('button', { class: 'btn btn-garis btn-kecil', type: 'button', onclick: () => {
          if (!pilihH.size) return toast('Centang dulu hari yang ingin disamakan.', true);
          pilihH.forEach(x => aturMulai(kerja, x, mulaiPakai)); gambarMulai();
          toast([...pilihH].sort().map(x => HARI[x]).join(', ') + ' ' + J + ' mulai ' + mulaiPakai + '. Klik Simpan untuk menerapkan.');
        } }, 'Terapkan')),
      h('div', { class: 'kur-alat', style: 'margin-top:10px' },
        h('button', { class: 'btn btn-garis btn-kecil', type: 'button', onclick: () => { kerja.mulai_hari = {}; gambarMulai(); toast('Semua hari ' + J + ' kembali mulai ' + awal + '.'); } }, '↺ Samakan semua hari'),
        h('button', { class: 'btn btn-garis btn-kecil', type: 'button', onclick: () => {
          const k = kerjaJ[lain]; k.mulai_hari = {};
          hariK.hari.forEach(x => { if (mulaiHari(kerja, x) !== awal) aturMulai(k, x, mulaiHari(kerja, x)); });
          toast('Jam mulai hari yang berbeda disalin ke ' + lain + '. Klik Simpan untuk menerapkan.');
        } }, 'Salin jam mulai per hari ke ' + lain)));
  }
  const judulMulai = h('h2');
  const cbHari = [1, 2, 3, 4, 5, 6, 7].map(x => h('label', { class: 'kur-cek' }, h('input', { type: 'checkbox', checked: hariK.hari.includes(x), onchange: (e) => {
    hariK.hari = e.target.checked ? [...new Set([...hariK.hari, x])].sort() : hariK.hari.filter(y => y !== x); gambarJml(); gambarMulai();
  } }), HARI[x]));
  const judulJml = h('h2');

  // Buat cepat: jam mulai, lama 1 JP, jumlah JP, istirahat setelah JP ke-…
  let mulaiCepat = '07:30';
  const lamaJp = h('input', { type: 'number', min: 10, max: 120, oninput: () => { if (kerja.kunci) lamaJp.value = kerja.lama; } });
  const jmlJp = h('input', { type: 'number', min: 1, max: 16, value: 8 });
  const istCepat = h('input', { type: 'text', value: '3:15, 6:60', placeholder: '3:15, 6:60' });
  const buatCepat = h('button', { class: 'btn btn-garis btn-kecil', type: 'button', onclick: () => {
    const L = Number(lamaJp.value) || 40, N = Math.max(1, Math.min(16, Number(jmlJp.value) || 8));
    const jeda = {}; String(istCepat.value).split(/[,;]/).forEach(t => { const m = /^\s*(\d+)\s*[:=]\s*(\d+)\s*$/.exec(t); if (m) jeda[Number(m[1])] = Number(m[2]); });
    if (kerja.slot.length && !confirm('Ganti susunan waktu ' + J + ' yang ada dengan hasil "Buat cepat"?')) return;
    if (L !== kerja.lama && !kerja.kunci) kerja.lama = L;
    kerja.slot = buatSlot(mulaiCepat, L, N, jeda); gambar(); toast('Susunan waktu ' + J + ' dibuat. Ubah jam/menit tiap baris bila perlu, lalu simpan.');
  } }, 'Buat cepat');

  const simpan = h('button', { class: 'btn', type: 'button', onclick: async () => {
    if (!hariK.hari.length) return toast('Pilih minimal satu hari sekolah.', true);
    const hasilJ = {};
    for (const j of JENJANG) {
      const k = kerjaJ[j];
      k.slot.sort((a, b) => menit(a.mulai) - menit(b.mulai) || (a.jenis === 'jp' ? -1 : 1));
      if (!jpSaja(k).length) { J = ST.jamJenjang = j; kerja = k; gambar(); return toast('Tambahkan minimal satu JP untuk ' + j + '.', true); }
      if (k.kunci) { const simpanK = kerja; kerja = k; rapikan(); kerja = simpanK; }
      const p = periksa(k); if (p.length) { J = ST.jamJenjang = j; kerja = k; gambar(); return toast(j + ': ' + p[0], true); }
      const jam = jpSaja(k).map(s => ({ mulai: s.mulai, selesai: s.selesai }));
      const istirahat = k.slot.filter(s => s.jenis === 'istirahat').map(s => ({ mulai: s.mulai, selesai: s.selesai, nama: String(s.nama || 'Istirahat').trim() || 'Istirahat' }));
      const jml = {}; Object.entries(k.jml).forEach(([x, v]) => { if (Number(v) > 0 && Number(v) < jam.length) jml[x] = Number(v); });
      const mulai_hari = {}; hariK.hari.forEach(x => { const m = (k.mulai_hari || {})[x]; if (m && !isNaN(menit(m)) && m !== jam[0].mulai) mulai_hari[x] = m; });
      const lewat = Object.keys(mulai_hari).find(x => menit(jam[Math.min(jam.length, Number(jml[x]) || jam.length) - 1].selesai) + menit(mulai_hari[x]) - menit(jam[0].mulai) >= 24 * 60);
      if (lewat) { J = ST.jamJenjang = j; kerja = k; gambar(); return toast(j + ': jam ' + HARI[lewat] + ' melewati tengah malam. Majukan jam mulainya.', true); }
      hasilJ[j] = { jam, istirahat, jml, lama_jp: k.lama, kunci_jp: k.kunci, mulai_hari };
    }
    gambar();
    // Jam bersama (data.jam dst.) ikut jam SMP agar aplikasi lama tetap bisa membaca.
    const data = Object.assign({}, ST.data.atur[c.prog] || {}, hasilJ.SMP, { hari: hariK.hari, jam_jenjang: hasilJ });
    // Jadwal yang sudah ada ikut jam baru jenjangnya: tiap entri tetap di JP ke-sekian yang sama.
    const jadwalBaru = {}; let lepas = 0;
    JENJANG.forEach(j => {
      const aj = c.ajar.filter(a => jenjangId(a.kelas_id) === j);
      const g = sesuaikanJadwal(aj, c.atur.jj[j], hasilJ[j]); lepas += g.lepas;
      aj.forEach(a => { jadwalBaru[a.id] = a.jadwal || []; }); g.kirim.forEach(x => { jadwalBaru[x.id] = x.jadwal; });
    });
    // Jam SMP & SMA kini berbeda: guru yang mengajar keduanya bisa jadi bentrok. Jam yang bentrok dilepas lalu dijadwalkan ulang otomatis.
    const bentrok = cariBentrokGuru(c.ajar, jadwalBaru); let nBentrok = 0;
    bentrok.forEach((idx, id) => { nBentrok += idx.size; jadwalBaru[id] = jadwalBaru[id].filter((_, i) => !idx.has(i)); });
    const kirim = c.ajar.filter(a => JSON.stringify(jadwalBaru[a.id]) !== JSON.stringify(a.jadwal || [])).map(a => ({ id: a.id, jadwal: jadwalBaru[a.id] }));
    d.sibuk(simpan, true, 'Menyimpan…');
    const { error } = await d.sb.from('ag_pengaturan').upsert({ program: c.prog, data });
    const r2 = !error && kirim.length ? await d.sb.rpc('ag_simpan_jadwal', { p_data: kirim }) : {};
    if (error) { d.sibuk(simpan, false, 'Simpan jam SMP & SMA'); return toast('Gagal: ' + galat(error), true); }
    if (r2.error) { d.sibuk(simpan, false, 'Simpan jam SMP & SMA'); toast('Jam pelajaran disimpan, tetapi jadwal belum ikut disesuaikan: ' + galat(r2.error) + '. Klik "Susun ulang semua" di tab Susun Jadwal.', true); return muatUlang(); }
    const pesan = 'Jam SMP & SMA ' + d.namaProgram(c.prog) + ' disimpan' + (kirim.length ? '; ' + kirim.length + ' jadwal mengajar ikut disesuaikan ke jam baru' : '') + '.';
    if (lepas || nBentrok) {
      // Isi lagi JP yang terlepas (JP hilang atau bentrok SMP/SMA) tanpa menggeser jadwal lain
      try { ST.data = await muat(); } catch (e) { d.sibuk(simpan, false, 'Simpan jam SMP & SMA'); return toast(pesan + ' Muat ulang halaman lalu klik "⚡ Jadwalkan otomatis semua".', true); }
      toast(pesan + ' Menjadwalkan ulang ' + (lepas + nBentrok) + ' jam yang terlepas…');
      const r = await jadwalkanSemua('lengkapi', c.prog);
      d.sibuk(simpan, false, 'Simpan jam SMP & SMA');
      return laporanJadwalSemua(r, 'lengkapi');
    }
    d.sibuk(simpan, false, 'Simpan jam SMP & SMA');
    toast(pesan); muatUlang();
  } }, 'Simpan jam SMP & SMA');
  gambar();
  return [!c.aturTersimpan ? h('div', { class: 'pesan info', style: 'margin-bottom:14px' }, 'Ini susunan waktu contoh. Atur jam SMP dan SMA, lalu simpan.') : null,
    h('div', { class: 'kur-panel' }, h('h2', null, 'Hari sekolah'), h('div', { class: 'kur-hari-cek' }, cbHari), h('p', { class: 'ket', style: 'margin-top:8px' }, 'Berlaku untuk SMP dan SMA.')),
    h('div', { class: 'kur-panel' }, h('div', { class: 'kur-baris', style: 'flex-wrap:wrap;gap:10px' }, h('h2', { style: 'margin:0' }, 'Susunan waktu: jam pelajaran (JP) & istirahat'), saklar),
      h('p', { class: 'ket', style: 'margin:8px 0' }, 'SMP dan SMA punya jam sendiri (lama 1 JP, jumlah JP, dan posisi istirahat). Pilih jenjang di atas, atur, lalu klik "Simpan jam SMP & SMA" (keduanya tersimpan sekaligus).'),
      atas,
      h('div', { class: 'kur-baris kur-lama-jp', style: 'gap:10px;margin-bottom:12px;flex-wrap:wrap;align-items:center' },
        h('label', { style: 'margin:0;display:flex;gap:8px;align-items:center' }, h('b', null, 'Lama 1 JP'), iLama, 'menit'),
        h('label', { class: 'kur-cek', style: 'margin:0;display:flex;gap:6px;align-items:center' }, cKunci, '🔒 Kunci: semua JP sama panjang'),
        h('button', { class: 'btn btn-garis btn-kecil', type: 'button', onclick: () => { rapikan(); gambar(); toast('Semua JP ' + J + ' disamakan ' + kerja.lama + ' menit. Klik Simpan untuk menerapkan.'); } }, 'Samakan semua JP')),
      h('p', { class: 'ket', style: 'margin-bottom:10px' }, 'Saat dikunci, jam selesai tiap JP dihitung otomatis dan mengubah lama 1 JP menggeser jam sesudahnya (istirahat tetap). Posisi istirahat bisa dipindah ("setelah JP ke-…"). Saat disimpan, jadwal mengajar yang sudah ada ikut pindah ke jam baru; jam yang jadi bentrok antara SMP dan SMA dijadwalkan ulang otomatis.'),
      wadah, info,
      h('div', { class: 'kur-alat', style: 'margin-top:10px' }, h('button', { class: 'btn btn-garis btn-kecil', type: 'button', onclick: () => tambah('jp') }, '+ Tambah JP'), h('button', { class: 'btn btn-garis btn-kecil', type: 'button', onclick: kurangi }, '− Kurangi JP'), h('button', { class: 'btn btn-garis btn-kecil', type: 'button', onclick: () => tambah('istirahat') }, '+ Istirahat')),
      h('details', { class: 'kur-cepat' }, h('summary', null, 'Buat cepat (isi otomatis lalu ubah seperlunya)'),
        h('div', { class: 'form-tambah', style: 'margin-top:10px' },
          h('div', null, h('label', null, 'Mulai JP 1'), pilihWaktu(mulaiCepat, (v) => { mulaiCepat = v; }, 'Mulai JP 1')),
          h('div', null, h('label', null, 'Lama 1 JP (menit)'), lamaJp), h('div', null, h('label', null, 'Jumlah JP'), jmlJp),
          h('div', null, h('label', null, 'Istirahat setelah JP ke : menit'), istCepat), h('div', null, buatCepat)),
        h('p', { class: 'ket', style: 'margin-top:6px' }, 'Contoh "3:15, 6:60" = istirahat 15 menit setelah JP 3 dan 60 menit (istirahat siang) setelah JP 6.'))),
    h('div', { class: 'kur-panel' }, judulJml, h('p', { class: 'ket', style: 'margin-bottom:10px' }, "Misalnya Jum'at hanya sampai JP ke-5."), wadahJml),
    h('div', { class: 'kur-panel' }, judulMulai, h('p', { class: 'ket', style: 'margin-bottom:10px' }, 'Jam mulai JP 1 tiap hari. Biasanya semua hari sama dengan susunan di atas; ubah hari tertentu bila beda sendiri, misalnya Sabtu mulai 09:00. Semua JP dan istirahat hari itu ikut bergeser, termasuk jadwal yang sudah ada dan jam absen di Portal Guru.'), wadahMulai),
    h('div', null, simpan)];
}

/* ---------- Tab: Hari mengajar guru ---------- */
/* ---------- Akun guru (dibuat & dikelola Bidang Kurikulum programnya) ---------- */
const sandiAcak = () => { const k = 'abcdefghjkmnpqrstuvwxyz23456789'; let s = 'dm'; crypto.getRandomValues(new Uint32Array(6)).forEach(x => { s += k[x % k.length]; }); return s; };
// Belum tersambung: guru diambil dari menu Kepegawaian, dan bisa ditambah dari sini
function panelGuruLokal(c) {
  const d = D(), np = d.namaProgram(c.prog), nama = h('textarea', { rows: 3, placeholder: 'Satu nama guru per baris' });
  const btn = h('button', { class: 'btn btn-emas', type: 'button', onclick: () => {
    const r = window.DM.tambahGuru(nama.value.split(/\r?\n/), np.replace(/^Program /, '')); if (r.galat) return toast(r.galat, true);
    toast(r.n + ' guru ditambahkan ke ' + np + '.' + (r.ada ? ' ' + r.ada + ' nama dilewati karena sudah ada.' : '')); muatUlang();
  } }, 'Tambah guru');
  return [h('div', { class: 'kur-panel' }, h('h2', null, 'Tambah guru ' + np), h('p', { class: 'ket', style: 'margin-bottom:10px' }, 'Guru yang ditambahkan di sini juga masuk ke menu Kepegawaian. Akun masuk Portal Guru (email dan password) bisa dibuat dan diatur di halaman ini setelah aplikasi tersambung.'), nama, h('div', { style: 'margin-top:10px' }, btn))];
}
// Buat banyak akun guru sekaligus (dari admin/admin.js)
function panelBanyakAkun(opsi) {
  const ta = h('textarea', { rows: 6, placeholder: 'Satu guru per baris: Nama; email; password (opsional)\nAhmad Fauzi, S.Pd.; ahmad.fauzi@gmail.com\nSiti Aisyah, S.Pd.; siti.aisyah@gmail.com; rahasia123', style: 'font-family:inherit' });
  const btn = h('button', { class: 'btn btn-emas', type: 'button' }, 'Buat semua akun');
  const hasil = h('div');
  const pratinjau = h('p', { class: 'ket' });
  const buatSandi = () => { const k = 'abcdefghjkmnpqrstuvwxyz23456789'; let s = 'dm'; crypto.getRandomValues(new Uint32Array(6)).forEach(x => { s += k[x % k.length]; }); return s; };
  const polaEmail = /^[^@\s;]+@[^@\s;]+\.[^@\s;]+$/;
  function urai() {
    return ta.value.split(/\r?\n/).map(b => b.trim()).filter(Boolean).map(b => {
      const c = b.split(/\t|;/).map(x => x.trim()).filter(Boolean);
      const email = (c.find(x => polaEmail.test(x)) || '').toLowerCase();
      const lain = c.filter(x => x.toLowerCase() !== email);
      return { nama: lain[0] || '', email, pw: lain[1] || '' };
    }).filter(x => !(/^nama/i.test(x.nama) && !x.email));
  }
  ta.addEventListener('input', () => { const d = urai(); pratinjau.textContent = d.length ? d.length + ' baris terbaca' + (d.some(x => !x.email) ? ' · ada baris tanpa email yang valid' : '') + '.' : ''; });
  const L = window.Lembar;
  const alatFile = L ? h('div', { style: 'display:flex;gap:8px;flex-wrap:wrap;margin:0 0 10px' },
    h('button', { class: 'btn btn-garis', type: 'button', onclick: () => L.unduh('templat-akun-guru.xlsx', L.buatXlsx([
      { nama: 'Akun Guru', batasBaris: 500, kolom: [{ judul: 'Nama Lengkap', lebar: 36 }, { judul: 'Email', lebar: 34 }, { judul: 'Password (boleh kosong)', lebar: 24, teks: true }], baris: [] },
      { nama: 'Petunjuk', kolom: [{ judul: 'Petunjuk mengisi', lebar: 110 }], baris: [
        ['1. Satu guru per baris. Nama Lengkap dan Email wajib; email dipakai untuk masuk ke Portal Guru.'],
        ['2. Password boleh dikosongkan: sistem membuatkan password acak (minimal 6 karakter bila diisi sendiri).'],
        ['3. Simpan file (tetap .xlsx), lalu unggah di Akademik → Guru & akun → "Unggah file", klik "Buat semua akun".'],
        ['4. Setelah selesai, unduh daftar akun & password untuk dibagikan ke guru.']] }])) }, '⬇ Unduh templat akun guru (Excel)'),
    h('button', { class: 'btn btn-garis', type: 'button', onclick: () => {
      const inp = h('input', { type: 'file', accept: '.xlsx,.csv,.txt,.xls', style: 'display:none', onchange: async () => {
        const f = inp.files && inp.files[0]; inp.remove(); if (!f) return;
        try {
          const t = L.tabel(await L.baca(f), { nama: /^nama( lengkap| guru)?$/, email: /^(e-?mail|surel|alamat e-?mail)$/, pw: /^(password|kata sandi|sandi)( \(boleh kosong\)| awal)?$/ }, 'nama', /akun|guru/i);
          if (!t || !t.ada.email) return toast('Kolom "Nama Lengkap" dan "Email" tidak ditemukan. Pakai templat akun guru.', true);
          const b = t.baris.filter(x => x.nama || x.email);
          if (!b.length) return toast('Belum ada guru di ' + f.name + '.', true);
          ta.value = b.map(x => [x.nama, x.email, x.pw].filter(Boolean).join('; ')).join('\n');
          ta.dispatchEvent(new Event('input'));
          pratinjau.textContent += ' Dari ' + f.name + '. Periksa, lalu klik "Buat semua akun".';
        } catch (e) { toast((e && e.message) || 'File tidak bisa dibaca.', true); }
      } });
      document.body.append(inp); inp.click();
    } }, '⬆ Unggah file Excel/CSV')) : null;
  btn.addEventListener('click', async () => {
    const d = urai();
    if (!d.length) return toast('Tempel daftar guru terlebih dahulu.', true);
    if (!confirm('Buat ' + d.length + ' akun guru untuk ' + opsi.namaProgram + '? Akun ini hanya bisa membuka Portal Guru.')) return;
    D().sibuk(btn, true, 'Membuat akun…');
    const baris = d.map(x => ({ ...x, pw: x.pw || buatSandi(), status: 'Menunggu' }));
    const tbody = h('tbody');
    const gambar = () => tbody.replaceChildren(...baris.map(x => h('tr', null, h('td', null, x.nama), h('td', null, x.email || '-'), h('td', null, h('code', null, x.pw)),
      h('td', { style: 'color:' + (/^Berhasil/.test(x.status) ? 'var(--hijau)' : /^Gagal|^Dilewati|^Berhenti/.test(x.status) ? 'var(--merah)' : 'var(--abu)') }, x.status))));
    hasil.replaceChildren(h('div', { class: 'tabel-wrap', style: 'margin-top:14px' }, h('table', null, h('thead', null, h('tr', null, h('th', null, 'Nama'), h('th', null, 'Email'), h('th', null, 'Password awal'), h('th', null, 'Status'))), tbody)));
    gambar();
    let berhenti = false;
    for (const x of baris) {
      if (berhenti) { x.status = 'Belum diproses: batas Supabase, coba lagi 5–10 menit'; continue; }
      if (!x.nama || !x.email) { x.status = 'Dilewati: nama/email kosong'; gambar(); continue; }
      if (x.pw.length < 6) { x.status = 'Dilewati: password kurang dari 6 karakter'; gambar(); continue; }
      x.status = 'Memproses…'; gambar();
      try {
        const { error } = await D().buatAkun(x, opsi.program);
        if (error) throw error;
        x.status = 'Berhasil';
      } catch (err) {
        const m = galat(err);
        if (/rate limit|too many|429/i.test(m)) { berhenti = true; x.status = 'Berhenti: batas Supabase, coba lagi 5–10 menit'; }
        else x.status = 'Gagal: ' + m;
      }
      gambar();
      await new Promise(r => setTimeout(r, 900));
    }
    const ok = baris.filter(x => x.status === 'Berhasil').length;
    D().sibuk(btn, false, 'Buat semua akun');
    toast(ok + ' dari ' + baris.length + ' akun berhasil dibuat.', ok < baris.length);
    const sisa = baris.filter(x => x.status !== 'Berhasil');
    hasil.append(h('div', { style: 'display:flex;gap:8px;flex-wrap:wrap;margin-top:10px' },
      h('button', { class: 'btn btn-garis btn-kecil', onclick: () => {
        const t = [['Nama', 'Email', 'Password awal', 'Status'], ...baris.map(x => [x.nama, x.email, x.pw, x.status])].map(r => r.join('\t')).join('\n');
        navigator.clipboard.writeText(t).then(() => toast('Daftar akun disalin. Tempel di Excel/WhatsApp.'), () => toast('Gagal menyalin.', true));
      } }, 'Salin daftar akun & password'),
      window.Lembar ? h('button', { class: 'btn btn-garis btn-kecil', onclick: () => window.Lembar.unduh('akun-guru-' + new Date().toISOString().slice(0, 10) + '.xlsx', window.Lembar.buatXlsx([{ nama: 'Akun',
        kolom: [{ judul: 'Nama', lebar: 34 }, { judul: 'Email', lebar: 34 }, { judul: 'Password awal', lebar: 18, teks: true }, { judul: 'Status', lebar: 40 }], baris: baris.map(x => [x.nama, x.email, x.pw, x.status]) }])) }, 'Unduh daftar akun (Excel)') : null,
      sisa.length ? h('button', { class: 'btn btn-garis btn-kecil', onclick: () => { ta.value = sisa.filter(x => !/sudah terdaftar/.test(x.status)).map(x => x.nama + '; ' + x.email + '; ' + x.pw).join('\n'); ta.dispatchEvent(new Event('input')); } }, 'Masukkan yang belum berhasil ke kotak') : null,
      h('button', { class: 'btn btn-kecil', onclick: () => opsi.selesai() }, 'Muat ulang daftar akun')),
      h('p', { class: 'ket', style: 'margin-top:8px' }, 'Password awal hanya tampil sekarang. Salin dan bagikan ke masing-masing guru; mereka bisa menggantinya di Portal Guru → Akun.'));
  });
  return h('div', { class: 'kur-panel' }, h('h2', null, opsi.judul),
    h('p', { class: 'ket', style: 'margin-bottom:10px' }, 'Paling cepat: unduh templat akun guru, isi Nama Lengkap dan Email (Password boleh kosong, dibuatkan otomatis), lalu unggah. Bisa juga tempel langsung dari Excel atau pisahkan kolom dengan titik koma (;).'),
    alatFile, ta, pratinjau, h('div', { style: 'display:flex;gap:10px;align-items:end;flex-wrap:wrap;margin-top:10px' }, btn), hasil);
}
function panelAkunGuru(c) {
  const d = D();
  if (!d.daring()) return panelGuruLokal(c);
  const isi = h('div', null, h('p', { class: 'ket' }, 'Memuat akun guru…'));
  const lingkup = d.programSaya() ? d.namaProgram(d.programSaya()) : 'semua program';
  function gantiSandi(a) {
    const inp = h('input', { type: 'text', value: sandiAcak(), autocomplete: 'off' });
    const hasil = h('div');
    const btn = h('button', { class: 'btn', type: 'button', onclick: async () => {
      if (inp.value.length < 6) return toast('Password minimal 6 karakter.', true);
      d.sibuk(btn, true, 'Menyimpan…');
      const { error } = await d.sb.rpc('ag_kurikulum_atur_akun', { p_id: a.id, p_password: inp.value });
      d.sibuk(btn, false, 'Simpan password');
      if (error) return toast('Gagal: ' + galat(error), true);
      const teks = 'Akun Portal Guru\nNama: ' + a.nama + '\nEmail: ' + a.email + '\nPassword: ' + inp.value;
      hasil.replaceChildren(h('div', { class: 'pesan sukses', style: 'margin-top:10px' }, 'Password ' + a.nama + ' diganti. Bagikan ke guru tersebut: ', h('code', null, inp.value), ' ',
        h('button', { class: 'btn btn-garis btn-kecil', type: 'button', onclick: () => navigator.clipboard.writeText(teks).then(() => toast('Disalin.'), () => toast('Gagal menyalin.', true)) }, 'Salin')));
    } }, 'Simpan password');
    dialog('Ganti password ' + a.nama, [h('label', null, 'Password baru (minimal 6 karakter)'), inp, hasil], [h('button', { class: 'btn btn-garis', type: 'button', onclick: (e) => e.target.closest('.kur-lapis').remove() }, 'Tutup'), btn]);
  }
  (async () => {
    const { data, error } = await d.sb.rpc('ag_kurikulum_daftar_akun');
    if (error) {
      const belum = /PGRST202|42883|could not find|does not exist|schema cache/i.test((error.message || '') + ' ' + (error.code || ''));
      return isi.replaceChildren(h('div', { class: 'pesan ' + (belum ? 'peringatan' : 'galat') }, belum
        ? h('span', null, 'Pembuatan akun guru oleh Bidang Kurikulum belum dipasang. Admin: buka Supabase → SQL Editor → New query, tempel seluruh isi ', h('b', null, 'supabase/kurikulum-akun.sql'), ', klik Run, lalu muat ulang halaman ini.')
        : galat(error)));
    }
    const akun = data || [];
    isi.replaceChildren(akun.length ? h('div', { class: 'tabel-wrap' }, h('table', null,
      h('thead', null, h('tr', null, ['Nama', 'Email (untuk masuk)', 'Program', 'Aktif', ''].map(t => h('th', null, t)))),
      h('tbody', null, akun.map(a => h('tr', null, h('td', null, h('b', null, a.nama || '-')), h('td', null, a.email), h('td', null, a.program ? d.namaProgram(a.program) : 'Semua program'),
        h('td', null, h('input', { type: 'checkbox', checked: a.aktif, 'aria-label': 'Aktif ' + a.nama, onchange: async (e) => {
          const { error: e2 } = await d.sb.rpc('ag_kurikulum_atur_akun', { p_id: a.id, p_aktif: e.target.checked });
          if (e2) { e.target.checked = !e.target.checked; return toast('Gagal: ' + galat(e2), true); }
          toast(a.nama + (e.target.checked ? ' diaktifkan.' : ' dinonaktifkan; tidak bisa masuk Portal Guru.'));
        } })),
        h('td', null, h('button', { class: 'btn btn-garis btn-kecil', type: 'button', onclick: () => gantiSandi(a) }, 'Ganti password')))))))
      : h('p', { class: 'ket' }, 'Belum ada akun guru ' + lingkup + '. Buat di bawah.'));
  })();
  return [h('div', { class: 'kur-panel' }, h('h2', null, 'Akun guru ' + lingkup),
      h('p', { class: 'ket', style: 'margin-bottom:10px' }, 'Akun yang dibuat di sini berperan Guru: hanya bisa membuka Portal Guru, tercatat di ' + (d.programSaya() ? d.namaProgram(d.programSaya()) : d.namaProgram(c.prog)) + '. Bidang Kurikulum hanya bisa mengganti password dan mengaktifkan/menonaktifkan akun guru programnya; peran lain tetap diatur admin.'),
      isi),
    d.bisa('t') ? panelBanyakAkun({ program: c.prog, namaProgram: d.namaProgram(d.programSaya() || c.prog), judul: 'Buat akun guru ' + d.namaProgram(d.programSaya() || c.prog), selesai: () => muatUlang() }) : null];
}

function tabGuru(c) {
  const d = D();
  const sedia = ST.data.sedia;
  const guruProgram = new Set(c.ajar.map(a => a.guru_id));
  const daftar = ST.data.guru.slice().sort((a, b) => (guruProgram.has(b.id) - guruProgram.has(a.id)) || urutNama(a, b));
  const yatim = new Set(c.ajar.filter(a => !adaGuru(a.guru_id)).map(a => a.guru_id));
  const tbody = h('tbody', null, daftar.map(g => {
    const r = sedia[g.id];
    const hari = new Set(r && r.hari && r.hari.length ? r.hari.map(Number) : c.atur.hari);
    const jpSini = c.ajar.filter(a => a.guru_id === g.id).reduce((n, a) => n + (Number(a.jp) || 0), 0);
    const jpLain = c.lain.filter(a => a.guru_id === g.id).reduce((n, a) => n + (Number(a.jp) || 0), 0);
    const jp = jpSini + jpLain;
    const ket = jpSini && jpLain ? jpSini + ' JP di program ini + ' + jpLain + ' JP di program lain'
      : jpSini ? null : jpLain ? 'Mengajar ' + jpLain + ' JP di program lain' : 'Belum mengajar';
    const jpJ = (j) => c.ajar.filter(a => a.guru_id === g.id && jenjangId(a.kelas_id) === j).reduce((n, a) => n + (Number(a.jp) || 0), 0);
    const tG = c.atur.jj[jpJ('SMA') > jpJ('SMP') ? 'SMA' : 'SMP'];
    const kap = () => [...hari].filter(x => c.atur.hari.includes(x)).reduce((n, x) => n + maksJamT(tG, x), 0);
    const info = h('td', null);
    const segarInfo = () => { const k = kap(); info.replaceChildren(h('span', { class: 'kur-jp ' + (jp <= k ? 'ok' : 'kurang'), title: 'JP mengajar per pekan (semua program) / jam yang tersedia di hari-hari itu' + (jpLain ? '\n' + jpSini + ' JP di program ini, ' + jpLain + ' JP di program lain' : '') }, jp + ' / ' + k + ' JP')); };
    segarInfo();
    const cat = h('input', { type: 'text', value: (r && r.catatan) || '', placeholder: 'Contoh: mengajar di sekolah lain Kamis', style: 'min-width:200px' });
    let tTunda;
    const simpan = () => {
      clearTimeout(tTunda);
      tTunda = setTimeout(async () => {
        if (!hari.size) return toast('Pilih minimal satu hari untuk ' + g.nama + '.', true);
        const isian = { guru_id: g.id, hari: [...hari].sort(), catatan: cat.value.trim() || null };
        const { error } = await d.sb.from('ag_ketersediaan').upsert(isian);
        if (error) return toast('Gagal: ' + galat(error), true);
        sedia[g.id] = Object.assign({}, sedia[g.id] || {}, isian);
        toast('Hari mengajar ' + g.nama + ' disimpan.');
      }, 500);
    };
    cat.addEventListener('change', simpan);
    return h('tr', null, h('td', null, h('b', null, g.nama), ket ? h('small', { style: 'display:block;color:var(--abu)' }, ket) : null),
      [1, 2, 3, 4, 5, 6, 7].map(x => h('td', { class: 'tengah' + (c.atur.hari.includes(x) ? '' : ' kur-libur') }, h('input', { type: 'checkbox', 'aria-label': g.nama + ' ' + HARI[x], checked: hari.has(x), onchange: (e) => { if (e.target.checked) hari.add(x); else hari.delete(x); segarInfo(); simpan(); } }))),
      info, h('td', null, cat));
  }));
  return [...panelAkunGuru(c), h('h2', { style: 'margin:18px 0 10px' }, 'Hari mengajar guru'), h('div', { class: 'pesan info', style: 'margin-bottom:14px' }, 'Centang hari guru BISA mengajar. Penyusun jadwal otomatis hanya menaruh pelajaran di hari itu. Berlaku untuk semua program. Tersimpan otomatis. ' + (d.daring() ? 'Hanya akun berperan Guru yang tampil; admin dan Bidang Kurikulum tidak termasuk.' : '')),
    yatim.size ? h('div', { class: 'pesan peringatan', style: 'margin-bottom:14px' }, yatim.size + ' akun yang bukan Guru masih memegang pembagian di program ini. ', h('a', { href: D().alamat('pembagian') }, 'Pindahkan ke guru di tab Pembagian'), '.') : null,
    h('div', { class: 'kur-panel' }, h('div', { class: 'tabel-wrap' }, h('table', { class: 'kur-tabel-hari' }, h('thead', null, h('tr', null, h('th', null, 'Guru'), [1, 2, 3, 4, 5, 6, 7].map(x => h('th', { class: 'tengah' }, HARI[x].slice(0, 3))), h('th', null, 'Beban'), h('th', null, 'Catatan'))), tbody)))];
}

/* ---------- Tab: Bobot nilai per mapel ---------- */
// Mapel yang tampil di tab Bobot: yang dipakai pembagian + yang bobotnya sudah tersimpan. [[kunci, nama], …]
function mapelBobot(c) {
  const mapel = new Map();
  c.ajar.forEach(a => { const k = kunciMapel(a.mapel); if (!mapel.has(k)) mapel.set(k, a.mapel); });
  Object.entries(c.atur.bobot).forEach(([k, b]) => { if (!mapel.has(k)) mapel.set(k, b.mapel || k); });
  return [...mapel.entries()].sort((a, b) => a[1].localeCompare(b[1], 'id'));
}
// Bobot nilai yang dipakai pembagian baru: pengaturan seragam bila aktif, selain itu milik mapel itu.
const bobotMapel = (c, m) => c.atur.bobot_seragam && c.atur.bobot_umum ? c.atur.bobot_umum : c.atur.bobot[kunciMapel(m)];
const modeSeragam = (c) => ST.modeBobot ? ST.modeBobot === 'seragam' : !!c.atur.bobot_seragam;
function kkmTerbanyak(c, daftarM) {
  const n = {}; daftarM.forEach(([k]) => { const t = c.atur.bobot[k], a = c.ajar.find(x => kunciMapel(x.mapel) === k); const v = t ? Number(t.kkm) : a && a.kkm != null ? Number(a.kkm) : 75; n[v] = (n[v] || 0) + 1; });
  return Number(Object.entries(n).sort((x, y) => y[1] - x[1] || (y[0] === '75') - (x[0] === '75')).map(x => x[0])[0] || 75);
}
const komponenContoh = (c, k) => { const t = c.atur.bobot[k], a = c.ajar.find(x => kunciMapel(x.mapel) === k && x.komponen && x.komponen.length); return t && t.komponen && t.komponen.length ? t.komponen : a ? a.komponen : KOMPONEN_AWAL(); };
function tabBobot(c) {
  const d = D();
  const daftarM = mapelBobot(c);
  const umum = bobotHadirProgram(c);
  const kartu = daftarM.map(([k, nama]) => {
    const ajarM = c.ajar.filter(a => kunciMapel(a.mapel) === k);
    const tersimpan = c.atur.bobot[k];
    const contoh = ajarM.find(a => a.komponen && a.komponen.length);
    let ks = JSON.parse(JSON.stringify(tersimpan && tersimpan.komponen && tersimpan.komponen.length ? tersimpan.komponen : contoh ? contoh.komponen : KOMPONEN_AWAL()));
    const kkm = h('input', { type: 'number', min: 0, max: 100, value: tersimpan ? tersimpan.kkm : contoh ? contoh.kkm : 75, style: 'max-width:110px' });
    const beda = ajarM.filter(a => sidikKomponen(a.komponen) !== sidikKomponen(ks) || Number(a.kkm) !== Number(kkm.value)).length;
    const wadah = h('div'), jumlah = h('div', { class: 'kur-total' });
    const hitung = () => { const t = ks.reduce((n, x) => n + (Number(x.bobot) || 0), 0); const ok = Math.abs(t - 100) < 0.001; jumlah.className = 'kur-total ' + (ok ? 'ok' : 'salah'); jumlah.textContent = 'Total ' + t + '%' + (ok ? ' ✓' : ' (harus 100%)'); return ok; };
    function gambarK() {
      wadah.replaceChildren(h('div', { class: 'kur-komponen kepala' }, h('span', null, 'Komponen'), h('span', null, 'Bobot'), h('span', null, 'Kolom nilai'), h('span')), ...ks.map((x, i) => barisKomponen(x, i, ks, gambarK, hitung)));
    }
    gambarK(); hitung();
    // Bobot kehadiran khusus mapel ini (kosong = ikut pengaturan semua mapel)
    const hadirSendiri = tersimpan && tersimpan.hadir ? bersihHadir(tersimpan.hadir) : null;
    const hb = hadirSendiri || umum;
    const isiH = {};
    const ikut = h('input', { type: 'checkbox', checked: !hadirSendiri });
    const barisH = h('div', { class: 'kur-hadir' }, LBL_HADIR.map(([x, n]) => h('label', null, n + ' ', isiH[x] = h('input', { type: 'number', min: 0, max: 100, step: 5, value: hb[x], 'aria-label': 'Bobot ' + n + ' ' + nama }), '%')));
    const segarH = () => { barisH.hidden = ikut.checked; };
    ikut.addEventListener('change', () => { if (ikut.checked) LBL_HADIR.forEach(([x]) => { isiH[x].value = umum[x]; }); segarH(); });
    segarH();
    const panelH = h('div', { class: 'kur-hadir-mapel' }, h('b', null, 'Bobot kehadiran'),
      h('label', { class: 'kur-centang' }, ikut, ' Ikuti pengaturan semua mapel (' + teksHadir(umum) + ')'), barisH);
    const btn = h('button', { class: 'btn btn-kecil', type: 'button', onclick: async () => {
      if (ks.some(x => !String(x.nama || '').trim())) return toast('Setiap komponen harus diberi nama.', true);
      if (!hitung()) return toast('Total bobot ' + nama + ' harus 100%.', true);
      const nilaiKkm = Number(kkm.value);
      if (!(kkm.value !== '' && nilaiKkm >= 0 && nilaiKkm <= 100)) return toast('KKM ' + nama + ' harus 0 sampai 100.', true);
      let hadir = null;
      if (!ikut.checked) { hadir = bacaIsianHadir(isiH); if (!hadir) return; }
      const komponen = rapiKomponen(ks);
      d.sibuk(btn, true, 'Menyimpan…');
      const data = Object.assign({}, ST.data.atur[c.prog] || ATUR_AWAL(), { bobot_seragam: false });
      const isiM = { mapel: nama, kkm: nilaiKkm, komponen }; if (hadir) isiM.hadir = hadir;
      data.bobot = Object.assign({}, data.bobot || {}, { [k]: isiM });
      const r1 = await d.sb.from('ag_pengaturan').upsert({ program: c.prog, data });
      const r2 = !r1.error && ajarM.length ? await d.sb.from('ag_ajar').update({ komponen, kkm: nilaiKkm }).in('id', ajarM.map(a => a.id)) : {};
      d.sibuk(btn, false, 'Simpan & terapkan');
      const e = r1.error || r2.error;
      if (e) return toast('Gagal: ' + galat(e), true);
      toast('Bobot ' + nama + ' diterapkan ke ' + ajarM.length + ' kelas ajar.'); muatUlang();
    } }, 'Simpan & terapkan');
    return h('div', { class: 'kur-panel kur-bobot' },
      h('div', { class: 'kur-baris' }, h('h2', null, nama), h('span', { class: 'ket' }, ajarM.length + ' kelas ajar' + (beda ? ' · ' + beda + ' belum sesuai' : '') + (hadirSendiri ? ' · bobot hadir khusus' : ''))),
      wadah, panelH, h('div', { class: 'kur-baris', style: 'margin-top:8px' },
        h('button', { class: 'btn btn-garis btn-kecil', type: 'button', onclick: () => { ks.push({ id: 'k' + Math.random().toString(36).slice(2, 8), nama: '', bobot: 0, kolom: 1, ket: '' }); gambarK(); hitung(); } }, '+ Komponen'),
        jumlah, h('label', { class: 'kur-kkm' }, 'KKM ', kkm), btn));
  });
  const info = (t) => h('div', { class: 'pesan info', style: 'margin-bottom:14px' }, 'Hanya Admin dan Bidang Kurikulum ' + d.namaProgram(c.prog) + ' yang bisa mengubah pengaturan ini. ' + t);
  if (modeSeragam(c)) return [info('Guru hanya mengisi nilai dan kehadiran; bobot, KKM, dan predikat tampil terkunci di Portal Guru.'), pilihModeBobot(c), panelSeragam(c, daftarM), panelPredikat(c), panelFormatRapor(c)];
  return [pilihModeBobot(c), h('div', { class: 'pesan info', style: 'margin-bottom:14px' }, 'Hanya Admin dan Bidang Kurikulum ' + d.namaProgram(c.prog) + ' yang bisa mengubah pengaturan ini. Atur sekaligus untuk semua mapel di panel pertama, lalu sesuaikan per mata pelajaran di kartu di bawahnya (komponen nilai, KKM, bobot kehadiran). Guru hanya mengisi nilai dan kehadiran; bobot dan KKM tampil terkunci di Portal Guru. Pembagian baru otomatis memakai pengaturan yang tersimpan.'),
    panelSemuaMapel(c, daftarM),
    panelPredikat(c),
    panelFormatRapor(c),
    kartu.length ? kartu : h('div', { class: 'pesan peringatan' }, 'Belum ada mata pelajaran. Bagikan mata pelajaran ke guru terlebih dahulu.')];
}

/* ---------- Format penilaian rapor: Kurikulum Merdeka atau K13 per kelas ---------- */
// ag_pengaturan.data.format_nilai = { "<kelas_id>": "k13" } (kelas lain = Kurikulum Merdeka, satu nilai akhir).
// Kelas K13 di Portal Guru memakai format rekap nilai sekolah: NH per KD (3.x pengetahuan / 4.x keterampilan),
// PTS, PAS, NR pengetahuan & keterampilan (angka, predikat dari KKM, deskripsi dari template per predikat), sikap.
function panelFormatRapor(c) {
  const d = D();
  const simpanan = ST.data.atur[c.prog] || {};
  const fmt = Object.assign({}, simpanan.format_nilai || {});
  const pilih = {};
  const barisKelas = c.kelas.map(k => h('label', { class: 'kur-format' }, h('span', null, k.nama),
    pilih[k.id] = h('select', { 'aria-label': 'Format nilai ' + k.nama },
      h('option', { value: 'merdeka', selected: fmt[k.id] !== 'k13' }, 'Merdeka'),
      h('option', { value: 'k13', selected: fmt[k.id] === 'k13' }, 'K13'))));
  const semua = (v) => Object.values(pilih).forEach(s => { s.value = v; });
  const nK13 = c.kelas.filter(k => fmt[k.id] === 'k13').length;
  const btn = h('button', { class: 'btn btn-kecil', type: 'button', onclick: async () => {
    const f = {}; Object.entries(Object.assign({}, simpanan.format_nilai || {})).forEach(([id, v]) => { if (v === 'k13' && !pilih[id]) f[id] = v; });
    Object.entries(pilih).forEach(([id, s]) => { if (s.value === 'k13') f[id] = 'k13'; });
    d.sibuk(btn, true, 'Menyimpan…');
    const data = Object.assign({}, ST.data.atur[c.prog] || ATUR_AWAL(), { format_nilai: f });
    delete data.keterampilan;
    const { error } = await d.sb.from('ag_pengaturan').upsert({ program: c.prog, data });
    d.sibuk(btn, false, 'Simpan format rapor');
    if (error) return toast('Gagal: ' + galat(error), true);
    ST.data.atur[c.prog] = data;
    const n = c.kelas.filter(k => f[k.id] === 'k13').length;
    toast('Format rapor disimpan: ' + n + ' kelas K13, ' + (c.kelas.length - n) + ' kelas Kurikulum Merdeka.'); muatUlang();
  } }, 'Simpan format rapor');
  return h('div', { class: 'kur-panel kur-bobot', style: 'margin-bottom:18px' },
    h('div', { class: 'kur-baris' }, h('h2', null, 'Format rapor (Kurikulum Merdeka / K13)'), h('span', { class: 'ket' }, c.kelas.length ? nK13 + ' kelas K13 · ' + (c.kelas.length - nK13) + ' kelas Merdeka' : 'Belum ada kelas')),
    h('p', { class: 'ket', style: 'margin:0 0 6px' }, 'Kurikulum Merdeka: komponen nilai berbobot di bawah, satu nilai akhir, huruf, dan deskripsi capaian.'),
    h('p', { class: 'ket', style: 'margin:0 0 10px' }, 'K13 (format rekap nilai sekolah): NH per KD berpasangan 3.1/4.1 … 3.6/4.6 (jumlah KD bisa diubah guru), PTS, PAS; NR pengetahuan = rata-rata 3.x + PTS + PAS, NR keterampilan = rata-rata 4.x; predikat dihitung dari KKM (mis. KKM 79: A > 92,5 · B > 85 · C ≥ 79 · D > 55 · E); deskripsi dari kalimat template A–D yang ditulis guru; kolom sikap. Komponen berbobot tidak dipakai untuk kelas K13.'),
    c.kelas.length ? h('div', { class: 'kur-format-daftar' }, barisKelas) : h('p', { class: 'ket' }, 'Belum ada kelas di program ini.'),
    h('div', { class: 'kur-baris', style: 'margin-top:10px' },
      c.kelas.length ? h('button', { class: 'btn btn-garis btn-kecil', type: 'button', onclick: () => semua('merdeka') }, 'Semua Kurikulum Merdeka') : null,
      c.kelas.length ? h('button', { class: 'btn btn-garis btn-kecil', type: 'button', onclick: () => semua('k13') }, 'Semua K13') : null,
      h('span', { style: 'flex:1' }), btn));
}

/* ---------- Predikat nilai (huruf) ---------- */
// Predikat huruf dan batas nilai minimalnya per program: ag_pengaturan.data.predikat
// [{huruf:'A', min:90, ket:'Sangat Baik'}, …] urut dari batas tertinggi; predikat terakhir selalu mulai 0.
// Dipakai Portal Guru untuk kolom HURUF, sebaran huruf, ekspor, dan cetak. Kosong = bawaan A/B/C/D/E.
const PREDIKAT_AWAL = () => [{ huruf: 'A', min: 90, ket: '' }, { huruf: 'B', min: 80, ket: '' }, { huruf: 'C', min: 70, ket: '' }, { huruf: 'D', min: 60, ket: '' }, { huruf: 'E', min: 0, ket: '' }];
const predikatProgram = (c) => { const p = (ST.data.atur[c.prog] || {}).predikat; return Array.isArray(p) && p.length ? p : PREDIKAT_AWAL(); };
const teksPredikat = (ps) => ps.map((x, i) => i === ps.length - 1 && ps.length > 1 ? x.huruf + ' < ' + ps[i - 1].min : x.huruf + ' ≥ ' + x.min).join(' · ');
function panelPredikat(c) {
  const d = D();
  let ps = JSON.parse(JSON.stringify(predikatProgram(c)));
  const wadah = h('div'), contoh = h('p', { class: 'ket', style: 'margin:8px 0 0' });
  const segarContoh = () => { const v = ps.slice().sort((a, b) => (Number(b.min) || 0) - (Number(a.min) || 0)); contoh.textContent = 'Pratinjau: ' + teksPredikat(v.map((x, i) => i === v.length - 1 ? Object.assign({}, x, { min: 0 }) : x)); };
  function gambarP() {
    wadah.replaceChildren(h('div', { class: 'kur-predikat kepala' }, h('span', null, 'Predikat'), h('span', null, 'Nilai minimal'), h('span', null, 'Keterangan (opsional)'), h('span')),
      ...ps.map((x, i) => {
        const akhir = i === ps.length - 1;
        return h('div', { class: 'kur-predikat' },
          h('input', { type: 'text', value: x.huruf, maxlength: 12, placeholder: 'mis. A', 'aria-label': 'Predikat ke-' + (i + 1), oninput: (e) => { x.huruf = e.target.value; segarContoh(); } }),
          akhir ? h('span', { class: 'ket' }, 'di bawah ' + (ps.length > 1 ? ps[i - 1].min : '-') + ' (sisa)')
            : h('input', { type: 'number', min: 0, max: 100, step: 'any', value: x.min, 'aria-label': 'Nilai minimal ' + (x.huruf || ''), oninput: (e) => { x.min = e.target.value === '' ? '' : Number(e.target.value); segarContoh(); }, onchange: urutkan }),
          h('input', { type: 'text', value: x.ket || '', maxlength: 40, placeholder: 'mis. Sangat Baik', 'aria-label': 'Keterangan ' + (x.huruf || ''), oninput: (e) => { x.ket = e.target.value; } }),
          h('button', { class: 'ikon-btn', type: 'button', 'aria-label': 'Hapus predikat', disabled: ps.length <= 1, onclick: () => { ps.splice(i, 1); if (ps.length) ps[ps.length - 1].min = 0; gambarP(); } }, '×'));
      }));
    segarContoh();
  }
  // Predikat baru disisipkan di atas predikat terbawah, batasnya separuh batas di atasnya.
  const tambah = () => { const n = ps.length; ps.splice(n - 1, 0, { huruf: '', min: n >= 2 ? Math.round((Number(ps[n - 2].min) || 0) / 2) : 50, ket: '' }); gambarP(); };
  // Saat batas selesai diubah, urutkan ulang dari tertinggi (predikat terbawah tetap di bawah).
  const urutkan = () => { const akhir = ps.pop(); ps.sort((a, b) => (Number(b.min) || 0) - (Number(a.min) || 0)); ps.push(akhir); gambarP(); };
  gambarP();
  const btn = h('button', { class: 'btn btn-kecil', type: 'button', onclick: async () => {
    const v = ps.map((x, i) => ({ huruf: String(x.huruf || '').trim(), min: i === ps.length - 1 ? 0 : x.min, ket: String(x.ket || '').trim() }));
    if (!v.length) return toast('Minimal satu predikat.', true);
    if (v.some(x => !x.huruf)) return toast('Setiap predikat harus diberi nama, mis. A atau B+.', true);
    if (new Set(v.map(x => x.huruf.toLowerCase())).size !== v.length) return toast('Nama predikat tidak boleh sama.', true);
    for (const x of v) { const m = Number(x.min); if (x.min === '' || x.min == null || !(m >= 0 && m <= 100)) return toast('Nilai minimal ' + x.huruf + ' harus 0 sampai 100.', true); x.min = m; }
    v.sort((a, b) => b.min - a.min);
    for (let i = 1; i < v.length; i++) if (v[i].min === v[i - 1].min) return toast('Batas ' + v[i - 1].huruf + ' dan ' + v[i].huruf + ' sama (' + v[i].min + '). Bedakan batasnya.', true);
    v[v.length - 1].min = 0;
    v.forEach(x => { if (!x.ket) delete x.ket; });
    d.sibuk(btn, true, 'Menyimpan…');
    const data = Object.assign({}, ST.data.atur[c.prog] || ATUR_AWAL(), { predikat: v });
    const { error } = await d.sb.from('ag_pengaturan').upsert({ program: c.prog, data });
    d.sibuk(btn, false, 'Simpan predikat');
    if (error) return toast('Gagal: ' + galat(error), true);
    ST.data.atur[c.prog] = data;
    toast('Predikat nilai ' + d.namaProgram(c.prog) + ' disimpan: ' + teksPredikat(v)); muatUlang();
  } }, 'Simpan predikat');
  const tersimpan = Array.isArray((ST.data.atur[c.prog] || {}).predikat) && (ST.data.atur[c.prog] || {}).predikat.length;
  return h('div', { class: 'kur-panel kur-bobot', style: 'margin-bottom:18px' },
    h('div', { class: 'kur-baris' }, h('h2', null, 'Predikat nilai (huruf)'), h('span', { class: 'ket' }, tersimpan ? 'Tersimpan: ' + teksPredikat(predikatProgram(c)) : 'Bawaan: A ≥ 90 · B ≥ 80 · C ≥ 70 · D ≥ 60 · E < 60')),
    h('p', { class: 'ket', style: 'margin:0 0 10px' }, 'Berlaku untuk semua mata pelajaran ' + d.namaProgram(c.prog) + '. Nilai total ≥ batas minimal mendapat predikat itu. Boleh menambah atau mengganti nama, mis. A+, A, A-, atau keterangan "Sangat Baik". Predikat paling bawah otomatis menampung nilai sisanya. Dipakai kolom HURUF, sebaran huruf, ekspor, dan cetak di Portal Guru.'),
    wadah, contoh,
    h('div', { class: 'kur-baris', style: 'margin-top:10px' },
      h('button', { class: 'btn btn-garis btn-kecil', type: 'button', onclick: tambah }, '+ Predikat'),
      h('button', { class: 'btn btn-garis btn-kecil', type: 'button', onclick: () => { ps = PREDIKAT_AWAL(); gambarP(); } }, 'Kembalikan bawaan'),
      h('span', { style: 'flex:1' }), btn));
}

/* ---------- Tab: Mata pelajaran (daftar SMP & SMA per program) ---------- */
async function simpanDaftarMapel(c, jenjang, daftar, tambahan) {
  const lama = ST.data.atur[c.prog] || ATUR_AWAL();
  const data = Object.assign({}, lama, tambahan || {}, { mapel: Object.assign({}, lama.mapel || {}, { [jenjang]: unikMapel(daftar) }) });
  const { error } = await D().sb.from('ag_pengaturan').upsert({ program: c.prog, data });
  if (error) { toast('Gagal: ' + galat(error), true); return false; }
  ST.data.atur[c.prog] = data;
  return true;
}
function tabMapel(c) {
  const d = D();
  const panel = (jenjang) => {
    const daftar = daftarMapel(c, jenjang);
    const ajarJ = c.ajar.filter(a => jenjangId(a.kelas_id) === jenjang);
    const pakai = (m) => ajarJ.filter(a => kunciMapel(a.mapel) === kunciMapel(m));
    const simpan = async (baru, pesan, el, tambahan) => { if (el) el.disabled = true; const ok = await simpanDaftarMapel(c, jenjang, baru, tambahan); if (el) el.disabled = false; if (ok) { toast(pesan); muatUlang(); } return ok; };
    const geser = (i, arah) => { const b = daftar.slice(); const j = i + arah; if (j < 0 || j >= b.length) return; [b[i], b[j]] = [b[j], b[i]]; simpan(b, 'Urutan mapel ' + jenjang + ' disimpan.'); };
    async function ubahNama(i) {
      const lama = daftar[i];
      const nama = (prompt('Nama baru untuk "' + lama + '" (' + jenjang + '):', lama) || '').trim();
      if (!nama || nama === lama) return;
      if (daftar.some((m, k) => k !== i && kunciMapel(m) === kunciMapel(nama))) return toast(nama + ' sudah ada di daftar ' + jenjang + '.', true);
      const dp = pakai(lama);
      if (dp.length && !confirm('Ganti nama "' + lama + '" menjadi "' + nama + '"?\n\n' + dp.length + ' pembagian mengajar ' + jenjang + ' (' + ST.periode.ta + ' ' + ST.periode.sem + ') ikut berganti nama. Nilai, RPS, dan daftar hadirnya tetap.')) return;
      if (dp.length) {
        const { error } = await d.sb.from('ag_ajar').update({ mapel: nama }).in('id', dp.map(a => a.id));
        if (error) return toast('Gagal mengganti nama di pembagian: ' + galat(error), true);
      }
      // Bobot nilai ikut ke nama baru (bobot lama tetap untuk jenjang lain yang masih memakainya).
      const bobot = Object.assign({}, c.atur.bobot), bl = bobot[kunciMapel(lama)];
      const tambahan = bl && !bobot[kunciMapel(nama)] ? { bobot: Object.assign(bobot, { [kunciMapel(nama)]: Object.assign({}, bl, { mapel: nama }) }) } : null;
      const b = daftar.slice(); b[i] = nama;
      simpan(b, '"' + lama + '" diganti menjadi "' + nama + '"' + (dp.length ? ' di daftar dan ' + dp.length + ' pembagian.' : '.'), null, tambahan);
    }
    function hapus(i, el) {
      const m = daftar[i], dp = pakai(m);
      if (dp.length) {
        const ke = dp.slice(0, 6).map(a => namaKelas(a.kelas_id) + ' (' + namaGuru(a.guru_id) + ')').join(', ') + (dp.length > 6 ? ', …' : '');
        return alert(m + ' tidak bisa dihapus karena masih dipakai ' + dp.length + ' pembagian mengajar ' + jenjang + ' ' + ST.periode.ta + ' ' + ST.periode.sem + ': ' + ke + '.\n\nHapus atau ganti mapel pembagian itu dulu di tab Pembagian Mengajar, atau pakai "Ubah nama" bila hanya namanya yang berubah.');
      }
      if (!confirm('Hapus ' + m + ' dari daftar mata pelajaran ' + jenjang + ' ' + d.namaProgram(c.prog) + '? Mapel ini tidak bisa dipilih lagi untuk pembagian baru. Data semester lalu tidak berubah.')) return;
      simpan(daftar.filter((_, k) => k !== i), m + ' dihapus dari daftar ' + jenjang + '.', el);
    }
    const iBaru = h('input', { type: 'text', placeholder: jenjang === 'SMP' ? 'Contoh: Tahsin, Bahasa Arab Lanjut' : 'Contoh: Tahfizh, Fiqih', onkeydown: (e) => { if (e.key === 'Enter') { e.preventDefault(); bTambah.click(); } } });
    const bTambah = h('button', { class: 'btn btn-kecil', type: 'button', onclick: () => {
      const nama = iBaru.value.split(/[;\n]/).map(x => x.trim()).filter(Boolean);
      if (!nama.length) return toast('Ketik nama mata pelajaran.', true);
      const baru = nama.filter(n => !daftar.some(m => kunciMapel(m) === kunciMapel(n)));
      if (!baru.length) return toast('Mapel itu sudah ada di daftar ' + jenjang + '.', true);
      simpan([...daftar, ...baru], baru.join(', ') + ' ditambahkan ke daftar ' + jenjang + '.', bTambah);
    } }, '+ Tambah');
    // Mapel yang dipakai pembagian tetapi tidak ada di daftar
    const yatim = unikMapel(ajarJ.map(a => a.mapel)).filter(m => !daftar.some(x => kunciMapel(x) === kunciMapel(m)));
    // Salin dari program lain
    const lain = d.PROGRAM_PPDB.filter(([k]) => k !== c.prog && ST.data.atur[k] && ST.data.atur[k].mapel && Array.isArray(ST.data.atur[k].mapel[jenjang]));
    const pSalin = lain.length ? h('select', null, h('option', { value: '' }, '— salin dari program lain —'), lain.map(([k, t]) => h('option', { value: k }, t))) : null;
    const bSalin = pSalin ? h('button', { class: 'btn btn-garis btn-kecil', type: 'button', onclick: () => {
      if (!pSalin.value) return toast('Pilih programnya.', true);
      const sumber = ST.data.atur[pSalin.value].mapel[jenjang];
      const baru = sumber.filter(n => !daftar.some(m => kunciMapel(m) === kunciMapel(n)));
      if (!baru.length) return toast('Semua mapel ' + jenjang + ' ' + d.namaProgram(pSalin.value) + ' sudah ada di sini.', true);
      if (!confirm('Tambahkan ' + baru.length + ' mapel dari ' + d.namaProgram(pSalin.value) + ': ' + baru.join(', ') + '?')) return;
      simpan([...daftar, ...baru], baru.length + ' mapel ' + jenjang + ' disalin.', bSalin);
    } }, 'Salin') : null;
    const kelasJ = c.kelas.filter(k => jenjangKelas(k) === jenjang);
    return h('div', { class: 'kur-panel' },
      h('div', { class: 'kur-baris' }, h('h2', null, 'Mata pelajaran ' + jenjang), h('span', { class: 'ket' }, daftar.length + ' mapel · ' + kelasJ.length + ' kelas ' + jenjang + (mapelTersimpan(c, jenjang) ? '' : ' · daftar bawaan (belum pernah diubah)'))),
      yatim.length ? h('div', { class: 'pesan peringatan', style: 'margin:8px 0' }, 'Dipakai pembagian tetapi tidak ada di daftar: ', h('b', null, yatim.join(', ')), '. ',
        h('button', { class: 'btn btn-garis btn-kecil', type: 'button', onclick: (e) => simpan([...daftar, ...yatim], yatim.length + ' mapel ditambahkan ke daftar ' + jenjang + '.', e.target) }, 'Tambahkan ke daftar')) : null,
      h('div', { class: 'tabel-wrap' }, h('table', null, h('thead', null, h('tr', null, ['No', 'Mata pelajaran', 'Dipakai ' + ST.periode.sem + ' ini', ''].map(t => h('th', null, t)))),
        h('tbody', null, daftar.length ? daftar.map((m, i) => {
          const dp = pakai(m);
          const bH = h('button', { class: 'btn btn-merah btn-kecil', type: 'button', title: dp.length ? 'Masih dipakai pembagian, tidak bisa dihapus' : 'Hapus dari daftar', onclick: () => hapus(i, bH) }, dp.length ? '🔒 Hapus' : 'Hapus');
          return h('tr', null, h('td', null, i + 1), h('td', null, h('b', null, m)),
            h('td', null, dp.length ? dp.length + ' kelas ajar' : h('small', { style: 'color:var(--abu)' }, 'belum dipakai')),
            h('td', { style: 'white-space:nowrap' },
              h('button', { class: 'ikon-btn', type: 'button', 'aria-label': 'Naikkan ' + m, disabled: i === 0, onclick: () => geser(i, -1) }, '↑'),
              h('button', { class: 'ikon-btn', type: 'button', 'aria-label': 'Turunkan ' + m, disabled: i === daftar.length - 1, onclick: () => geser(i, 1) }, '↓'), ' ',
              h('button', { class: 'btn btn-garis btn-kecil', type: 'button', onclick: () => ubahNama(i) }, 'Ubah nama'), ' ', bH));
        }) : h('tr', null, h('td', { colspan: 4, class: 'kur-kosong' }, 'Daftar mapel ' + jenjang + ' kosong. Tambahkan di bawah.'))))),
      h('div', { class: 'kur-baris', style: 'gap:8px;margin-top:10px;flex-wrap:wrap' }, iBaru, bTambah, pSalin, bSalin),
      h('p', { class: 'ket', style: 'margin-top:6px' }, 'Beberapa sekaligus: pisahkan dengan titik koma, misalnya "Tahsin; Tahfizh; Fiqih".'));
  };
  return [h('div', { class: 'pesan info', style: 'margin-bottom:14px' }, 'Daftar mata pelajaran ' + d.namaProgram(c.prog) + ' untuk SMP dan SMA. Tambah, ubah nama, urutkan, atau hapus sesuai kebutuhan. Hanya mapel di daftar ini yang bisa dibagikan ke guru (kelas SMP memakai daftar SMP, kelas SMA memakai daftar SMA). Mapel yang masih dipakai pembagian tidak bisa dihapus.'),
    ...JENJANG.map(panel)];
}

// Guru Wali: tiap santri dibimbing satu guru. Diatur per kelas di program ini.
function tabGuruWali(c) {
  const d = D();
  const wadah = h('div', null, h('p', { class: 'ket' }, 'Memuat santri…'));
  const isiWadah = (...a) => wadah.replaceChildren(...a.filter(Boolean));
  const guruUrut = () => { const ajar = new Set(c.ajar.map(a => a.guru_id)); return ST.data.guru.slice().sort((a, b) => (ajar.has(b.id) - ajar.has(a.id)) || urutNama(a, b)); };
  const opsiGuru = (pilih) => [h('option', { value: '' }, '— belum ada —'), ...guruUrut().map(g => h('option', { value: g.id, selected: g.id === pilih }, g.nama))];
  async function muatGW() {
    if (!c.kelas.length) { wadah.replaceChildren(h('div', { class: 'pesan peringatan' }, 'Belum ada kelas di ' + d.namaProgram(c.prog) + '. Tambahkan kelas & santri di tab Kelas & Wali.')); return; }
    const { data, error } = await d.sb.from('ag_siswa').select('id,kelas_id,nama,nis,guru_wali').in('kelas_id', c.kelas.map(k => k.id)).eq('dihapus', false).order('nama');
    if (error) {
      wadah.replaceChildren(h('div', { class: 'pesan galat' }, /guru_wali/.test(error.message || '') ? 'Fitur Guru Wali belum dipasang di database. Admin: jalankan file supabase/guru-wali.sql di Supabase → SQL Editor, lalu muat ulang halaman ini.' : 'Gagal memuat: ' + galat(error)));
      return;
    }
    const santri = data || [];
    const jumlah = {}; santri.forEach(x => { if (x.guru_wali) jumlah[x.guru_wali] = (jumlah[x.guru_wali] || 0) + 1; });
    const ringkas = Object.entries(jumlah).sort((a, b) => b[1] - a[1]).map(([id, n]) => namaGuru(id) + ' (' + n + ')');
    const belum = santri.filter(x => !x.guru_wali).length;
    const simpanGW = async (ids, gid, el) => {
      if (el) el.disabled = true;
      let e = null;
      for (let i = 0; i < ids.length && !e; i += 200) e = (await d.sb.from('ag_siswa').update({ guru_wali: gid || null }).in('id', ids.slice(i, i + 200))).error;
      if (el) el.disabled = false;
      if (e) { toast('Gagal: ' + galat(e), true); return false; }
      return true;
    };
    const kartu = c.kelas.map(k => {
      const ss = santri.filter(x => x.kelas_id === k.id);
      const massal = h('select', null, opsiGuru(''));
      const btnMassal = h('button', { class: 'btn btn-garis btn-kecil', type: 'button', onclick: async () => {
        if (!ss.length) return toast('Kelas ini belum punya santri.', true);
        if (!confirm('Jadikan ' + (massal.value ? namaGuru(massal.value) : '(kosong)') + ' Guru Wali untuk ' + ss.length + ' santri ' + k.nama + '?')) return;
        if (await simpanGW(ss.map(x => x.id), massal.value, btnMassal)) { toast('Guru Wali ' + k.nama + ' disimpan.'); muatGW(); }
      } }, 'Terapkan ke semua');
      return h('div', { class: 'kur-panel' },
        h('div', { class: 'kur-baris' }, h('h2', null, k.nama), h('span', { class: 'ket' }, ss.length + ' santri · ' + ss.filter(x => !x.guru_wali).length + ' belum punya Guru Wali')),
        ss.length ? [h('div', { class: 'kur-baris', style: 'gap:8px;margin:8px 0 12px' }, h('span', { class: 'ket' }, 'Satu guru untuk semua santri kelas ini:'), massal, btnMassal),
          h('div', { class: 'tabel-wrap' }, h('table', { class: 'kur-tabel-gw' }, h('thead', null, h('tr', null, ['No', 'NIS', 'Nama santri', 'Guru Wali'].map(t => h('th', null, t)))),
            h('tbody', null, ss.map((x, i) => {
              const sel = h('select', { onchange: async () => { if (await simpanGW([x.id], sel.value, sel)) { x.guru_wali = sel.value || null; toast('Guru Wali ' + x.nama + ' disimpan.'); } else sel.value = x.guru_wali || ''; } }, opsiGuru(x.guru_wali));
              return h('tr', null, h('td', null, i + 1), h('td', null, x.nis || '-'), h('td', null, x.nama), h('td', null, sel));
            }))))]
          : h('p', { class: 'ket' }, 'Belum ada santri. Isi di tab Kelas & Wali.'));
    });
    isiWadah(
      h('div', { class: 'pesan info', style: 'margin-bottom:14px' }, 'Guru Wali membimbing santri secara pribadi (berbeda dengan wali kelas). Pembagian ini tampil di Portal Guru sebagai "Bimbingan Guru Wali". ',
        h('b', null, santri.length - belum + '/' + santri.length + ' santri sudah punya Guru Wali.'), ringkas.length ? ' ' + ringkas.join(', ') + '.' : ''),
      santri.length && d.bisa('u') ? h('div', { class: 'kur-baris', style: 'margin-bottom:14px' }, h('button', { class: 'btn btn-garis', type: 'button', onclick: () => window.DM.bagiGuruWali(santri.map(x => window.DM.ambil('santri', x.id)), guruUrut(), muatUlang) }, 'Bagi rata ke beberapa guru'), h('span', { class: 'ket' }, 'Santri dibagi sama banyak ke guru yang dicentang.')) : null,
      ...kartu.filter(Boolean));
  }
  muatGW();
  return [wadah];
}

// Bobot kehadiran: nilai tiap status absen (persen dari 1 jam hadir). Pengaturan semua mapel ada di
// ag_pengaturan.data.bobot_hadir; mapel yang diatur khusus menyimpannya di data.bobot[mapel].hadir.
// Dipakai Portal Guru untuk kolom JML dan % di rekap kehadiran.
const BOBOT_HADIR_AWAL = () => ({ H: 100, S: 0, I: 0, A: 0 });
const LBL_HADIR = [['H', 'Hadir'], ['S', 'Sakit'], ['I', 'Izin'], ['A', 'Alpa']];
const bersihHadir = (b) => { const o = BOBOT_HADIR_AWAL(); if (b) LBL_HADIR.forEach(([k]) => { const v = Number(b[k]); if (b[k] !== '' && b[k] != null && v >= 0 && v <= 100) o[k] = v; }); return o; };
const bobotHadirProgram = (c) => bersihHadir((ST.data.atur[c.prog] || {}).bobot_hadir);
const teksHadir = (b) => LBL_HADIR.map(([k]) => k + ' ' + b[k] + '%').join(' · ');
function bacaIsianHadir(isian) {
  const o = {};
  for (const [k, nama] of LBL_HADIR) { const x = Number(isian[k].value); if (isian[k].value === '' || !(x >= 0 && x <= 100)) { toast('Bobot ' + nama + ' harus 0 sampai 100%.', true); return null; } o[k] = x; }
  return o;
}
// Mode "Satu pengaturan untuk semua mapel": satu set komponen nilai + KKM + bobot kehadiran untuk seluruh
// mapel program. Tersimpan di ag_pengaturan.data.bobot_seragam (true) + data.bobot_umum {kkm, komponen} + data.bobot_hadir.
function pilihModeBobot(c) {
  const d = D(), seragam = modeSeragam(c);
  const opsi = (nilai, judul, ket) => h('label', { class: 'kur-mode' + (seragam === nilai ? ' aktif' : '') },
    h('input', { type: 'radio', name: 'mode-bobot', checked: seragam === nilai, onchange: () => { ST.modeBobot = nilai ? 'seragam' : 'mapel'; gambar(); } }),
    h('span', null, h('b', null, judul), h('small', null, ket)));
  return h('div', { class: 'kur-panel', style: 'margin-bottom:18px' },
    h('div', { class: 'kur-baris' }, h('h2', null, 'Cara pengaturan'), h('span', { class: 'ket' }, 'Tersimpan: ' + (c.atur.bobot_seragam ? 'satu pengaturan untuk semua mapel' : 'per mata pelajaran'))),
    h('div', { class: 'kur-mode-pilih' },
      opsi(true, 'Satu pengaturan untuk semua mapel', 'Satu bobot komponen nilai, satu KKM, dan satu bobot kehadiran, langsung berlaku untuk semua pelajaran ' + d.namaProgram(c.prog) + '.'),
      opsi(false, 'Atur per mata pelajaran', 'Tiap mapel boleh punya komponen nilai, KKM, dan bobot kehadiran sendiri.')),
    seragam !== !!c.atur.bobot_seragam ? h('p', { class: 'ket', style: 'margin:8px 0 0;color:var(--emas)' }, 'Belum tersimpan: klik tombol simpan di bawah untuk memakai cara ini.') : null);
}
function panelSeragam(c, daftarM) {
  const d = D();
  const umumT = c.atur.bobot_umum || {};
  // Isian awal: pengaturan tersimpan, atau komponen/KKM yang paling banyak dipakai mapel program ini
  const hitung1 = {}; daftarM.forEach(([k]) => { const j = JSON.stringify(rapiKomponen(komponenContoh(c, k))); hitung1[j] = (hitung1[j] || 0) + 1; });
  const kompUmum = Object.entries(hitung1).sort((x, y) => y[1] - x[1]).map(x => JSON.parse(x[0]))[0];
  let ks = JSON.parse(JSON.stringify(umumT.komponen && umumT.komponen.length ? umumT.komponen : kompUmum || KOMPONEN_AWAL()));
  const kkm = h('input', { type: 'number', min: 0, max: 100, value: umumT.kkm != null ? umumT.kkm : kkmTerbanyak(c, daftarM), style: 'max-width:110px', 'aria-label': 'KKM semua mapel' });
  const wadah = h('div'), jumlah = h('div', { class: 'kur-total' });
  const hitung = () => { const t = ks.reduce((n, x) => n + (Number(x.bobot) || 0), 0); const ok = Math.abs(t - 100) < 0.001; jumlah.className = 'kur-total ' + (ok ? 'ok' : 'salah'); jumlah.textContent = 'Total ' + t + '%' + (ok ? ' ✓' : ' (harus 100%)'); return ok; };
  function gambarK() {
    wadah.replaceChildren(h('div', { class: 'kur-komponen kepala' }, h('span', null, 'Komponen'), h('span', null, 'Bobot'), h('span', null, 'Kolom nilai'), h('span')), ...ks.map((x, i) => barisKomponen(x, i, ks, gambarK, hitung)));
  }
  gambarK(); hitung();
  const hb = bobotHadirProgram(c), isiH = {};
  const barisH = h('div', { class: 'kur-hadir' }, LBL_HADIR.map(([x, n]) => h('label', null, n + ' ', isiH[x] = h('input', { type: 'number', min: 0, max: 100, step: 5, value: hb[x], 'aria-label': 'Bobot ' + n }), '%')));
  const ajarBeda = c.ajar.filter(a => sidikKomponen(a.komponen) !== sidikKomponen(ks) || Number(a.kkm) !== Number(kkm.value)).length;
  const btn = h('button', { class: 'btn btn-kecil', type: 'button', onclick: async () => {
    if (!ks.length) return toast('Tambahkan minimal satu komponen nilai.', true);
    if (ks.some(x => !String(x.nama || '').trim())) return toast('Setiap komponen harus diberi nama.', true);
    if (!hitung()) return toast('Total bobot komponen harus 100%.', true);
    const nilaiKkm = Number(kkm.value);
    if (!(kkm.value !== '' && nilaiKkm >= 0 && nilaiKkm <= 100)) return toast('KKM harus 0 sampai 100.', true);
    const hadir = bacaIsianHadir(isiH); if (!hadir) return;
    if (!confirm('Terapkan satu pengaturan ini ke SEMUA mata pelajaran ' + d.namaProgram(c.prog) + ' (' + daftarM.length + ' mapel, ' + c.ajar.length + ' kelas ajar)?\n\nKomponen nilai, KKM ' + nilaiKkm + ', dan bobot kehadiran ' + teksHadir(hadir) + ' menggantikan pengaturan per mapel. Nilai yang sudah diisi guru tetap tersimpan.')) return;
    const komponen = rapiKomponen(ks);
    d.sibuk(btn, true, 'Menyimpan…');
    const data = Object.assign({}, ST.data.atur[c.prog] || ATUR_AWAL(), { bobot_seragam: true, bobot_umum: { kkm: nilaiKkm, komponen }, bobot_hadir: hadir });
    const bobot = {}; Object.entries(data.bobot || {}).forEach(([k, v]) => { bobot[k] = { mapel: v.mapel || k, kkm: nilaiKkm, komponen }; });
    daftarM.forEach(([k, nama]) => { bobot[k] = { mapel: nama, kkm: nilaiKkm, komponen }; });
    data.bobot = bobot;
    let e = (await d.sb.from('ag_pengaturan').upsert({ program: c.prog, data })).error;
    const ids = c.ajar.map(a => a.id);
    for (let i = 0; !e && i < ids.length; i += 200) e = (await d.sb.from('ag_ajar').update({ komponen, kkm: nilaiKkm }).in('id', ids.slice(i, i + 200))).error;
    d.sibuk(btn, false, 'Simpan & terapkan ke semua mapel');
    if (e) return toast('Gagal: ' + galat(e), true);
    ST.modeBobot = null;
    toast('Satu pengaturan diterapkan ke ' + daftarM.length + ' mapel (' + ids.length + ' kelas ajar) ' + d.namaProgram(c.prog) + '.'); muatUlang();
  } }, 'Simpan & terapkan ke semua mapel');
  return h('div', { class: 'kur-panel kur-bobot kur-semua' },
    h('div', { class: 'kur-baris' }, h('h2', null, 'Pengaturan semua mata pelajaran'), h('span', { class: 'ket' }, daftarM.length + ' mapel · ' + c.ajar.length + ' kelas ajar' + (c.atur.bobot_seragam && ajarBeda ? ' · ' + ajarBeda + ' belum sesuai' : ''))),
    h('p', { class: 'ket', style: 'margin:0 0 10px' }, 'Berlaku untuk semua pelajaran: ' + (daftarM.map(x => x[1]).join(', ') || 'belum ada mapel') + '. Mapel atau pembagian baru otomatis ikut pengaturan ini.'),
    h('b', null, 'Komponen nilai'), wadah,
    h('div', { class: 'kur-baris', style: 'margin-top:8px' },
      h('button', { class: 'btn btn-garis btn-kecil', type: 'button', onclick: () => { ks.push({ id: 'k' + Math.random().toString(36).slice(2, 8), nama: '', bobot: 0, kolom: 1, ket: '' }); gambarK(); hitung(); } }, '+ Komponen'),
      jumlah, h('label', { class: 'kur-kkm' }, 'KKM ', kkm)),
    h('div', { class: 'kur-hadir-mapel' }, h('b', null, 'Bobot kehadiran'), h('span', { class: 'ket' }, 'Nilai tiap status absen dibanding 1 jam hadir penuh (dipakai untuk JML dan % rekap kehadiran Portal Guru).'), barisH),
    h('div', { class: 'kur-baris', style: 'margin-top:12px;justify-content:flex-end' }, btn));
}
// Panel "Semua mata pelajaran": atur bobot kehadiran dan/atau KKM seluruh mapel program ini sekaligus.
function panelSemuaMapel(c, daftarM) {
  const d = D();
  const b = bobotHadirProgram(c);
  const contoh = h('p', { class: 'ket', style: 'margin:8px 0 0' });
  const isian = {};
  const segar = () => {
    const v = k => Math.max(0, Math.min(100, Number(isian[k].value) || 0));
    const nilai = 2 * v('H') + v('S') + v('I') + v('A');
    contoh.textContent = 'Contoh 5 jam: Hadir 2, Sakit 1, Izin 1, Alpa 1 → JML ' + (nilai / 100).toLocaleString('id-ID', { maximumFractionDigits: 2 }) + ' jam · ' + (nilai / 5).toLocaleString('id-ID', { maximumFractionDigits: 2 }) + '%';
  };
  const baris = LBL_HADIR.map(([k, nama]) => {
    isian[k] = h('input', { type: 'number', min: 0, max: 100, step: 5, value: b[k], 'aria-label': 'Bobot ' + nama, oninput: segar });
    return h('div', { class: 'kur-komponen' }, h('input', { type: 'text', value: nama, disabled: true }), h('div', { class: 'kur-persen' }, isian[k], '%'), h('span'));
  });
  segar();
  // KKM bawaan isian = KKM yang paling banyak dipakai mapel program ini
  const kkmUmum = kkmTerbanyak(c, daftarM);
  const kkm = h('input', { type: 'number', min: 0, max: 100, value: kkmUmum, style: 'max-width:110px', 'aria-label': 'KKM semua mapel' });
  const kkmBeda = daftarM.filter(([k]) => { const t = c.atur.bobot[k]; return c.ajar.some(a => kunciMapel(a.mapel) === k && Number(a.kkm) !== Number(kkmUmum)) || (t && Number(t.kkm) !== Number(kkmUmum)); }).length;
  const khusus = daftarM.filter(([k]) => c.atur.bobot[k] && c.atur.bobot[k].hadir).map(x => x[1]);
  const cH = h('input', { type: 'checkbox', checked: true }), cK = h('input', { type: 'checkbox', checked: true });
  const btn = h('button', { class: 'btn btn-kecil', type: 'button', onclick: async () => {
    const terapH = cH.checked, terapK = cK.checked;
    if (!terapH && !terapK) return toast('Centang bobot kehadiran dan/atau KKM yang mau diterapkan.', true);
    let hadir = null;
    if (terapH) { hadir = bacaIsianHadir(isian); if (!hadir) return; }
    const nilaiKkm = Number(kkm.value);
    if (terapK && !(kkm.value !== '' && nilaiKkm >= 0 && nilaiKkm <= 100)) return toast('KKM harus 0 sampai 100.', true);
    if (terapK && !daftarM.length) return toast('Belum ada mata pelajaran. Bagikan mata pelajaran ke guru terlebih dahulu.', true);
    const apa = [terapH ? 'bobot kehadiran ' + teksHadir(hadir) : '', terapK ? 'KKM ' + nilaiKkm : ''].filter(Boolean).join(' dan ');
    if (!confirm('Terapkan ' + apa + ' ke SEMUA mata pelajaran ' + d.namaProgram(c.prog) + ' (' + daftarM.length + ' mapel, ' + c.ajar.length + ' kelas ajar)?' + (terapH && khusus.length ? '\n\nBobot kehadiran khusus di ' + khusus.join(', ') + ' akan diganti.' : ''))) return;
    d.sibuk(btn, true, 'Menyimpan…');
    const data = Object.assign({}, ST.data.atur[c.prog] || ATUR_AWAL(), { bobot_seragam: false });
    const bobot = {}; Object.entries(data.bobot || {}).forEach(([k, v]) => { bobot[k] = Object.assign({}, v); });
    if (terapH) { data.bobot_hadir = hadir; Object.values(bobot).forEach(v => { delete v.hadir; }); }
    if (terapK) daftarM.forEach(([k, nama]) => {
      if (bobot[k]) bobot[k].kkm = nilaiKkm;
      else bobot[k] = { mapel: nama, kkm: nilaiKkm, komponen: JSON.parse(JSON.stringify(komponenContoh(c, k))) };
    });
    data.bobot = bobot;
    let e = (await d.sb.from('ag_pengaturan').upsert({ program: c.prog, data })).error;
    const ids = c.ajar.map(a => a.id);
    for (let i = 0; terapK && !e && i < ids.length; i += 200) e = (await d.sb.from('ag_ajar').update({ kkm: nilaiKkm }).in('id', ids.slice(i, i + 200))).error;
    d.sibuk(btn, false, 'Terapkan ke semua mapel');
    if (e) return toast('Gagal: ' + galat(e), true);
    toast('Diterapkan ke semua mapel ' + d.namaProgram(c.prog) + ': ' + apa + '.'); muatUlang();
  } }, 'Terapkan ke semua mapel');
  return h('div', { class: 'kur-panel kur-bobot kur-semua', style: 'margin-bottom:18px' },
    h('div', { class: 'kur-baris' }, h('h2', null, 'Semua Mata Pelajaran'), h('span', { class: 'ket' }, daftarM.length + ' mapel · ' + c.ajar.length + ' kelas ajar ' + d.namaProgram(c.prog))),
    h('p', { class: 'ket', style: 'margin:0 0 10px' }, 'Atur bobot kehadiran dan KKM untuk seluruh mapel sekaligus. Bobot kehadiran = nilai tiap status absen dibanding 1 jam hadir penuh (contoh: Sakit 50% berarti 1 jam sakit dihitung setengah jam hadir), dipakai untuk kolom JML dan % di rekap kehadiran Portal Guru. Mapel yang perlu berbeda bisa diatur di kartunya masing-masing.'),
    h('label', { class: 'kur-cek', style: 'margin-bottom:8px;align-self:flex-start;display:inline-flex' }, cH, h('b', null, ' Bobot kehadiran')), baris, contoh,
    khusus.length ? h('p', { class: 'ket', style: 'margin:6px 0 0' }, 'Mapel dengan bobot kehadiran khusus: ' + khusus.join(', ') + '.') : null,
    h('div', { class: 'kur-baris', style: 'margin-top:12px' },
      h('label', { class: 'kur-cek' }, cK, h('b', null, ' KKM semua mapel')), kkm,
      kkmBeda ? h('span', { class: 'ket' }, kkmBeda + ' mapel saat ini memakai KKM lain') : null),
    h('div', { class: 'kur-baris', style: 'margin-top:12px' },
      h('button', { class: 'btn btn-garis btn-kecil', type: 'button', onclick: () => { const a = BOBOT_HADIR_AWAL(); LBL_HADIR.forEach(([k]) => { isian[k].value = a[k]; }); segar(); } }, 'Kembalikan bawaan'), btn));
}

window.halamanKurikulum = halaman;
})();
