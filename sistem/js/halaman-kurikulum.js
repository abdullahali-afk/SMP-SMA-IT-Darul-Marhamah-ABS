/* Pemantauan guru dan bimbingan guru wali. Pengaturannya ada di Akademik, bagian Kurikulum & jadwal (kurikulum.js). */
(function (DM) {
  'use strict';
  const { h, ik, H, semua, ambil, simpanBanyak, toast, tbl, kepala, kosong, pilih, tabel, bilah, angka, fTgl } = DM;
  const nm = (t, i) => (ambil(t, i) || {}).nama || '-', persen = x => x == null ? '-' : angka(x, 0) + '%';

  /* ---------- Pelengkap bagian Kurikulum & jadwal (dipakai kurikulum.js) ---------- */
  DM.T.ajar.buka = r => '#/' + (DM.boleh('hadir') ? 'hadir/' + r.id : 'ajar');
  // Pembagian semester sebelumnya di satu program, siap disalin (tanpa RPS, hadir, dan nilai)
  DM.pembagianLalu = function (kodeProg, periode) {
    const aj = semua('ajar').filter(a => { const k = ambil('kelas', a.kelas); return k && k.program.toLowerCase() === kodeProg && DM.cocok(k, 'kelas') && ambil('mapel', a.mapel); }), nilaiP = p => p.replace('Ganjil', '1').replace('Genap', '2'), lalu = [...new Set(aj.map(a => a.periode))].filter(p => nilaiP(p) < nilaiP(periode)).sort((x, y) => nilaiP(x) < nilaiP(y) ? 1 : -1)[0]; if (!lalu) return null;
    return { periode: lalu, isi: aj.filter(a => a.periode === lalu).map(a => Object.assign(DM.petaSambung.isiAjar(a, null, ambil('kelas', a.kelas), ambil('mapel', a.mapel)), { rencana: { link: '', materi: [] } })) };
  };
  DM.tambahGuru = function (nama, prog) {
    const ada = new Set(semua('pegawai').filter(p => p.status !== 'Nonaktif').map(p => p.nama.trim().toLowerCase())), n = [...new Set(nama.map(x => x.trim()).filter(Boolean))], baru = n.filter(x => !ada.has(x.toLowerCase()));
    if (!DM.boleh('guru-ajar', 't')) return { galat: 'Akun ini tidak boleh menambah guru.' }; if (!n.length) return { galat: 'Tulis nama gurunya dulu.' }; if (!baru.length) return { galat: 'Nama itu sudah ada di daftar pegawai.' };
    simpanBanyak('pegawai', baru.map(x => ({ nama: x, jabatan: 'Guru', program: prog, status: 'Aktif' })), 'menambah', baru.length + ' guru'); return { n: baru.length, ada: n.length - baru.length };
  };

  /* ---------- Pantau semua guru ---------- */
  let qP = '';
  H['pantau-guru'] = function () {
    const aj = DM.ajarku(), a = aj.map(a => { const pt = DM.pertemuan(a), c = DM.capaianHadir(a, pt), r = DM.rps(a), n = DM.barisNilai(a), ss = DM.siswaAjar(a), akhir = pt.reduce((m, p) => (p.hadir._tgl || []).reduce((x, t) => t > x ? t : x, m), ''); return { a, c, r, akhir, nl: ss.length ? 100 * ss.filter(s => DM.hasilNilai(a, n && n.data, s.id).p.lengkap).length / ss.length : 0, terbit: n && n.terbit }; }).sort((x, y) => x.c.n / x.c.t - y.c.n / y.c.t);
    const jd = ['Guru', 'Kelas ajar', 'RPS', 'Jam diabsen', 'Terakhir mengisi', 'Nilai lengkap'], polos = x => [nm('pegawai', x.a.guru), DM.namaAjar(x.a), x.r.n + '/' + x.r.t, x.c.n + '/' + x.c.t, x.akhir ? fTgl(x.akhir) : 'Belum pernah', persen(x.nl) + (x.terbit ? ', terbit' : '')], wadah = h('div', { class: 'kartu rapat' });
    const gambar = () => { const q = qP.toLowerCase(), b = a.filter(x => !q || polos(x).slice(0, 2).join(' ').toLowerCase().includes(q)); wadah.replaceChildren(b.length ? tabel(jd, b.map(x => { const v = polos(x); v[1] = h('a', { href: DM.boleh('hadir') ? '#/hadir/' + x.a.id + '.rekap' : '#/pantau-guru' }, v[1]); v[2] = h('span', { class: x.r.lengkap ? '' : 'galat' }, v[2]); v[3] = h('span', { class: 'persen' }, bilah(100 * x.c.n / x.c.t), h('b', null, v[3])); return v; })) : kosong(aj.length ? 'Tidak ada yang cocok.' : 'Belum ada pembagian mengajar.')); }; gambar();
    const n = a.reduce((x, y) => x + y.c.n, 0), t = a.reduce((x, y) => x + y.c.t, 0), k = a.filter(x => !x.r.lengkap).length;
    return h('div', null, kepala('Pantau Semua Guru', 'Yang paling sedikit mengisi tampil paling atas.', DM.boleh('pantau-guru', 'x') && tbl('Cetak', () => DM.cetak('Pemantauan Guru ' + DM.periode(), tabel(jd, a.map(polos), { c: 'polos' })), { ik: 'cetak' }), DM.boleh('pantau-guru', 'x') && tbl('Excel', () => DM.unduh('pantau-guru.csv', DM.keCSV([jd].concat(a.map(polos)))), { ik: 'unduh' })),
      a.length > 0 && h('div', { class: 'ringkas' }, [['Jam sudah diabsen', t ? persen(100 * n / t) : '-'], ['RPS belum lengkap', k + ' kelas ajar'], ['Nilai diterbitkan', a.filter(x => x.terbit).length + ' dari ' + a.length]].map(([l, v]) => h('div', null, h('span', null, l), h('b', null, v)))), h('div', { class: 'saring' }, h('label', { class: 'cari' }, ik('cari'), h('input', { type: 'search', placeholder: 'Cari guru, mapel, atau kelas', 'aria-label': 'Cari', value: qP, oninput: e => { qP = e.target.value; gambar(); } }))), wadah);
  };

  /* ---------- Guru wali ---------- */
  const stW = { kelas: '', guru: '' };
  H['guru-wali'] = function () {
    const semuaG = DM.semuaGuru(), aku = DM.akun().pegawai, sn = DM.santri(s => semuaG || (aku && s.guruWali === aku)), kls = [...new Set(sn.map(s => s.kelas))].map(i => ambil('kelas', i)).filter(Boolean).sort(DM.urutKelas), gr = [...new Set(sn.map(s => s.guruWali))].map(i => ambil('pegawai', i)).filter(Boolean).sort(DM.urutNama);
    if (stW.kelas && !kls.some(k => k.id === stW.kelas)) stW.kelas = ''; if (!semuaG) stW.guru = '';
    const a = sn.filter(s => (!stW.kelas || s.kelas === stW.kelas) && (!stW.guru || (stW.guru === '-' ? !s.guruWali : s.guruWali === stW.guru))).map(s => ({ s, h: DM.hadirPelajaran(s) })), belum = sn.filter(s => !s.guruWali).length, awas = a.filter(x => x.h.persen != null && x.h.persen < 75);
    const jd = ['Santri', 'Kelas', { l: 'Sakit', a: 1 }, { l: 'Izin', a: 1 }, { l: 'Alpa', a: 1 }, { l: '% hadir', a: 1 }].concat(semuaG ? 'Guru wali' : []), br = x => [x.s.nama, nm('kelas', x.s.kelas), x.h.S, x.h.I, x.h.A, persen(x.h.persen)].concat(semuaG ? nm('pegawai', x.s.guruWali) : []);
    return h('div', null, kepala('Bimbingan Guru Wali', semuaG ? 'Pembimbing pribadi tiap santri, berbeda dari wali kelas.' + (belum ? ' ' + belum + ' santri belum punya guru wali.' : '') : sn.length + ' santri bimbingan Anda. Kehadiran dihitung dari semua pelajaran.', DM.boleh('guru-wali', 'x') && a.length > 0 && tbl('Cetak', () => DM.cetak('Bimbingan Guru Wali', tabel(jd, a.map(br), { c: 'polos' })), { ik: 'cetak' }), DM.boleh('bagi-wali', 'u') && h('a', { class: 'tbl utama', href: '#/bagi-wali' }, 'Atur pembagiannya')),
      sn.length > 0 && h('div', { class: 'saring' }, pilih([['', 'Semua kelas']].concat(kls.map(k => [k.id, k.nama])), stW.kelas, v => { stW.kelas = v; DM.gambar(); }, 'Kelas'), semuaG && pilih([['', 'Semua guru wali'], ['-', 'Belum punya']].concat(gr.map(g => [g.id, g.nama])), stW.guru, v => { stW.guru = v; DM.gambar(); }, 'Guru wali'), h('span', { class: 'redup' }, a.length + ' santri')),
      awas.length > 0 && h('p', { class: 'info peringatan' }, h('b', null, 'Kehadiran di bawah 75%: '), awas.slice(0, 8).map(x => x.s.nama).join(', ') + (awas.length > 8 ? ', dan ' + (awas.length - 8) + ' lainnya.' : '.')),
      h('div', { class: 'kartu rapat' }, a.length ? tabel(jd, a.map(x => { const v = br(x); v[0] = h('a', { href: '#/profil/' + x.s.id }, x.s.nama); return v; })) : kosong(semuaG ? 'Tidak ada santri pada pilihan ini.' : 'Belum ada santri bimbingan. Pembagiannya diatur Bidang Kurikulum.')));
  };
  DM.bagiGuruWali = function (sn, gr, selesai) {
    let hanya = sn.some(s => !s.guruWali); const pl = new Set(), radio = (v, l) => h('label', { class: 'radio' }, h('input', { type: 'radio', name: 'gw', checked: hanya === v, onchange: () => { hanya = v; } }), h('span', null, h('b', null, l)));
    const t = DM.panel('Bagi guru wali', h('div', null, h('div', { class: 'radio-grup' }, radio(true, 'Yang belum punya guru wali'), radio(false, 'Semua ' + sn.length + ' santri yang tampil')), h('h3', null, 'Dibagi rata ke'), h('div', { class: 'cek-grup' }, gr.map(g => h('label', { class: 'cek' }, h('input', { type: 'checkbox', onchange: e => { e.target.checked ? pl.add(g.id) : pl.delete(g.id); } }), g.nama)))), [tbl('Terapkan', () => {
      const a = sn.filter(s => !hanya || !s.guruWali), id = new Set(a.map(s => s.id)); if (!pl.size) return toast('Centang guru yang menjadi guru wali.'); if (!a.length) return toast('Semua santri sudah punya guru wali.');
      const jml = new Map([...pl].map(g => [g, semua('santri').filter(s => s.status === 'Aktif' && s.guruWali === g && !id.has(s.id)).length])), b = a.map(s => { const g = [...jml].sort((x, y) => x[1] - y[1])[0][0]; jml.set(g, jml.get(g) + 1); return { id: s.id, guruWali: g }; }), batal = simpanBanyak('santri', b, 'membagi guru wali', b.length + ' santri'); t(); selesai(); toast(b.length + ' santri dibagi ke ' + pl.size + ' guru wali.', 'Urungkan', () => { batal(); selesai(); });
    }, { c: 'utama' })]);
  };

})(window.DM);
