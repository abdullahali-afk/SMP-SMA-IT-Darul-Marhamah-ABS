/* Aturan akademik bersama, mengikuti Portal Guru dan Bidang Kurikulum:
 *   ajar      = satu guru, satu mapel, satu kelas, satu semester. Jadwal, RPS, hadir, dan nilai menempel di sini.
 *   pertemuan = satu pekan. hadir = { id santri: "HHS-" (satu huruf per jam), _tgl: [tanggal tiap jam] }
 *   nilai     = { id santri: { k1, k2, k3_1.., _desk } }; kelas K13 memakai c3_1.., c4_1.., c3_pts, c3_pas, sikap
 * Nama dan bentuk isinya sama dengan tabel ag_* Portal Guru supaya mudah disambungkan nanti.
 */
(function (DM) {
  'use strict';
  const { semua, ambil, simpan, pad } = DM;
  const HARI = DM.HARI_KE = ['', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu', 'Ahad'];
  DM.hariKe = s => DM.keTgl(s).getDay() || 7;
  const menit = t => { const m = /^(\d{1,2}):(\d{2})/.exec(t || ''); return m ? +m[1] * 60 + +m[2] : 0; }, teksM = m => pad(Math.floor(m / 60) % 24) + ':' + pad(m % 60);
  DM.menit = menit;
  const ROMAWI = { VII: 7, VIII: 8, IX: 9, X: 10, XI: 11, XII: 12 };
  DM.TINGKAT = Object.keys(ROMAWI);
  DM.tingkat = o => { const a = ((o && o.nama) || '').toUpperCase().match(/\b(XII|XI|X|IX|VIII|VII|1[0-2]|[7-9])\b/); return a ? ROMAWI[a[1]] || +a[1] : 0; };
  DM.urutKelas = (a, b) => DM.tingkat(a) - DM.tingkat(b) || DM.urutNama(a, b);

  /* ---------- Pengaturan ---------- */
  DM.periodeKini = () => { const d = new Date(), y = d.getFullYear(); return d.getMonth() >= 6 ? y + '/' + (y + 1) + ' Ganjil' : (y - 1) + '/' + y + ' Genap'; };
  DM.periode = () => (ambil('atur_akademik', 'umum') || {}).periode || DM.periodeKini();
  const KOMPONEN = () => [{ id: 'k1', nama: 'Keaktifan & sikap', bobot: 15, kolom: 1 }, { id: 'k2', nama: 'Praktik / proyek', bobot: 15, kolom: 1 }, { id: 'k3', nama: 'Tugas & harian', bobot: 20, kolom: 6 }, { id: 'k4', nama: 'PTS', bobot: 20, kolom: 1 }, { id: 'k5', nama: 'PAS', bobot: 30, kolom: 1 }];
  const BAWAAN = () => ({
    hari: [1, 2, 3, 4, 5, 6], pekan: {}, komponen: KOMPONEN(), komponenMapel: {}, hadir: { H: 100, S: 0, I: 0, A: 0 }, k13: {},
    predikat: [{ huruf: 'A', min: 90 }, { huruf: 'B', min: 80 }, { huruf: 'C', min: 70 }, { huruf: 'D', min: 60 }, { huruf: 'E', min: 0 }],
    jam: { SMP: { mulai: '07:30', lama: 40, jml: 8, jeda: [{ s: 3, m: 15 }, { s: 6, m: 60 }], jmlHari: { 5: 5 }, mulaiHari: {} }, SMA: { mulai: '07:30', lama: 45, jml: 7, jeda: [{ s: 3, m: 15 }, { s: 5, m: 60 }], jmlHari: { 5: 5 }, mulaiHari: {} } }
  });
  // Selalu salinan, jadi aman diubah lalu disimpan lewat DM.simpanAtur
  DM.atur = p => Object.assign(BAWAAN(), JSON.parse(JSON.stringify(ambil('atur_akademik', p) || {})));
  DM.simpanAtur = (p, o) => simpan('atur_akademik', Object.assign({ id: p }, o));
  DM.pekan = p => +DM.atur(p).pekan[DM.periode()] || 16;
  const kelasA = a => ambil('kelas', a.kelas) || {}, mapelA = a => ambil('mapel', a.mapel) || {};
  // Daftar jam pelajaran pada satu hari: [{ mulai, selesai }]
  DM.jamHari = function (prog, jenjang, h, atur) {
    const t = (atur || DM.atur(prog)).jam[jenjang || 'SMP'], o = []; let m = menit(t.mulaiHari[h] || t.mulai);
    const n = t.jmlHari[h] == null || t.jmlHari[h] === '' ? +t.jml : Math.min(+t.jml, +t.jmlHari[h]);
    // slot = susunan jam yang lamanya tidak sama; hari dengan jam mulai lain digeser seluruhnya
    if (t.slot) { const g = m - menit(t.slot[0].mulai); return t.slot.slice(0, n).map(x => ({ mulai: teksM(menit(x.mulai) + g), selesai: teksM(menit(x.selesai) + g) })); }
    for (let p = 0; p < n; p++) { o.push({ mulai: teksM(m), selesai: teksM(m + +t.lama) }); m += +t.lama + t.jeda.filter(j => +j.s === p + 1).reduce((x, j) => x + +j.m, 0); }
    return o;
  };

  /* ---------- Kelas ajar ---------- */
  // Tanpa izin "Pantau guru", akun hanya melihat kelas ajarnya sendiri (seperti Portal Guru)
  DM.semuaGuru = () => DM.boleh('pantau-guru');
  DM.ajarDalam = a => !!a && a.periode === DM.periode() && DM.cocok(kelasA(a), 'ajar') && (DM.semuaGuru() || (!!DM.akun().pegawai && a.guru === DM.akun().pegawai));
  DM.ajarPeriode = f => semua('ajar').filter(a => a.periode === DM.periode() && (!f || f(a)));
  const urutAjar = (a, b) => DM.urutKelas(kelasA(a), kelasA(b)) || DM.urutNama(mapelA(a), mapelA(b));
  DM.ajarku = f => semua('ajar').filter(a => DM.ajarDalam(a) && (!f || f(a))).sort(urutAjar);
  DM.siswaAjar = a => semua('santri').filter(s => s.status === 'Aktif' && s.kelas === a.kelas).sort(DM.urutNama);
  DM.namaAjar = a => (mapelA(a).nama || '-') + ' · ' + (kelasA(a).nama || '-');
  DM.waktuAjar = function (a, e, atur) { const k = kelasA(a), j = DM.jamHari(k.program, k.jenjang, e.h, atur), x = j[e.p], y = j[e.p + e.n - 1]; return x && y ? { mulai: x.mulai, selesai: y.selesai } : null; };
  DM.jpTerjadwal = a => (a.jadwal || []).reduce((n, e) => n + e.n, 0);
  DM.teksJadwal = a => (a.jadwal || []).slice().sort((x, y) => x.h - y.h || x.p - y.p).map(e => { const w = DM.waktuAjar(a, e); return HARI[e.h] + (w ? ' ' + w.mulai + '-' + w.selesai : ' JP ' + (e.p + 1)); }).join(', ');
  // Jam mengajar guru program ini di program lain, diterima dari server tanpa nama kelas dan mapelnya (hanya untuk akun satu program)
  DM.sibukLuar = () => { const s = DM.data().sibukLuar; return s && s.periode === DM.periode() ? s.isi : []; };
  // Semua entri lain yang bertabrakan bila kelas ajar a diletakkan pada hari h mulai jam ke-p
  DM.bentrok = function (a, e, kecuali) {
    const w = DM.waktuAjar(a, e), o = []; if (!w) return o; const m1 = menit(w.mulai), m2 = menit(w.selesai);
    for (const x of DM.sibukLuar()) if (a.guru && x.guru === a.guru && x.hari === e.h && menit(x.mulai) < m2 && m1 < menit(x.selesai)) o.push({ a: { guru: a.guru }, e: x, jenis: 'guru', luar: true });
    for (const b of DM.ajarPeriode(b => b.kelas === a.kelas || (a.guru && b.guru === a.guru))) for (const x of b.jadwal || []) { if (x === kecuali || x.h !== e.h) continue; const v = DM.waktuAjar(b, x); if (v && menit(v.mulai) < m2 && m1 < menit(v.selesai)) o.push({ a: b, e: x, jenis: b.kelas === a.kelas ? 'kelas' : 'guru' }); }
    return o;
  };

  /* ---------- RPS dan pertemuan ---------- */
  DM.pekanAjar = a => DM.pekan(kelasA(a).program);
  DM.rps = a => { const t = DM.pekanAjar(a), n = ((a.rencana || {}).materi || []).slice(0, t).filter(x => String(x || '').trim()).length; return { n, t, lengkap: n >= t }; };
  DM.pertemuan = a => semua('pertemuan').filter(p => p.ajar === a.id).sort((x, y) => x.ke - y.ke);
  // Jam dalam satu pekan, urut hari: [{ h, p, mulai, selesai }]; h = 0 bila belum terjadwal
  DM.jamAjar = function (a) {
    const o = [], jp = Math.max(1, Math.min(12, +a.jp || 1)), k = kelasA(a), at = DM.atur(k.program);
    for (const e of (a.jadwal || []).slice().sort((x, y) => x.h - y.h || x.p - y.p)) { const j = DM.jamHari(k.program, k.jenjang, e.h, at); for (let i = 0; i < e.n && o.length < jp; i++) o.push(Object.assign({ h: e.h, p: e.p + i }, j[e.p + i])); }
    while (o.length < jp) o.push({ h: 0 }); return o;
  };
  const jpA = a => Math.max(1, Math.min(12, +a.jp || 1));
  DM.jpAjar = jpA;
  DM.tglJam = (p, n) => Array.from({ length: n }, (_, i) => (p && p.hadir._tgl && p.hadir._tgl[i]) || '');
  DM.kodeJam = (p, sid, n) => Array.from({ length: n }, (_, i) => { const c = ((p && p.hadir[sid]) || '')[i]; return 'HSIA'.includes(c || '-') ? c : ''; });
  DM.hitungHadir = function (a, pts, sids) {
    const n = jpA(a), at = DM.atur(kelasA(a).program), b = (at.hadirMapel || {})[a.mapel] || at.hadir, c = { H: 0, S: 0, I: 0, A: 0, jam: 0, nilai: 0 };
    for (const p of pts) { const t = DM.tglJam(p, n); for (const s of sids) DM.kodeJam(p, s, n).forEach((k, i) => { if (t[i] && k) { c[k]++; c.jam++; c.nilai += (+b[k] || 0) / 100; } }); }
    c.persen = c.jam ? 100 * c.nilai / c.jam : null; return c;
  };
  DM.capaianHadir = function (a, pts) { const n = jpA(a), t = DM.pekanAjar(a); return { n: (pts || DM.pertemuan(a)).filter(p => p.ke <= t).reduce((x, p) => x + DM.tglJam(p, n).filter(Boolean).length, 0), t: t * n }; };
  // Kehadiran seorang santri pada semua pelajaran di kelasnya
  DM.hadirPelajaran = function (s) {
    const c = { H: 0, S: 0, I: 0, A: 0, jam: 0, nilai: 0 }; for (const a of DM.ajarPeriode(a => a.kelas === s.kelas)) { const x = DM.hitungHadir(a, DM.pertemuan(a), [s.id]); for (const k in c) c[k] += x[k]; }
    c.persen = c.jam ? 100 * c.nilai / c.jam : null; return c;
  };

  /* ---------- Nilai ---------- */
  DM.kkm = a => { const k = mapelA(a).kkm; return k === '' || k == null ? 75 : +k; };
  DM.k13 = a => !!DM.atur(kelasA(a).program).k13[a.kelas];
  DM.komponen = a => { const t = DM.atur(kelasA(a).program); return t.komponenMapel[a.mapel] || t.komponen; };
  DM.barisNilai = a => semua('nilai').find(n => n.ajar === a.id);
  const ada = v => v != null && v !== '', rata = v => v.length ? v.reduce((x, y) => x + y, 0) / v.length : 0;
  DM.rataSub = (d, k) => { const v = []; for (let j = 1; j <= k.kolom; j++) if (ada(d[k.id + '_' + j])) v.push(+d[k.id + '_' + j]); return v.length ? Math.round(rata(v) * 100) / 100 : ''; };
  // Hasil: { p: { total, ada, lengkap, huruf, buruk }, k: sama, hanya untuk K13 }. Komponen kosong dihitung 0, seperti di Portal Guru.
  DM.hasilNilai = function (a, data, sid, o = {}) {
    const d = (data || {})[sid] || {}, kkm = o.kkm == null ? DM.kkm(a) : o.kkm;
    if (o.k13 == null ? DM.k13(a) : o.k13) {
      const kd = Array.from({ length: +(data || {})._kd || 6 }, (_, i) => i + 1), i = (100 - kkm) / 3, pred = x => x <= 55 ? 'E' : x < kkm ? 'D' : x <= kkm + i - 1 ? 'C' : x <= kkm + 2 * i - .5 ? 'B' : 'A';
      const r = kunci => { const v = kunci.map(k => d[k]).filter(ada).map(Number), t = rata(v); return { total: t, ada: v.length > 0, lengkap: v.length === kunci.length, huruf: v.length ? pred(t) : '', buruk: v.length > 0 && t < kkm }; };
      return { p: r(kd.map(x => 'c3_' + x).concat('c3_pts', 'c3_pas')), k: r(kd.map(x => 'c4_' + x)) };
    }
    const ks = o.komponen || DM.komponen(a), t = ks.reduce((n, k) => n + (+d[k.id] || 0) * k.bobot / 100, 0), terisi = ks.filter(k => ada(d[k.id])).length, lengkap = terisi === ks.length;
    return { p: { total: t, ada: terisi > 0, lengkap, huruf: terisi ? DM.predikat(t, o.predikat || DM.atur(kelasA(a).program).predikat).huruf : '', buruk: lengkap && t < kkm } };
  };
  DM.predikat = (x, ps) => ps.slice().sort((a, b) => b.min - a.min).find(p => x >= p.min - 1e-9) || ps[ps.length - 1];
  // Nilai seorang santri di semua mapel kelasnya: [{ a, h }]
  DM.nilaiSantri = (s, terbit) => DM.ajarPeriode(a => a.kelas === s.kelas).sort(urutAjar).map(a => { const n = DM.barisNilai(a); return n && (!terbit || n.terbit) ? { a, h: DM.hasilNilai(a, n.data, s.id) } : null; }).filter(x => x && x.h.p.ada);

  // Kalimat deskripsi dari predikat dan materi yang sudah diajarkan
  const FRASA = { p: ['menunjukkan penguasaan yang sangat baik dalam', 'menunjukkan penguasaan yang baik dalam', 'cukup menguasai', 'perlu bimbingan dalam memahami', 'perlu bimbingan intensif dalam memahami'], k: ['sangat terampil dalam mempraktikkan', 'terampil dalam mempraktikkan', 'cukup terampil dalam mempraktikkan', 'perlu bimbingan dalam mempraktikkan', 'perlu bimbingan intensif dalam mempraktikkan'] };
  DM.deskripsi = function (a, r, ranah) {
    const diajar = DM.pertemuan(a).map(p => p.materi), m = [...new Set((diajar.length ? diajar : (a.rencana || {}).materi || []).map(x => String(x || '').replace(/\s*\(lanjutan\)$/i, '').trim()).filter(x => x && !/^penilaian (tengah|akhir)/i.test(x)))];
    const isi = !m.length ? 'pelajaran ' + mapelA(a).nama : 'materi ' + (m.length > 3 ? m.slice(0, 3).join(', ') + ', dan materi lainnya' : m.length === 1 ? m[0] : m.slice(0, -1).join(', ') + ' dan ' + m[m.length - 1]);
    const ps = DM.k13(a) ? ['A', 'B', 'C', 'D', 'E'] : DM.atur(kelasA(a).program).predikat.slice().sort((x, y) => y.min - x.min).map(p => p.huruf), t = ps.length > 1 ? Math.round(4 * Math.max(0, ps.indexOf(r.huruf)) / (ps.length - 1)) : 0;
    return 'Ananda ' + FRASA[ranah][r.total >= DM.kkm(a) ? Math.min(2, t) : Math.max(3, t)] + ' ' + isi + '.';
  };

  /* ---------- Melengkapi data versi sebelumnya ---------- */
  DM.siapkanAkademik = function (d) {
    const T = d.tabel, atur = T.atur_akademik = T.atur_akademik || []; let u = atur.find(x => x.id === 'umum'); if (!u) atur.push(u = { id: 'umum', periode: DM.periodeKini() });
    const lama = (T.nilai || []).filter(n => n.isi); if (!lama.length) return; const A = T.ajar = T.ajar || [];
    T.nilai = T.nilai.filter(n => !n.isi);
    for (const n of lama) {
      let a = A.find(x => x.kelas === n.kelas && x.mapel === n.mapel && x.periode === u.periode); if (!a) A.push(a = { id: DM.id(), kelas: n.kelas, mapel: n.mapel, guru: '', jp: 2, blok: 2, periode: u.periode, jadwal: [], rencana: { materi: [] } });
      const data = {}; for (const s in n.isi) { const v = n.isi[s], o = data[s] = {}; if (ada(v.t)) o.k3 = o.k3_1 = v.t; if (ada(v.p)) o.k4 = v.p; if (ada(v.a)) o.k5 = v.a; } T.nilai.push({ id: n.id, ajar: a.id, data });
    }
  };

  /* ---------- Jadwal otomatis (memakai penyusun jadwal Bidang Kurikulum) ---------- */
  // daftar: kelas ajar yang disusun. ulang = susun dari awal, hanya jam terkunci yang tetap.
  DM.susunJadwal = function (daftar, ulang, waktu) {
    const kelompok = {}, id = new Set(daftar.map(a => a.id)), keE = (a, e) => { const w = DM.waktuAjar(a, e); return w && { hari: e.h, mulai: w.mulai, selesai: w.selesai, jp: e.n, kunci: e.k }; }, tersedia = {};
    for (const a of daftar) { const k = kelasA(a), kk = k.program + '|' + k.jenjang; if (!kelompok[kk]) { const at = DM.atur(k.program), t = at.jam[k.jenjang], dasar = DM.jamHari(k.program, k.jenjang, 0, at), jml = {}, geser = {}, hari = at.hari.filter(h => DM.jamHari(k.program, k.jenjang, h, at).length); hari.forEach(h => { jml[h] = DM.jamHari(k.program, k.jenjang, h, at).length; geser[h] = t.mulaiHari[h] ? menit(t.mulaiHari[h]) - menit(t.mulai) : 0; }); kelompok[kk] = { jam: dasar, jml, geser, hari }; } const g = ambil('pegawai', a.guru); if (g && (g.hariAjar || []).length) tersedia[a.guru] = g.hariAjar; }
    const sibuk = DM.sibukLuar().map(x => ({ guru_id: x.guru, hari: x.hari, mulai: x.mulai, selesai: x.selesai })).concat(...DM.ajarPeriode(a => !id.has(a.id)).map(a => (a.jadwal || []).map(e => keE(a, e)).filter(Boolean).map(e => ({ guru_id: a.guru, kelas_id: a.kelas, hari: e.hari, mulai: e.mulai, selesai: e.selesai }))));
    const jalan = (tetap, saran) => window.Penjadwal.susun({ kelompok, sibuk, tersedia, waktu: waktu || 1200, ajar: daftar.map(a => ({ id: a.id, guru_id: a.guru, kelas_id: a.kelas, jp: a.jp, blok: a.blok || 2, kelompok: kelasA(a).program + '|' + kelasA(a).jenjang, tetap: (a.jadwal || []).filter(tetap).map(e => keE(a, e)).filter(Boolean), saran: saran ? (a.jadwal || []).filter(e => !e.k).map(e => keE(a, e)).filter(Boolean) : [] })) });
    const kurang = r => r.gagal.reduce((n, g) => n + g.sisa, 0); let r = jalan(e => !ulang || e.k);
    if (!ulang && kurang(r)) { const r2 = jalan(e => e.k, true); if (kurang(r2) < kurang(r)) r = r2; }
    const baris = daftar.map(a => { const k = kelasA(a), at = DM.atur(k.program); return { id: a.id, jadwal: (r.jadwal[a.id] || []).map(e => { const o = { h: +e.hari, p: DM.jamHari(k.program, k.jenjang, +e.hari, at).findIndex(j => j.mulai === e.mulai), n: +e.jp }; if (e.kunci) o.k = 1; return o; }).filter(e => e.p >= 0) }; });
    return { baris, gagal: r.gagal, sisa: kurang(r), mutu: r.mutu };
  };
})(window.DM);
