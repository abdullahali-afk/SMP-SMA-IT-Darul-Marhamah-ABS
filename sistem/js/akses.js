/* Level dan akun: siapa boleh membuka halaman apa, melakukan apa, dan untuk santri yang mana.
 * Izin disimpan per halaman sebagai huruf: l lihat, t tambah, u ubah, h hapus, s setujui, x unduh & cetak.
 * Catatan: di versi percobaan ini aturan hanya berlaku di tampilan. Saat dionlinekan,
 * aturan yang sama wajib dipasang juga di database (RLS), karena tampilan bisa dilewati.
 */
(function (DM) {
  'use strict';
  const { S, semua, ambil } = DM;
  DM.AKSI = [['l', 'Lihat'], ['t', 'Tambah'], ['u', 'Ubah'], ['h', 'Hapus'], ['s', 'Setujui'], ['x', 'Unduh & cetak']];
  const KHUSUS = { capaian: 'lux', 'absen-halaqah': 'lu', 'rekap-halaqah': 'lx', jadwal: 'lx', hadir: 'lux', rps: 'lu', nilai: 'lux', ujian: 'l', rapor: 'lx', 'guru-wali': 'lx', 'pantau-guru': 'lx', ajar: 'ltuhx', mapel: 'ltuh', 'susun-jadwal': 'lux', 'kelas-wali': 'ltuhx', 'bagi-wali': 'lu', 'jam-ajar': 'lu', 'guru-ajar': 'ltuh', 'atur-nilai': 'lu', 'peringkat-poin': 'lx', mutabaah: 'lu', kamar: 'ltu', infaq: 'lux', 'absen-pegawai': 'lux', 'stok-dapur': 'lu', 'papan-ppdb': 'lu', kalender: 'l', akun: 'ltuh', riwayat: 'l' };
  const HANYA_UTAMA = ['level', 'cadangan', 'sambungan'];
  // Aksi yang memang ada di sebuah halaman
  DM.aksiHalaman = p => HANYA_UTAMA.includes(p) ? '' : KHUSUS[p] || (p.startsWith('setoran-') ? 'lu' : DM.T[p] ? 'ltuh' + (DM.T[p].alur ? 's' : '') + 'x' : '');
  const HALAMAN = [].concat(...DM.MENU.map(m => m.isi.map(i => i[0])));
  const rapikan = (p, a) => { const o = DM.AKSI.map(x => x[0]).filter(x => (a || '').includes(x) && DM.aksiHalaman(p).includes(x)).join(''); return o && !o.includes('l') ? 'l' + o : o; };
  DM.rapikanAksi = rapikan;

  /* ---------- Level bawaan ---------- */
  const semuaAksi = 'ltuhsx';
  const level = (id, nama, ket, per) => {
    const akses = {}; for (const k in per || {}) { const g = DM.KELOMPOK_IZIN.find(m => m.id === k); if (g) g.isi.forEach(i => { const a = rapikan(i[0], per[k]); if (a) akses[i[0]] = a; }); }
    for (const k in per || {}) if (HALAMAN.includes(k.replace('#', '')) && k[0] === '#') akses[k.slice(1)] = rapikan(k.slice(1), per[k]);
    return { id, nama, ket, akses };
  };
  const A = semuaAksi, urusan = { santri: A, tahfidz: A, akademik: A, kurikulum: A, bahasa: A, asrama: A, kesehatan: A, bk: A, keuangan: A, pegawai: A, sarpras: A, ppdb: A, kegiatan: A, alumni: A };
  DM.levelAwal = () => [
    Object.assign(level('utama', 'Admin Utama', 'Akses penuh, termasuk level, akun, dan cadangan data.'), { penuh: true, tetap: true }),
    level('admin-program', 'Admin Program', 'Mengelola semua urusan dalam programnya, dan akun di bawahnya.', Object.assign({}, urusan, { '#akun': 'ltuh', '#riwayat': 'l' })),
    level('kepala', 'Kepala Sekolah', 'Melihat semua laporan dan menyetujui pengajuan.', { santri: 'lx', tahfidz: 'lx', akademik: 'lx', kurikulum: 'lx', bahasa: 'lx', asrama: 'lsx', kesehatan: 'l', keuangan: 'lx', pegawai: 'lsx', sarpras: 'lsx', ppdb: 'lx', kegiatan: A, alumni: 'lx' }),
    level('wakasek-kurikulum', 'Wakasek Kurikulum & Tahfizh', 'Mengelola akademik, kurikulum, jadwal, tahfidz, dan bahasa, termasuk membagi kelas dan halaqah.', { santri: 'lux', tahfidz: A, akademik: A, kurikulum: A, bahasa: A, kegiatan: 'ltuhx', '#kelas': 'ltuhx', '#halaqah': 'ltuhx', '#pegawai': 'l' }),
    level('wakasek-umum', 'Wakasek Umum', 'Mengelola kepegawaian, sarana prasarana, dapur, kegiatan, dan alumni. Keuangan dan PPDB hanya melihat.', { santri: 'l', pegawai: A, sarpras: A, kegiatan: A, alumni: A, keuangan: 'lx', ppdb: 'lx' }),
    level('wakasek-kesantrian', 'Wakasek Kesantrian', 'Mengelola asrama, perizinan, poin, kesehatan, konseling, ekstrakurikuler, dan data santri. Tahfidz dan bahasa hanya melihat.', { santri: 'lux', asrama: A, kesehatan: A, bk: A, kegiatan: 'ltuhx', tahfidz: 'lx', bahasa: 'lx', '#kelas': 'l', '#halaqah': 'l', '#ekskul': A, '#anggota_ekskul': A, '#dokumentasi': A }),
    level('musyrifah', 'Musyrifah Tahfidz', 'Mengisi setoran dan target halaqah.', { santri: 'l', tahfidz: 'ltux', bahasa: 'ltu', '#kalender': 'l' }),
    level('asrama', 'Musyrifah Asrama', 'Izin, poin, kamar, dan kegiatan harian asrama.', { santri: 'l', asrama: 'ltux', kesehatan: 'l', '#kalender': 'l' }),
    level('kurikulum', 'Bidang Kurikulum', 'Pembagian mengajar, jadwal, aturan nilai, dan pemantauan guru.', { santri: 'l', akademik: A, kurikulum: A, '#pegawai': 'l', '#agenda': 'ltuhx', '#kalender': 'l' }),
    level('guru', 'Guru', 'Mengisi RPS, daftar hadir, dan nilai kelas yang diajarnya sendiri.', { santri: 'l', akademik: 'ltuhx', '#kalender': 'l', '#jadwal': 'lx', '#ekskul': 'l', '#anggota_ekskul': 'ltux', '#dokumentasi': 'ltux' }),
    level('bendahara', 'Bendahara', 'Tagihan, pembayaran, dan kas.', { santri: 'l', keuangan: A, sarpras: 'ltux', '#kalender': 'l' }),
    level('ppdb', 'Panitia PPDB', 'Seleksi pendaftar, nilai tes, dan pengumuman kelulusan.', { ppdb: 'ltux', '#kalender': 'l' }),
    level('uks', 'Petugas UKS', 'Kunjungan UKS dan persediaan obat.', { santri: 'l', kesehatan: A, '#kalender': 'l' }),
    level('konselor', 'Konselor', 'Konseling dan perkembangan karakter.', { santri: 'l', bk: A, '#poin': 'l', '#kalender': 'l' }),
    Object.assign(level('wali', 'Wali Santri', 'Hanya melihat data anaknya sendiri dan mengajukan izin.'), { wali: true, tetap: true })
  ];
  // Melengkapi data lama atau data kosong supaya selalu ada satu Admin Utama yang aktif
  // Data dari versi sebelum menu Akademik digabung: beri izin yang setara untuk halaman barunya
  function lengkapiIzin(L) {
    const awal = DM.levelAwal(), baru = [].concat(...['akademik', 'kurikulum'].map(g => DM.KELOMPOK_IZIN.find(m => m.id === g).isi.map(i => i[0])));
    for (const l of L) { if (l.penuh || l.wali || !l.akses) continue; const b = awal.find(x => x.id === l.id), n = l.akses.nilai || '', k = l.akses.mapel || '';
      for (const p of baru) if (l.akses[p] == null) { const a = b ? b.akses[p] || '' : ['ajar', 'guru-wali', 'pantau-guru', 'jadwal'].includes(p) ? rapikan(p, k.includes('u') ? A : n || k ? (p === 'jadwal' ? 'l' : '') : '') : ['hadir', 'rps', 'tugas', 'soal', 'dokumen', 'ujian'].includes(p) ? rapikan(p, n.includes('u') ? A : n) : ''; if (a) l.akses[p] = a; } }
    if (!L.some(l => l.id === 'kurikulum' || l.nama === 'Bidang Kurikulum')) L.push(awal.find(l => l.id === 'kurikulum'));
  }
  // Data dari versi sebelum menu Kurikulum & Jadwal ada: izinnya mengikuti halaman lama yang setara
  const DARI = { 'susun-jadwal': 'jadwal', 'kelas-wali': 'ajar', 'bagi-wali': 'guru-wali', 'jam-ajar': 'atur-akademik', 'guru-ajar': 'ajar', 'atur-nilai': 'atur-akademik' };
  function izinKurikulum(d) {
    const awal = DM.levelAwal(); for (const l of d.tabel.level) { if (l.penuh || l.wali || !l.akses) continue; const b = awal.find(x => x.id === l.id), lama = Object.assign({}, l.akses); for (const p in DARI) if (l.akses[p] == null) { const a = b ? b.akses[p] || '' : rapikan(p, (lama[DARI[p]] || '').includes('u') ? A : ''); if (a) l.akses[p] = a; } if (l.id === 'guru') { delete l.akses.ajar; delete l.akses.mapel; } }
    for (const a of d.tabel.akun || []) if (a.khusus) for (const p in DARI) if (a.khusus[DARI[p]] != null && a.khusus[p] == null) a.khusus[p] = rapikan(p, a.khusus[DARI[p]].includes('u') ? A : '');
    for (const o of d.tabel.level.map(l => l.akses).concat((d.tabel.akun || []).map(a => a.khusus))) if (o) { delete o['atur-akademik']; for (const p in o) o[p] = rapikan(p, o[p]); }
  }
  // Data dari versi sebelum absensi halaqah punya halaman sendiri: izinnya mengikuti izin mengisi setoran atau melihat rekap
  function izinAbsen(d) {
    for (const o of d.tabel.level.filter(l => !l.penuh && !l.wali).map(l => l.akses).concat((d.tabel.akun || []).map(a => a.khusus))) if (o && o['absen-halaqah'] == null) { const z = o['setoran-ziyadah'], r = o['rekap-halaqah']; if ((z || '').includes('u')) o['absen-halaqah'] = 'lu'; else if (z || r) o['absen-halaqah'] = 'l'; else if (z === '') o['absen-halaqah'] = ''; }
  }
  // Data yang sudah ada menerima level Wakasek satu kali saja: yang kemudian dihapus tidak muncul lagi, yang sudah dibuat sendiri tidak didobel
  function tambahWakasek(L) {
    const rapi = t => String(t).toLowerCase().replace(/&/g, 'dan').replace(/[^a-z]/g, ''), baru = DM.levelAwal().filter(x => x.id.startsWith('wakasek-') && !L.some(l => l.id === x.id || rapi(l.nama) === rapi(x.nama))), i = L.findIndex(l => l.id === 'kepala');
    L.splice(i < 0 ? L.length : i + 1, 0, ...baru);
  }
  // Izin unduh nilai baru ada sejak menu Akademik digabung. Data dari versi sebelumnya belum punya, sehingga Admin Program dianggap
  // haknya kurang dan level yang memuat izin itu (Wakasek Kurikulum & Tahfizh, Bidang Kurikulum) hilang dari pilihannya.
  function izinUnduhNilai(L) {
    const di = id => L.findIndex(l => l.id === id), dariLama = di('kurikulum') > di('wali'), awal = DM.levelAwal();
    for (const l of L) { if (l.penuh || l.wali || !l.akses || !l.akses.nilai || !(dariLama || l.id === 'admin-program')) continue; const b = awal.find(x => x.id === l.id); if (b ? (b.akses.nilai || '').includes('x') : l.akses.nilai.includes('u')) l.akses.nilai = rapikan('nilai', l.akses.nilai + 'x'); }
    if (dariLama && di('ppdb') < 0) L.splice(di('uks') < 0 ? L.length : di('uks'), 0, awal.find(l => l.id === 'ppdb'));
  }
  DM.siapkan = function (d) {
    d.tabel = d.tabel || {}; d.catatan = d.catatan || []; delete d.akses; if (d.tabel.level && !d.akademik) lengkapiIzin(d.tabel.level); if (d.tabel.level && !(d.akademik > 1)) izinKurikulum(d); d.akademik = 2; if (d.tabel.level && !d.absenHalaqah) izinAbsen(d); d.absenHalaqah = 1; if (d.tabel.level && !d.wakasek) tambahWakasek(d.tabel.level); if (d.tabel.level && !(d.wakasek > 1)) izinUnduhNilai(d.tabel.level); d.wakasek = 2; DM.siapkanAkademik(d); DM.petaSambung.pisahMapel(d.tabel);
    const L = d.tabel.level = d.tabel.level || DM.levelAwal(), U = d.tabel.akun = d.tabel.akun || [];
    for (const t of DM.levelAwal().filter(x => x.tetap)) if (!L.some(x => x.id === t.id)) L.unshift(t);
    if (!U.some(a => a.level === 'utama' && a.aktif)) U.unshift({ id: 'akun-utama' + (U.some(a => a.id === 'akun-utama') ? DM.id() : ''), nama: 'Admin Utama', masuk: 'admin', level: 'utama', aktif: true });
    if (U.length === 1 && !d.kosong && (d.tabel.pegawai || []).length) {
      const pg = d.tabel.pegawai, cari = j => pg.find(p => p.jabatan === j), sn = d.tabel.santri || [];
      const tambah = (jab, level, o) => { const p = cari(jab); if (p) U.push(Object.assign({ id: 'akun-' + level, nama: p.nama, masuk: level, level, pegawai: p.id, aktif: true }, o)); };
      U.push({ id: 'akun-takhassus', nama: 'Admin Takhassus', masuk: 'admin.takhassus', level: 'admin-program', prog: 'Takhassus', aktif: true }, { id: 'akun-tahfizh', nama: 'Admin Tahfizh', masuk: 'admin.tahfizh', level: 'admin-program', prog: 'Tahfizh', aktif: true });
      tambah('Kepala Sekolah', 'kepala'); tambah('Musyrifah Tahfidz', 'musyrifah', { milik: true }); tambah('Musyrifah Asrama', 'asrama'); tambah('Guru', 'guru'); U.push({ id: 'akun-kurikulum', nama: 'Bidang Kurikulum', masuk: 'kurikulum', level: 'kurikulum', aktif: true }); tambah('Bendahara', 'bendahara'); tambah('Petugas UKS', 'uks'); tambah('Konselor', 'konselor');
      if (sn[0]) U.push({ id: 'akun-wali', nama: sn[0].wali || 'Wali contoh', masuk: 'wali', level: 'wali', anak: [sn[0].id], aktif: true });
    }
    return d;
  };

  /* ---------- Siapa yang sedang masuk dan apa haknya ---------- */
  DM.akun = () => { let a = ambil('akun', S.akun); if (!a || !a.aktif) { a = semua('akun').find(x => x.aktif && x.level === 'utama'); S.akun = a.id; } return a; };
  DM.levelDari = a => ambil('level', a.level) || { nama: 'Tanpa level', akses: {} };
  DM.isWali = () => !!DM.levelDari(DM.akun()).wali;
  // Akses khusus akun menggantikan izin level untuk halaman itu saja
  // Halaman ini mengikuti izin Data santri: menambah butuh izin tambah, membagi dan mengisi nomor WA butuh izin ubah
  const TURUNAN = { 'tambah-santri': 't', 'nomor-wa': 'u', 'bagi-kelas': 'u', 'bagi-halaqah': 'u' };
  DM.izin = (a, p) => { if (p === 'sambungan' && ((DM.daring && DM.daring()) || a.masuk === 'portal')) return 'l'; if (TURUNAN[p]) return DM.izin(a, 'santri').includes(TURUNAN[p]) ? 'l' : ''; const L = DM.levelDari(a); return L.penuh ? (HANYA_UTAMA.includes(p) ? 'l' : DM.aksiHalaman(p)) : L.wali || HANYA_UTAMA.includes(p) ? '' : a.khusus && a.khusus[p] != null ? a.khusus[p] : L.akses[p] || ''; };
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
  // Baris yang tidak menyebut programnya sendiri mengikuti program kelas, halaqah, mapel, atau pegawai yang disebutnya
  const RUJUK = ['kelas', 'halaqah', 'kamar', 'mapel', 'ekskul'];
  const rujukanDalam = (r, t) => ((DM.T[t] || {}).kolom || []).every(k => { if (k.j !== 'ref' || !r[k.k] || !(RUJUK.includes(k.p) || k.k === 'pegawai')) return true; const o = ambil(k.p, r[k.k]); return o ? DM.cocok(o) : !DM.akun().prog; });
  DM.dalam = (r, t) => {
    if (t === 'ajar') return DM.ajarDalam(r);
    if ((DM.T[t] || {}).milikGuru) return r.ajar ? DM.ajarDalam(ambil('ajar', r.ajar)) : (DM.semuaGuru() || (!!DM.akun().pegawai && r.guru === DM.akun().pegawai)) && rujukanDalam(r, t);
    const s = r.santri && ambil('santri', r.santri); if (r.santri && !s && DM.akun().prog) return false; return s ? DM.cocok(s, 'santri') : DM.cocok(r, t) && rujukanDalam(r, t);
  };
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
