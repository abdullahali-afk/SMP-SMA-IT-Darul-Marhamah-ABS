/* Memasukkan salinan data Portal Guru (berkas JSON per program) ke sistem ini.
 * Id aslinya dipakai, jadi berkas yang sama boleh dimasukkan lagi tanpa menggandakan data. */
(function (DM) {
  'use strict';
  const { h, tbl, toast } = DM, salin = x => JSON.parse(JSON.stringify(x)), DINIYAH = /agama|hadi[st]|sirah|fiqih|fikih|a[qk]idah|akhlak|qur|tafsir|tajwid/i;
  const kelompok = n => /^bahasa/i.test(n) ? 'Bahasa' : DINIYAH.test(n) ? 'Diniyah' : 'Umum';

  DM.kelompokMapel = kelompok;
  // Jam pelajaran Portal Guru berupa daftar jam; di sini jam mulai, lama, dan istirahat setelah JP ke berapa
  function jamDari(j) {
    const jam = (j.jam || []).filter(x => x && x.mulai && x.selesai).sort((a, b) => DM.menit(a.mulai) - DM.menit(b.mulai)), jeda = []; for (let i = 1; i < jam.length; i++) { const m = DM.menit(jam[i].mulai) - DM.menit(jam[i - 1].selesai); if (m > 0) jeda.push({ s: i, m }); }
    const lama = x => DM.menit(x.selesai) - DM.menit(x.mulai), o = { mulai: jam[0].mulai, lama: lama(jam[0]), jml: jam.length, jeda, jmlHari: j.jml || {}, mulaiHari: j.mulai_hari || {} };
    if (jam.some(x => lama(x) !== o.lama)) o.slot = jam.map(x => ({ mulai: x.mulai, selesai: x.selesai })); return o;
  }
  DM.jamDari = jamDari;

  // Menambahkan isi berkas p ke tabel T. Isian yang hanya ada di sini (halaqah, kamar, wali santri) tidak disentuh.
  function masukkan(T, p) {
    const prog = p.program, g = p.pengaturan || {}, dilewati = []; const t = n => T[n] = (T[n] || []).slice();
    const taruh = (n, r) => { const a = T[n], i = a.findIndex(x => x.id === r.id); if (i < 0) a.push(r); else a[i] = Object.assign({}, a[i], r); }; ['kelas', 'santri', 'pegawai', 'mapel', 'ajar', 'nilai', 'atur_akademik'].forEach(t);
    for (const x of p.guru || []) { const lama = T.pegawai.find(y => y.id === x.id); taruh('pegawai', Object.assign(lama ? {} : { jabatan: 'Guru' }, { id: x.id, nama: x.nama, program: lama && lama.program !== prog ? '' : prog, status: x.aktif === false ? 'Nonaktif' : 'Aktif' })); }
    const kelas = new Map((p.kelas || []).map(k => [k.id, k])); for (const k of p.kelas || []) taruh('kelas', { id: k.id, nama: k.nama, program: prog, jenjang: k.jenjang, wali: k.wali || '' });
    for (const s of p.siswa || []) { const k = kelas.get(s.kelas_id), r = { id: s.id, nama: s.nama.trim(), program: prog, jenjang: k.jenjang, kelas: k.id, status: 'Aktif' }; if (s.nis) r.nis = s.nis; if (s.guru_wali) r.guruWali = s.guru_wali; taruh('santri', r); }

    const o = { id: prog, pg: salin(g), pekan: g.pekan || {}, hari: g.hari || [1, 2, 3, 4, 5, 6], jam: DM.atur(prog).jam }; for (const j of DM.JENJANG) { const x = (g.jam_jenjang || {})[j] || g; if ((x.jam || []).length) o.jam[j] = jamDari(x); }
    if (g.bobot_hadir) o.hadir = g.bobot_hadir; if (g.predikat) o.predikat = g.predikat.map(x => ({ huruf: x.huruf, min: +x.min })); o.k13 = {}; for (const k in g.format_nilai || {}) if (g.format_nilai[k] === 'k13') o.k13[k] = true; taruh('atur_akademik', o);

    const dipakai = {}, daftar = g.mapel || {}, idMapel = {}; for (const j in daftar) for (const n of daftar[j]) (dipakai[n] = dipakai[n] || { j: new Set() }).j.add(j);
    for (const a of p.ajar || []) { const d = dipakai[a.mapel] = dipakai[a.mapel] || { j: new Set() }; d.j.add(kelas.get(a.kelas_id).jenjang); if (a.kkm != null) d.kkm = +a.kkm; }
    for (const n in dipakai) { const d = dipakai[n], j = d.j.size === 1 ? [...d.j][0] : '', id = 'pg-' + prog + '-' + n; idMapel[n] = id; taruh('mapel', { id, nama: n, kel: kelompok(n), kkm: d.kkm || 75, program: prog, jenjang: j }); }
    for (const a of p.ajar || []) {
      const k = kelas.get(a.kelas_id), jadwal = []; for (const e of a.jadwal || []) { const jam = DM.jamHari(prog, k.jenjang, +e.hari, o), q = jam.findIndex(x => x.mulai === e.mulai), n = +e.jp; if (q < 0 || !jam[q + n - 1] || jam[q + n - 1].selesai !== e.selesai) { dilewati.push(a.mapel + ' ' + k.nama + ', ' + DM.HARI_KE[+e.hari] + ' ' + e.mulai); continue; } const r = { h: +e.hari, p: q, n }; if (e.kunci) r.k = 1; jadwal.push(r); }
      const ruang = ((a.jadwal || []).find(e => e.ruang) || {}).ruang || ''; taruh('ajar', { id: a.id, kelas: a.kelas_id, mapel: idMapel[a.mapel], guru: a.guru_id, jp: +a.jp || 1, blok: +a.blok || 2, ruang, periode: a.tahun_ajaran + ' ' + a.semester, jadwal, rencana: { link: (a.rencana || {}).link || '', materi: ((a.rencana || {}).materi || []).slice() } });
    }
    for (const n of p.nilai || []) if (Object.keys(n.data || {}).some(s => Object.keys(n.data[s] || {}).length)) { const l = T.nilai.find(x => x.ajar === n.ajar_id); taruh('nilai', { id: (l || {}).id || 'pg-' + n.ajar_id, ajar: n.ajar_id, data: n.data, terbit: !!n.terbit }); }
    return dilewati;
  }

  // ganti = buang semua data contoh dulu; level, aturan akademik, dan akun yang tidak menempel pada orang tetap ada
  DM.terimaPortal = function (p, ganti) {
    const kini = DM.data(), lama = JSON.stringify(kini), akun = (kini.tabel.akun || []).filter(a => !a.pegawai && !a.anak && !(a.milik || []).length), T = ganti ? { level: kini.tabel.level, akun, atur_akademik: kini.tabel.atur_akademik } : Object.assign({}, kini.tabel);
    const dilewati = masukkan(T, salin(p)), d = Object.assign({}, kini, { tabel: T, catatan: ganti ? [] : kini.catatan }); d.asli = ganti || kini.kosong || kini.asli === 1 ? 1 : 2; delete d.kosong; DM.gantiSemua(d);
    return { dilewati, batal: () => { DM.gantiSemua(JSON.parse(lama)); } };
  };

  // Berkas aplikasi bisa membawa data sekolah (window.DM_BAWAAN, lihat scripts/buat-sistem.py --data).
  // Data itu diisi sekali per browser. Isian percobaan yang pernah diubah disimpan dulu supaya bisa dikembalikan.
  const LAMA = 'dm-sistem-lama', bacaLama = () => { try { return JSON.parse(localStorage.getItem(LAMA)); } catch (e) { return null; } };
  DM.isiBawaan = function (baru) {
    const b = window.DM_BAWAAN; if (!b || DM.sambung.pernah() || DM.pref.baca('bawaan', '') === b.diambil) return; const d = DM.data(); let diubah = !baru && (d.catatan || []).length > 0, ganti = true;
    if (!b.siswa.some(s => DM.ambil('santri', s.id))) {
      if (diubah) try { localStorage.setItem(LAMA, JSON.stringify(d)); } catch (e) { ganti = false; }
      if (ganti && !diubah) d.tabel.akun = []; DM.terimaPortal(b, ganti); DM.S.prog = DM.S.jenjang = '';
    } else diubah = false;
    DM.pref.tulis('bawaan', b.diambil); return diubah && ganti;
  };
  DM.kabarBawaan = () => DM.panel('Data Program ' + window.DM_BAWAAN.program + ' sudah terisi', h('p', null, 'Aplikasi sekarang berisi data asli dari Portal Guru, termasuk jadwalnya. Data percobaan yang pernah Anda isi tidak hilang. Anda bisa mengembalikannya kapan saja lewat Pengaturan, Cadangan data.'), [tbl('Lihat jadwal', () => { DM.tutupPanel(); location.hash = DM.boleh('susun-jadwal') ? '#/susun-jadwal' : '#/jadwal'; }, { c: 'utama' })], { c: 'kecil' });
  const kembalikan = () => DM.tanya('Kembalikan data percobaan lama?', 'Data yang tampil sekarang diganti dengan data percobaan lama Anda. Data sekarang ikut disimpan, jadi bisa ditukar lagi.', 'Kembalikan', () => { const l = bacaLama(), kini = JSON.stringify(DM.data()); DM.gantiSemua(l); try { localStorage.setItem(LAMA, kini); } catch (e) { toast('Penyimpanan browser penuh.'); } DM.gambar(); toast('Data percobaan lama dikembalikan.'); });

  DM.kartuPortal = function () {
    const pilihB = h('input', { type: 'file', accept: '.json', id: 'dari-portal', onchange: async e => {
      const f = e.target.files[0]; e.target.value = ''; if (!f) return; let p; try { p = JSON.parse(await f.text()); if (p.jenis !== 'portal-guru' || !DM.PROG.includes(p.program) || !Array.isArray(p.siswa) || !Array.isArray(p.kelas)) throw 0; } catch (x) { return toast('Berkas ini bukan salinan data Portal Guru.'); }
      let ganti = true; const radio = (v, l, k) => h('label', { class: 'radio' }, h('input', { type: 'radio', name: 'cara-pg', checked: ganti === v, onchange: () => { ganti = v; } }), h('span', null, h('b', null, l), h('small', null, k)));
      const t = DM.panel('Data Program ' + p.program, h('div', null, h('p', null, p.kelas.length + ' kelas, ' + p.siswa.length + ' santri, ' + (p.guru || []).length + ' guru, dan ' + (p.ajar || []).length + ' pembagian mengajar beserta jadwalnya.'), h('div', { class: 'radio-grup jarak' }, radio(true, 'Ganti semua data yang ada sekarang', 'Data contoh dibuang, jadi hanya data asli yang tampil.'), radio(false, 'Tambahkan ke data yang ada', 'Data yang sudah ada tetap tersimpan. Pilih ini untuk memperbarui.'))), [tbl('Masukkan data', () => {
        const r = DM.terimaPortal(p, ganti); t(); location.hash = '#/santri'; DM.gambar(); setTimeout(() => toast(p.siswa.length + ' santri Program ' + p.program + ' dimasukkan.' + (r.dilewati.length ? ' ' + r.dilewati.length + ' jadwal dilewati karena di luar jam pelajaran.' : ''), 'Urungkan', () => { r.batal(); DM.gambar(); }), 80);
      }, { c: 'utama' })], { c: 'kecil' });
    } });
    return h('section', { class: 'kartu jarak' }, h('h2', null, 'Data dari Portal Guru'), h('p', null, 'Masukkan berkas salinan data Portal Guru: kelas, santri, guru, mata pelajaran, pembagian mengajar, dan jadwal. Data di Portal Guru sendiri tidak berubah.'), h('div', { class: 'aksi kiri' }, h('label', { class: 'tbl', for: 'dari-portal' }, DM.ik('unggah'), h('span', null, 'Pilih berkas')), pilihB, bacaLama() && tbl('Tukar dengan data percobaan lama', kembalikan)));
  };
})(window.DM);
