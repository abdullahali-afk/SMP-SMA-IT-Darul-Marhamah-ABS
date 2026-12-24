/* Level dan akun: siapa boleh membuka halaman apa, melakukan apa, dan untuk santri yang mana.
 * Izin disimpan per halaman sebagai huruf: l lihat, t tambah, u ubah, h hapus, s setujui, x unduh & cetak.
 * Catatan: di versi percobaan ini aturan hanya berlaku di tampilan. Saat dionlinekan,
 * aturan yang sama wajib dipasang juga di database (RLS), karena tampilan bisa dilewati.
 */
(function (DM) {
  'use strict';
  const { S, semua, ambil } = DM;
  DM.AKSI = [['l', 'Lihat'], ['t', 'Tambah'], ['u', 'Ubah'], ['h', 'Hapus'], ['s', 'Setujui'], ['x', 'Unduh & cetak']];
  const KHUSUS = { capaian: 'lux', 'rekap-halaqah': 'lx', nilai: 'lu', rapor: 'lx', 'peringkat-poin': 'lx', mutabaah: 'lu', kamar: 'ltu', infaq: 'lux', 'absen-pegawai': 'lux', 'stok-dapur': 'lu', 'papan-ppdb': 'lu', kalender: 'l', akun: 'ltuh', riwayat: 'l' };
  const HANYA_UTAMA = ['level', 'cadangan'];
  // Aksi yang memang ada di sebuah halaman
  DM.aksiHalaman = p => HANYA_UTAMA.includes(p) ? '' : KHUSUS[p] || (p.startsWith('setoran-') ? 'lu' : DM.T[p] ? 'ltuh' + (DM.T[p].alur ? 's' : '') + 'x' : '');
  const HALAMAN = [].concat(...DM.MENU.map(m => m.isi.map(i => i[0])));
  const rapikan = (p, a) => { const o = DM.AKSI.map(x => x[0]).filter(x => (a || '').includes(x) && DM.aksiHalaman(p).includes(x)).join(''); return o && !o.includes('l') ? 'l' + o : o; };
  DM.rapikanAksi = rapikan;

  /* ---------- Level bawaan ---------- */
  const semuaAksi = 'ltuhsx';
  const level = (id, nama, ket, per) => {
    const akses = {}; for (const k in per || {}) { const g = DM.MENU.find(m => m.id === k); if (g) g.isi.forEach(i => { const a = rapikan(i[0], per[k]); if (a) akses[i[0]] = a; }); }
    for (const k in per || {}) if (HALAMAN.includes(k.replace('#', '')) && k[0] === '#') akses[k.slice(1)] = rapikan(k.slice(1), per[k]);
    return { id, nama, ket, akses };
  };
  const A = semuaAksi, urusan = { santri: A, tahfidz: A, akademik: A, bahasa: A, asrama: A, kesehatan: A, bk: A, keuangan: A, pegawai: A, sarpras: A, ppdb: A, kegiatan: A, alumni: A };
  DM.levelAwal = () => [
    Object.assign(level('utama', 'Admin Utama', 'Akses penuh, termasuk level, akun, dan cadangan data.'), { penuh: true, tetap: true }),
    level('admin-program', 'Admin Program', 'Mengelola semua urusan dalam programnya, dan akun di bawahnya.', Object.assign({}, urusan, { '#akun': 'ltuh', '#riwayat': 'l' })),
    level('kepala', 'Kepala Sekolah', 'Melihat semua laporan dan menyetujui pengajuan.', { santri: 'lx', tahfidz: 'lx', akademik: 'lx', bahasa: 'lx', asrama: 'lsx', kesehatan: 'l', keuangan: 'lx', pegawai: 'lsx', sarpras: 'lsx', ppdb: 'lx', kegiatan: A, alumni: 'lx' }),
    level('musyrifah', 'Musyrifah Tahfidz', 'Mengisi setoran dan target halaqah.', { santri: 'l', tahfidz: 'ltux', bahasa: 'ltu', '#kalender': 'l' }),
    level('asrama', 'Musyrifah Asrama', 'Izin, poin, kamar, dan kegiatan harian asrama.', { santri: 'l', asrama: 'ltux', kesehatan: 'l', '#kalender': 'l' }),
    level('guru', 'Guru', 'Mengisi nilai dan dokumentasi pembelajaran.', { santri: 'l', akademik: 'ltux', '#kalender': 'l', '#mapel': 'l' }),
    level('bendahara', 'Bendahara', 'Tagihan, pembayaran, dan kas.', { santri: 'l', keuangan: A, sarpras: 'ltux', '#kalender': 'l' }),
    level('uks', 'Petugas UKS', 'Kunjungan UKS dan persediaan obat.', { santri: 'l', kesehatan: A, '#kalender': 'l' }),
    level('konselor', 'Konselor', 'Konseling dan perkembangan karakter.', { santri: 'l', bk: A, '#poin': 'l', '#kalender': 'l' }),
    Object.assign(level('wali', 'Wali Santri', 'Hanya melihat data anaknya sendiri dan mengajukan izin.'), { wali: true, tetap: true })
  ];
  // Melengkapi data lama atau data kosong supaya selalu ada satu Admin Utama yang aktif
  DM.siapkan = function (d) {
    d.tabel = d.tabel || {}; d.catatan = d.catatan || []; delete d.akses;
    const L = d.tabel.level = d.tabel.level || DM.levelAwal(), U = d.tabel.akun = d.tabel.akun || [];
    for (const t of DM.levelAwal().filter(x => x.tetap)) if (!L.some(x => x.id === t.id)) L.unshift(t);
    if (!U.some(a => a.level === 'utama' && a.aktif)) U.unshift({ id: 'akun-utama' + (U.some(a => a.id === 'akun-utama') ? DM.id() : ''), nama: 'Admin Utama', masuk: 'admin', level: 'utama', aktif: true });
    if (U.length === 1 && !d.kosong && (d.tabel.pegawai || []).length) {
      const pg = d.tabel.pegawai, cari = j => pg.find(p => p.jabatan === j), sn = d.tabel.santri || [];
      const tambah = (jab, level, o) => { const p = cari(jab); if (p) U.push(Object.assign({ id: 'akun-' + level, nama: p.nama, masuk: level, level, pegawai: p.id, aktif: true }, o)); };
      U.push({ id: 'akun-takhassus', nama: 'Admin Takhassus', masuk: 'admin.takhassus', level: 'admin-program', prog: 'Takhassus', aktif: true }, { id: 'akun-tahfizh', nama: 'Admin Tahfizh', masuk: 'admin.tahfizh', level: 'admin-program', prog: 'Tahfizh', aktif: true });
      tambah('Kepala Sekolah', 'kepala'); tambah('Musyrifah Tahfidz', 'musyrifah', { milik: true }); tambah('Musyrifah Asrama', 'asrama'); tambah('Guru', 'guru'); tambah('Bendahara', 'bendahara'); tambah('Petugas UKS', 'uks'); tambah('Konselor', 'konselor');
      if (sn[0]) U.push({ id: 'akun-wali', nama: sn[0].wali || 'Wali contoh', masuk: 'wali', level: 'wali', anak: [sn[0].id], aktif: true });
    }
    return d;
  };

  /* ---------- Siapa yang sedang masuk dan apa haknya ---------- */
  DM.akun = () => { let a = ambil('akun', S.akun); if (!a || !a.aktif) { a = semua('akun').find(x => x.aktif && x.level === 'utama'); S.akun = a.id; } return a; };
  DM.levelDari = a => ambil('level', a.level) || { nama: 'Tanpa level', akses: {} };
  DM.isWali = () => !!DM.levelDari(DM.akun()).wali;
  // Akses khusus akun menggantikan izin level untuk halaman itu saja
  // Halaman ini mengikuti izin Data santri: menambah butuh izin tambah, membagi butuh izin ubah
  const TURUNAN = { 'tambah-santri': 't', 'bagi-kelas': 'u', 'bagi-halaqah': 'u' };
  DM.izin = (a, p) => { if (TURUNAN[p]) return DM.izin(a, 'santri').includes(TURUNAN[p]) ? 'l' : ''; const L = DM.levelDari(a); return L.penuh ? (HANYA_UTAMA.includes(p) ? 'l' : DM.aksiHalaman(p)) : L.wali || HANYA_UTAMA.includes(p) ? '' : a.khusus && a.khusus[p] != null ? a.khusus[p] : L.akses[p] || ''; };
  DM.boleh = (p, x) => DM.izin(DM.akun(), p).includes(x || 'l');
  DM.salahSatu = (...p) => p.some(x => DM.boleh(x));
  DM.penuh = a => !!DM.levelDari(a || DM.akun()).penuh;

  /* ---------- Cakupan data ---------- */
  DM.cocok = function (o, t) {
    const a = DM.akun(); for (const [k, f] of [['program', 'prog'], ['jenjang', 'jenjang']]) if (o[k] && ((a[f] && o[k] !== a[f]) || (S[f] && o[k] !== S[f]))) return false;
    if (!a.milik) return true; const p = a.pegawai, punya = (tb, i, k) => { const r = ambil(tb, i); return !!r && r[k] === p; };
    if (t === 'santri') return punya('halaqah', o.halaqah, 'guru') || punya('kelas', o.kelas, 'wali') || punya('kamar', o.kamar, 'musyrifah');
    return t === 'halaqah' ? o.guru === p : t === 'kelas' ? o.wali === p : t === 'kamar' ? o.musyrifah === p : true;
  };
  DM.dalam = (r, t) => { const s = r.santri && ambil('santri', r.santri); return s ? DM.cocok(s, 'santri') : DM.cocok(r, t); };
  DM.milikku = t => semua(t).filter(r => DM.dalam(r, t));
  DM.santri = f => semua('santri').filter(s => s.status === 'Aktif' && DM.cocok(s, 'santri') && (!f || f(s))).sort(DM.urutNama);

  /* ---------- Batas mengelola akun: tidak boleh memberi lebih dari yang dimiliki ---------- */
  DM.dalamHakku = function (a) {
    const aku = DM.akun(); if (DM.penuh(aku)) return true; if (DM.penuh(a)) return false;
    if ((aku.prog && a.prog !== aku.prog) || (aku.jenjang && a.jenjang !== aku.jenjang)) return false;
    if (aku.milik && !(a.milik && a.pegawai === aku.pegawai) && !DM.levelDari(a).wali) return false;
    if (DM.levelDari(a).wali) return (a.anak || []).every(i => { const s = ambil('santri', i); return s && (!aku.prog || s.program === aku.prog) && (!aku.jenjang || s.jenjang === aku.jenjang) && (!aku.milik || DM.cocok(s, 'santri')); });
    return HALAMAN.every(p => [...DM.izin(a, p)].every(x => DM.izin(aku, p).includes(x)));
  };
})(window.DM);
