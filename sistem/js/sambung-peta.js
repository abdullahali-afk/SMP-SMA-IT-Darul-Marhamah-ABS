/* Penerjemah antara tabel di sistem ini dan tabel Portal Guru (ag_*) serta PPDB online di Supabase.
 * Setiap peta punya:
 *   dari(m, r, l) baris server m menjadi isian di sini (r = baris di sini, l = isi server sebelumnya)
 *   ke(r, m)      baris di sini menjadi kolom server; null = tidak dikirim, { tahan } = belum bisa dikirim dan alasannya
 *   awal(r)       kolom yang hanya diisi saat baris dibuat
 *   susun         untuk tabel yang satu kolomnya memuat banyak pengaturan
 * Yang dikirim hanya kolom yang hasil ke()-nya berubah, jadi isi server yang tidak dikenal di sini tidak pernah tertimpa.
 */
(function (DM) {
  'use strict';
  const { semua, ambil } = DM, PS = DM.petaSambung = {};
  const salin = x => x === undefined ? undefined : JSON.parse(JSON.stringify(x)), ada = v => v != null && v !== '', atauNull = v => ada(v) ? v : null, objek = x => !!x && typeof x === 'object' && !Array.isArray(x);
  // Teks baku: urutan kunci tidak berpengaruh, karena jsonb di server mengurutkan ulang kuncinya
  const teks = x => x === undefined ? 'null' : Array.isArray(x) ? '[' + x.map(teks).join() + ']' : objek(x) ? '{' + Object.keys(x).filter(k => x[k] !== undefined).sort().map(k => JSON.stringify(k) + ':' + teks(x[k])).join() + '}' : JSON.stringify(x);
  Object.assign(PS, { salin, teks, objek });
  const kode = p => String(p || '').toLowerCase(), prog = k => DM.PROG.find(p => kode(p) === kode(k)) || '', K = PS.akunGuru = new Set();
  const terbanyak = a => { const n = new Map(); let t = null; for (const v of a) { const k = teks(v), c = (n.get(k) || 0) + 1; n.set(k, c); if (!t || c > n.get(teks(t.v))) t = { v }; } return t ? t.v : undefined; };
  const kelasA = a => ambil('kelas', a.kelas) || {}, guruTahan = (i, apa) => ({ tahan: i ? ((ambil('pegawai', i) || {}).nama || 'Guru') + ' belum punya akun Portal Guru, jadi ' + apa + ' belum bisa dikirim.' : apa.charAt(0).toUpperCase() + apa.slice(1) + ' belum punya guru.' });

  /* ---------- Pengaturan kurikulum per program ---------- */
  const NAMA_JEDA = m => m >= 45 ? 'Istirahat siang' : 'Istirahat', jamTeks = m => DM.pad(Math.floor(m / 60) % 24) + ':' + DM.pad(m % 60);
  // Jam pelajaran di sini (mulai, lama, jeda) menjadi daftar jam Portal Guru; nama istirahat lama dipertahankan
  function jamKe(t, lama) {
    const jam = [], istirahat = [], nama = ((lama || {}).istirahat || []).map(x => x.nama); let m = DM.menit(t.mulai);
    for (let i = 1; i <= +t.jml; i++) { jam.push({ mulai: jamTeks(m), selesai: jamTeks(m + +t.lama) }); m += +t.lama; const j = t.jeda.filter(x => +x.s === i).reduce((n, x) => n + +x.m, 0); if (j && i < +t.jml) { istirahat.push({ nama: nama[istirahat.length] || NAMA_JEDA(j), mulai: jamTeks(m), selesai: jamTeks(m + j) }); m += j; } }
    const jml = {}, mulai_hari = {}; for (const h in t.jmlHari) if (ada(t.jmlHari[h]) && +t.jmlHari[h] < +t.jml) jml[h] = +t.jmlHari[h]; for (const h in t.mulaiHari) if (t.mulaiHari[h]) mulai_hari[h] = t.mulaiHari[h];
    return Object.assign({}, lama, { jam, istirahat, jml, mulai_hari, lama_jp: +t.lama });
  }
  const KOLOM_TUGAS = /tugas|harian/i, rapiK = k => ({ id: k.id, nama: k.nama, bobot: +k.bobot || 0, kolom: Math.max(1, Math.min(20, Math.round(+k.kolom) >= 1 ? Math.round(+k.kolom) : KOLOM_TUGAS.test(k.nama || '') ? 6 : 1)) }), sidikK = ks => teks((ks || []).map(rapiK));
  const denganKet = (ks, lama) => ks.map(k => { const l = (lama || []).find(x => x.id === k.id), o = rapiK(k); return Object.assign(o, { ket: (l && l.ket) || '' }); });
  const mapelProg = p => semua('mapel').filter(m => (!m.program || m.program === p) && String(m.nama || '').trim()), kunciM = n => String(n || '').trim().toLowerCase();
  const KOL_ATUR = ['jam', 'istirahat', 'jml', 'lama_jp', 'mulai_hari', 'kunci_jp'], ambilJam = g => { const o = {}; for (const k of KOL_ATUR) if (g[k] !== undefined) o[k] = g[k]; return o; };

  // Bentuk ringkas pengaturan dari tabel di sini, untuk data yang belum pernah berasal dari Portal Guru
  const ringkas = {
    ke(r) {
      const a = DM.atur(r.id), mp = mapelProg(r.id), bobot = {}, mapel = {}, k13 = {}; for (const m of mp) bobot[kunciM(m.nama)] = { mapel: m.nama.trim(), kkm: ada(m.kkm) ? +m.kkm : 75, komponen: a.komponenMapel[m.id] ? a.komponenMapel[m.id].map(rapiK) : null };
      for (const j of DM.JENJANG) mapel[j] = mp.filter(m => !m.jenjang || m.jenjang === j).map(m => m.nama.trim()).sort(); for (const k in a.k13) if (a.k13[k]) k13[k] = true;
      return { hari: a.hari, pekan: a.pekan, jamSMP: a.jam.SMP, jamSMA: a.jam.SMA, hadir: a.hadir, predikat: a.predikat.map(x => ({ huruf: x.huruf, min: +x.min })), k13, mapel, bobot, umum: a.komponen.map(rapiK) };
    },
    susun(m, ubah, v, c) {
      const g = Object.assign({}, (m || {}).data), b = k => ubah.includes(k);
      if (b('hari')) g.hari = v.hari; if (b('pekan')) g.pekan = Object.assign({}, g.pekan, v.pekan); if (b('hadir')) g.bobot_hadir = v.hadir;
      if (b('predikat')) g.predikat = v.predikat.map(x => Object.assign({}, (g.predikat || []).find(y => y.huruf === x.huruf), x));
      if (b('k13')) { const f = Object.assign({}, g.format_nilai); for (const k in f) if (f[k] === 'k13' && !v.k13[k]) delete f[k]; for (const k in v.k13) f[k] = 'k13'; g.format_nilai = f; }
      if (b('mapel')) g.mapel = v.mapel;
      if (b('jamSMP') || b('jamSMA')) {
        const jj = Object.assign({}, g.jam_jenjang), atas = ambilJam(g); for (const j of DM.JENJANG) { const lama = (jj[j] || {}).jam && jj[j].jam.length ? jj[j] : atas; if (b('jam' + j)) jj[j] = jamKe(v['jam' + j], lama); else if (lama === atas && (atas.jam || []).length) jj[j] = salin(atas); }
        g.jam_jenjang = jj; if (jj.SMP) Object.assign(g, ambilJam(jj.SMP));
      }
      if (b('umum')) g.bobot_umum = Object.assign({ kkm: 75 }, g.bobot_umum, { komponen: denganKet(v.umum, (g.bobot_umum || {}).komponen) });
      if (b('bobot') || b('umum')) {
        const lama = (c && c.bobot) || {}, t = Object.assign({}, g.bobot); for (const k in v.bobot) { const x = v.bobot[k]; if (teks(x) === teks(lama[k]) && !(b('umum') && !x.komponen && t[k])) continue; t[k] = Object.assign({}, t[k], { mapel: x.mapel, kkm: x.kkm, komponen: denganKet(x.komponen || v.umum, (t[k] || {}).komponen) }); }
        for (const k in lama) if (!v.bobot[k]) delete t[k]; g.bobot = t; const s = Object.values(v.bobot), sama = s.length && s.every(x => x.kkm === s[0].kkm && !x.komponen); if (g.bobot_seragam) { if (sama) g.bobot_umum = Object.assign({}, g.bobot_umum, { kkm: s[0].kkm }); else g.bobot_seragam = false; }
      }
      return { data: g };
    }
  };
  const gabung = PS.gabung = (d, a, b) => { if (teks(a) === teks(d)) return b; if (teks(b) === teks(d) || !objek(a) || !objek(b)) return a; const o = {}; for (const k of new Set(Object.keys(a).concat(Object.keys(b)))) { const x = gabung((d || {})[k], a[k], b[k]); if (x !== undefined) o[k] = x; } return o; };
  // Pengaturan kurikulum satu program persis seperti di Portal Guru (kolom data). Tersimpan di atur_akademik.pg,
  // dan semua aturan lain di atur_akademik serta daftar mapel diturunkan dari sini oleh PS.turunkan.
  PS.mentah = function (p) { const r = ambil('atur_akademik', p); if (r && r.pg) return r.pg; const v = ringkas.ke({ id: p }), b = window.DM_BAWAAN, asal = b && b.program === p ? { data: b.pengaturan || {} } : null; return ringkas.susun(asal, Object.keys(v), v, null).data; };
  PS.atur = {
    t: 'ag_pengaturan', l: 'atur_akademik', pk: 'program', hapus: false, kunci: ['data'], milik: r => DM.PROG.includes(r.id), id: r => kode(r.id), lokal: i => prog(i),
    dari: () => null, // diisi oleh PS.turunkan karena sebagian datanya ada di kelas ajar
    ke: r => ({ data: PS.mentah(r.id) }),
    susun: (m, ubah, v, c) => ({ data: gabung((c || {}).data, v.data, (m || {}).data) }) // perubahan orang lain di bagian yang berbeda tetap dipertahankan
  };

  // Menyusun ulang mata pelajaran, KKM, komponen nilai, dan aturan program dari data server yang sudah diterima
  PS.turunkan = function (p, atur, ajar, kelas) {
    const g = salin((atur || {}).data || {}), T = DM.data().tabel, mp = T.mapel = T.mapel || [], A = ajar.filter(a => !a.dihapus && kode((kelas(a.kelas_id) || {}).program) === kode(p)), nm = new Map();
    const catat = (n, j) => { const k = kunciM(n); if (!k) return; const o = nm.get(k) || { nama: String(n).trim(), j: new Set() }; o.j.add(j); nm.set(k, o); };
    for (const j of DM.JENJANG) for (const n of (g.mapel || {})[j] || []) catat(n, j); for (const a of A) catat(a.mapel, /SMA/i.test(kelas(a.kelas_id).jenjang) ? 'SMA' : 'SMP');
    const kini = A.filter(a => a.tahun_ajaran + ' ' + a.semester === DM.periode()), milik = k => { const w = kini.filter(a => kunciM(a.mapel) === k); return w.length ? w : A.filter(a => kunciM(a.mapel) === k); };
    const o = { id: p, pg: g, hari: g.hari || [1, 2, 3, 4, 5, 6], pekan: g.pekan || {}, hadir: Object.assign({ H: 100, S: 0, I: 0, A: 0 }, g.bobot_hadir), hadirMapel: {}, k13: {}, komponenMapel: {}, jam: DM.atur(p).jam }; for (const k in g.format_nilai || {}) if (g.format_nilai[k] === 'k13') o.k13[k] = true;
    for (const j of DM.JENJANG) { const x = (g.jam_jenjang || {})[j], s = x && (x.jam || []).length ? x : g; if ((s.jam || []).length) o.jam[j] = DM.jamDari(s); }
    if ((g.predikat || []).length) o.predikat = g.predikat.map(x => ({ huruf: x.huruf, min: +x.min }));
    const uk = g.bobot_umum && (g.bobot_umum.komponen || []).length ? g.bobot_umum.komponen : terbanyak((kini.length ? kini : A).filter(a => (a.komponen || []).length).map(a => a.komponen.map(rapiK))); if (uk) o.komponen = uk.map(rapiK);
    const umum = sidikK(o.komponen || DM.atur(p).komponen), pakai = new Set();
    for (const [k, x] of nm) {
      let r = mp.find(m => m.program === p && kunciM(m.nama) === k) || mp.find(m => !m.program && kunciM(m.nama) === k); if (!r) mp.push(r = { id: 'pg-' + p + '-' + x.nama, nama: x.nama, kel: DM.kelompokMapel(x.nama), program: p });
      const w = milik(k), b = (g.bobot || {})[k] || {}, kkm = terbanyak(w.map(a => +a.kkm)); if (kunciM(r.nama) !== k || r.nama.trim() !== x.nama) r.nama = x.nama;
      r.kkm = kkm != null ? kkm : ada(b.kkm) ? +b.kkm : ada((g.bobot_umum || {}).kkm) ? +g.bobot_umum.kkm : 75; if (r.program === p) r.jenjang = x.j.size === 1 ? [...x.j][0] : '';
      const ks = terbanyak(w.filter(a => (a.komponen || []).length).map(a => a.komponen.map(rapiK))) || ((b.komponen || []).length ? b.komponen : null); if (ks && sidikK(ks) !== umum) o.komponenMapel[r.id] = ks.map(rapiK); if (b.hadir && !g.bobot_seragam) o.hadirMapel[r.id] = b.hadir; pakai.add(r.id);
    }
    for (const s of semua('soal')) pakai.add(s.mapel); T.mapel = mp.filter(m => m.program !== p || pakai.has(m.id));
    const at = T.atur_akademik = T.atur_akademik || [], l = at.find(x => x.id === p); if (l) { delete l.predikat; delete l.komponen; Object.assign(l, o); } else at.push(o);
  };

  // Mapel yang dulu dipakai bersama dipisah per program, supaya KKM dan bobot satu program tidak mengubah program lain
  PS.pisahMapel = function (T) {
    const kl = new Map((T.kelas || []).map(k => [k.id, k])), pg = new Map((T.pegawai || []).map(p => [p.id, p])), at = T.atur_akademik || [], baru = [];
    for (const m of T.mapel || []) {
      const pk = m.program ? [] : DM.PROG.filter(p => (T.ajar || []).some(a => a.mapel === m.id && (kl.get(a.kelas) || {}).program === p)); if (!pk.length) { baru.push(m); continue; }
      pk.forEach((p, i) => { const id = i ? DM.id() : m.id; baru.push(Object.assign({}, m, { id, program: p })); if (!i) return; for (const a of T.ajar) if (a.mapel === m.id && (kl.get(a.kelas) || {}).program === p) a.mapel = id; for (const s of T.soal || []) if (s.mapel === m.id && (pg.get(s.guru) || {}).program === p) s.mapel = id; const o = at.find(x => x.id === p); for (const k of ['komponenMapel', 'hadirMapel']) if (o && o[k] && o[k][m.id]) { o[k][id] = o[k][m.id]; delete o[k][m.id]; } });
    }
    if (T.mapel) T.mapel = baru;
  };

  /* ---------- Kelas, santri, dan pembagian mengajar ---------- */
  PS.kelas = {
    t: 'ag_kelas', l: 'kelas', dari: m => ({ nama: m.nama, program: prog(m.program), jenjang: /SMA/i.test(m.jenjang) ? 'SMA' : 'SMP', wali: m.wali || '' }),
    ke: (r, m) => ({ nama: r.nama, program: kode(r.program), jenjang: r.jenjang, wali: K.has(r.wali) ? r.wali : r.wali && m ? m.wali : null, dihapus: false }), awal: () => ({ tahun_ajaran: DM.periode().split(' ')[0] }),
    catatan: r => r.wali && !K.has(r.wali) ? 'Wali kelas ' + r.nama + ', ' + ((ambil('pegawai', r.wali) || {}).nama || '-') + ', belum punya akun Portal Guru, jadi belum tampil di sana.' : ''
  };
  PS.santri = {
    t: 'ag_siswa', l: 'santri',
    dari(m, r, l) { const k = ambil('kelas', m.kelas_id); return { nama: m.nama, nis: m.nis || (l && l.nis ? '' : (r || {}).nis || ''), kelas: k ? k.id : '', program: k ? k.program : (r || {}).program || '', jenjang: k ? k.jenjang : (r || {}).jenjang || '', guruWali: m.guru_wali || '', status: 'Aktif' }; },
    // Santri yang lulus, keluar, atau belum punya kelas tidak tampil di Portal Guru, tetapi datanya tetap ada di sini
    ke(r, m) { const k = r.status === 'Aktif' && ambil('kelas', r.kelas); if (!k && !m) return null; return { nama: r.nama, nis: atauNull(r.nis), kelas_id: k ? k.id : m.kelas_id, guru_wali: K.has(r.guruWali) ? r.guruWali : r.guruWali && m ? m.guru_wali : null, dihapus: !k }; },
    buang(m, r, l) { if (!l || l.dihapus) return; r.kelas = ''; if (r.status === 'Aktif') r.status = 'Keluar'; }
  };
  const cariMapel = (n, p) => { const k = kunciM(n), a = semua('mapel').filter(m => kunciM(m.nama) === k); return a.find(m => m.program === p) || a.find(m => !m.program) || (p ? null : a[0]); };
  const petaJadwal = (p, j, e, atur) => { const jam = DM.jamHari(p, j, +e.hari, atur), q = jam.findIndex(x => x.mulai === e.mulai); if (q < 0) return null; let n = 0; for (let i = q; i < jam.length; i++) if (jam[i].selesai === e.selesai) { n = i - q + 1; break; } return n ? Object.assign({ h: +e.hari, p: q, n }, e.kunci ? { k: 1 } : {}) : null; };
  PS.isiAjar = function (r, m, k, mp) {
    const at = DM.atur(k.program), [ta, sm] = String(r.periode).split(' '), jadwal = [];
    for (const e of r.jadwal || []) { const w = DM.waktuAjar(r, e, at); if (w) jadwal.push(Object.assign({ hari: e.h, mulai: w.mulai, selesai: w.selesai, jp: e.n, ruang: r.ruang || '' }, e.k ? { kunci: true } : {})); }
    return { guru_id: r.guru, kelas_id: k.id, mapel: mp.nama.trim(), tahun_ajaran: ta, semester: sm, target: +at.pekan[r.periode] || (m && m.target) || 16, kkm: DM.kkm(r), komponen: denganKet(DM.komponen(r), (m || {}).komponen), jp: +r.jp || 1, blok: +r.blok || 2, jadwal: jadwal.sort((a, b) => a.hari - b.hari || (a.mulai < b.mulai ? -1 : 1)).concat(r.jadwalLuar || []), rencana: Object.assign({}, (m || {}).rencana, { link: (r.rencana || {}).link || '', materi: (r.rencana || {}).materi || [] }), dihapus: false };
  };
  // jadwalLuar: jadwal di server yang jamnya tidak cocok dengan jam pelajaran sekarang. Tidak tampil di sini, tetapi tidak dibuang dari server.
  PS.ajar = {
    t: 'ag_ajar', l: 'ajar', kunci: ['rencana'],
    dari(m, r) {
      const k = ambil('kelas', m.kelas_id) || {}, at = DM.atur(k.program), mp = cariMapel(m.mapel, k.program), jadwal = [], luar = []; for (const e of m.jadwal || []) { const x = petaJadwal(k.program, k.jenjang, e, at); if (x) jadwal.push(x); else luar.push(salin(e)); }
      return { kelas: m.kelas_id, mapel: mp ? mp.id : '', guru: m.guru_id, jp: +m.jp || 1, blok: +m.blok || 2, ruang: ((m.jadwal || []).find(e => e.ruang) || {}).ruang || ((m.jadwal || []).length ? '' : (r || {}).ruang || ''), periode: m.tahun_ajaran + ' ' + m.semester, jadwal, jadwalLuar: luar.length ? luar : undefined, rencana: { link: (m.rencana || {}).link || '', materi: ((m.rencana || {}).materi || []).map(x => x == null ? '' : x) } };
    },
    ke(r, m) {
      const k = ambil('kelas', r.kelas), mp = ambil('mapel', r.mapel); if (!k || !mp) return m ? null : { tahan: 'Kelas atau mata pelajaran untuk pembagian mengajar ini belum dipilih.' }; if (!K.has(r.guru)) return guruTahan(r.guru, 'pembagian ' + mp.nama + ' ' + k.nama);
      return PS.isiAjar(r, m, k, mp);
    }
  };
  // Hari mengajar; tidak ada baris di server berarti semua hari
  PS.hari = { t: 'ag_ketersediaan', l: 'pegawai', pk: 'guru_id', hapus: false, tanpaBaru: true, milik: r => K.has(r.id), dari: m => ({ hariAjar: (m.hari || []).map(Number).sort(), catatanHari: m.catatan || '' }), ke: (r, m) => m || (r.hariAjar || []).length || r.catatanHari ? { catatan: atauNull(r.catatanHari), hari: (r.hariAjar || []).length ? r.hariAjar.map(Number).sort() : [1, 2, 3, 4, 5, 6, 7] } : null };

  /* ---------- Isian guru ---------- */
  const dariAjar = r => { const a = ambil('ajar', r.ajar); return a ? { ajar_id: a.id, kelas_id: a.kelas, guru_id: a.guru } : {}; };
  // Daftar hadir lama menyimpan satu huruf untuk semua jam; di sini selalu satu huruf per jam
  function hadirDari(m) {
    const h = m.hadir || {}, a = ambil('ajar', m.ajar_id), n = a ? DM.jpAjar(a) : 1; if (h._tgl) return salin(h);
    const o = { _tgl: Array(n).fill(m.tanggal) }; for (const s in h) if (s[0] !== '_') { const c = h[s] === 'T' ? 'H' : h[s]; o[s] = String(c).length === 1 ? String(c).repeat(n) : c; } return o;
  }
  PS.pertemuan = {
    t: 'ag_pertemuan', l: 'pertemuan', kunci: ['hadir'], kembar: r => ({ ajar_id: r.ajar, ke: r.ke }), perlu: r => ambil('ajar', r.ajar),
    dari: m => ({ ajar: m.ajar_id, ke: +m.ke, materi: m.materi || '', kegiatan: m.kegiatan || '', catatan: m.catatan || '', hadir: hadirDari(m), tautan: salin(m.tautan || []) }),
    ke(r, m) { const t = ((r.hadir || {})._tgl || []).filter(Boolean).sort()[0] || (m || {}).tanggal; if (!t) return null; return { ke: +r.ke, tanggal: t, materi: atauNull(r.materi), kegiatan: atauNull(r.kegiatan), catatan: atauNull(r.catatan), hadir: r.hadir, tautan: r.tautan || [], dihapus: false }; }, awal: dariAjar
  };
  PS.nilai = {
    t: 'ag_nilai', l: 'nilai', kunci: ['data'], kembar: r => ({ ajar_id: r.ajar }), perlu: r => ambil('ajar', r.ajar), dari: m => ({ ajar: m.ajar_id, data: salin(m.data || {}), terbit: !!m.terbit }),
    ke(r, m) { const d = {}; for (const s in r.data) if (!objek(r.data[s]) || Object.keys(r.data[s]).length || (m && (m.data || {})[s])) d[s] = r.data[s]; return !m && !Object.keys(d).length ? null : { data: d, terbit: !!r.terbit, dihapus: false }; }, awal: dariAjar
  };
  const guruR = r => ({ guru_id: r.guru || (ambil('ajar', r.ajar) || {}).guru || DM.akun().pegawai }), cekGuru = (r, m, apa, o) => !m && !K.has(guruR(r).guru_id) ? guruTahan(guruR(r).guru_id, apa) : o();
  PS.tugas = {
    t: 'ag_tugas', l: 'tugas', dari: m => ({ ajar: m.ajar_id, guru: m.guru_id, judul: m.judul, jenis: m.jenis, tgl: m.tanggal, tenggat: m.tenggat || '', isi: m.isi || '', tautan: m.tautan || '' }),
    ke: (r, m) => cekGuru(r, m, 'tugas ini', () => { const a = ambil('ajar', r.ajar); return a ? { ajar_id: a.id, kelas_id: a.kelas, judul: r.judul, jenis: r.jenis, tanggal: r.tgl, tenggat: atauNull(r.tenggat), isi: atauNull(r.isi), tautan: atauNull(r.tautan), dihapus: false } : null; }), awal: guruR
  };
  const PISAH = '\n\nPembahasan: ', HURUF = 'ABCDE';
  PS.soal = {
    t: 'ag_soal', l: 'soal',
    dari(m, r) {
      const pk = [...new Set(semua('ajar').filter(a => a.guru === m.guru_id && kunciM((ambil('mapel', a.mapel) || {}).nama) === kunciM(m.mapel)).map(a => kelasA(a).program))], lama = r && ambil('mapel', r.mapel); let mp = lama && kunciM(lama.nama) === kunciM(m.mapel) ? lama : cariMapel(m.mapel, pk[0] || '');
      if (!mp) semua('mapel').push(mp = { id: 'pg--' + m.mapel, nama: m.mapel, kel: DM.kelompokMapel(m.mapel), kkm: 75, program: '', jenjang: '' }); const pg = m.jenis !== 'Esai';
      return { mapel: mp.id, guru: m.guru_id, tingkat: m.tingkat || '', bab: m.bab || '', jenis: pg ? 'Pilihan ganda' : 'Esai', tanya: m.pertanyaan, opsi: pg ? (m.opsi || []).join('\n') : '', kunci: pg ? m.kunci || '' : '', bahas: pg ? m.pembahasan || '' : [m.kunci, m.pembahasan].filter(ada).join(PISAH) };
    },
    ke: (r, m) => cekGuru(r, m, 'soal ini', () => { const pg = r.jenis === 'Pilihan ganda', [k, ...b] = String(r.bahas || '').split(PISAH), mp = ambil('mapel', r.mapel); if (!mp) return null; return { mapel: mp.nama.trim(), tingkat: atauNull(r.tingkat), bab: atauNull(r.bab), jenis: pg ? 'PG' : 'Esai', pertanyaan: r.tanya, opsi: pg ? String(r.opsi || '').split('\n').map(x => x.trim()).filter(Boolean) : [], kunci: atauNull(pg ? r.kunci : k), pembahasan: atauNull(pg ? r.bahas : b.join(PISAH)), dihapus: false }; }), awal: guruR
  };
  PS.dokumen = {
    t: 'ag_dokumen', l: 'dokumen', dari: m => ({ ajar: m.ajar_id || '', guru: m.guru_id, judul: m.judul, jenis: m.jenis, tautan: m.tautan }),
    ke: (r, m) => cekGuru(r, m, 'dokumen ini', () => ({ ajar_id: ambil('ajar', r.ajar) ? r.ajar : null, judul: r.judul, jenis: r.jenis, tautan: r.tautan, dihapus: false })), awal: guruR
  };

  /* ---------- PPDB online ---------- */
  const LABEL = PS.LABEL = { bayar: { belum: 'Belum mengunggah', menunggu: 'Menunggu pemeriksaan', diterima: 'Diterima', ditolak: 'Ditolak' }, tes: { belum: 'Belum ada hasil', lulus: 'Lulus', tidak_lulus: 'Tidak lulus' }, lulus: { belum: 'Belum diumumkan', lulus: 'Lulus', tidak_lulus: 'Tidak lulus', cadangan: 'Cadangan' } };
  const kodeL = (j, v) => Object.keys(LABEL[j]).find(k => LABEL[j][k] === v) || 'belum', kodeP = p => /takh/i.test(p || '') ? 'Takhassus' : /tahf/i.test(p || '') ? 'Tahfizh' : '', WALI = ['nama_ayah', 'nama_wali', 'nama_ibu'], kunciWali = b => WALI.find(k => ada((b || {})[k])) || 'nama_wali';
  const namaP = m => m.nama || (m.biodata || {}).nama_lengkap || m.email || '(tanpa nama)';
  // Tahap di papan seleksi mengikuti status resmi di PPDB online
  PS.tahap = r => r.hasil === 'Lulus' ? (r.santri || r.tahap === 'Daftar ulang' ? 'Daftar ulang' : 'Lulus') : r.hasil === 'Cadangan' ? 'Cadangan' : r.hasil === 'Tidak lulus' || r.tesAwal === 'Tidak lulus' || r.tesAkhir === 'Tidak lulus' ? 'Tidak lulus' : r.tesAwal === 'Lulus' ? 'Tes' : r.waw && r.bayar === 'Diterima' ? 'Berkas lengkap' : 'Mendaftar';
  PS.pendaftar = {
    t: 'pendaftar', l: 'pendaftar', ppdb: true, daftar: true, hapus: false, tanpaBaru: true,
    dari(m, r) {
      const b = m.biodata || {}, o = { nama: namaP(m), nomor: m.nomor || '', daftar: DM.tgl(new Date(m.dibuat)), jenjang: m.jenjang || '', program: kodeP(m.program), asal: b.asal_sekolah || '', wali: b[kunciWali(b)] || '', hp: m.no_wa || '', bayar: LABEL.bayar[m.status_bayar] || '', bukti: m.bukti_bayar || '', bio: !!m.biodata_lengkap, waw: !!m.wawancara_lengkap, tesAwal: LABEL.tes[m.tes_awal] || '', tesAkhir: LABEL.tes[m.tes_akhir] || '', hasil: LABEL.lulus[m.kelulusan] || '', pesan: m.pesan_panitia || '' };
      o.tahap = PS.tahap(Object.assign({}, r, o)); return o;
    },
    ke(r, m) {
      if (!m) return null; const b = Object.assign({}, m.biodata), kw = kunciWali(b); if ((r.asal || '') !== (b.asal_sekolah || '')) b.asal_sekolah = r.asal; if ((r.wali || '') !== (b[kw] || '')) b[kw] = r.wali;
      return { nama: r.nama === namaP(m) ? m.nama : r.nama, no_wa: r.hp || '', jenjang: r.jenjang || '', program: kodeP(m.program) === (r.program || '') ? m.program : r.program ? 'Program ' + r.program : '', biodata: b, status_bayar: kodeL('bayar', r.bayar), tes_awal: kodeL('tes', r.tesAwal), tes_akhir: kodeL('tes', r.tesAkhir), kelulusan: kodeL('lulus', r.hasil), pesan_panitia: r.pesan || '' };
    }
  };
  PS.nilaiTes = {
    t: 'pendaftar_nilai', l: 'pendaftar', ppdb: true, daftar: true, hapus: false, tanpaBaru: true, kunci: ['nilai'],
    dari(m, r) { const o = {}; for (const k in r || {}) if (/^n_/.test(k)) o[k] = ''; for (const k in m.nilai || {}) o['n_' + k] = m.nilai[k]; return o; },
    ke(r, m) { const n = {}; for (const k in r) if (/^n_/.test(k) && ada(r[k])) n[k.slice(2)] = +r[k]; return m || Object.keys(n).length ? { nilai: n } : null; },
    cap: () => ({ diubah: new Date().toISOString(), penilai: DM.sambung.sesi().nama })
  };
  PS.URUT = [PS.atur, PS.kelas, PS.santri, PS.ajar, PS.hari, PS.pertemuan, PS.nilai, PS.tugas, PS.soal, PS.dokumen, PS.pendaftar, PS.nilaiTes];
  for (const p of PS.URUT) { p.pk = p.pk || 'id'; p.id = p.id || (r => r.id); p.lokal = p.lokal || (i => i); p.milik = p.milik || (() => true); }
})(window.DM);
