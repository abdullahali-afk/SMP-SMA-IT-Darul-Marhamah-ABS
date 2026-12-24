/* Absensi halaqah per hari dan rekap bulanannya. */
(function (DM) {
  'use strict';
  const { h, ik, ambil, toast, fTgl, fTglP, semua, H, pil, tbl, kepala, kosong, bilah, pilih, tabel } = DM, st = DM.stHalaqah, URUT = ['H', 'I', 'S', 'A'], NAMA = { H: 'Hadir', I: 'Izin', S: 'Sakit', A: 'Alpa' };

  H['absen-halaqah'] = function () {
    const ubah = DM.boleh('absen-halaqah', 'u'), { hq, q, alat } = DM.pilihHalaqah(), judul = 'Absensi Halaqah', ket = 'Cukup diisi sekali sehari. Halaman ziyadah, muroja\'ah, dan tahsin memakai absensi yang sama.';
    if (!hq.length) return h('div', null, kepala(judul, ket), DM.tanpaHalaqah());
    const tgl = st.tgl, id = st.halaqah, isi = () => DM.hadirHari(id, tgl), sn = DM.anggotaHalaqah(q); for (const i in isi()) { const s = ambil('santri', i); if (s && !sn.includes(s)) sn.push(s); } sn.sort(DM.urutNama);
    // Santri yang tercatat pulang atau sakit di menu lain diberi tanda supaya tidak keliru dialpakan
    const kabar = s => { const z = DM.boleh('izin') && semua('izin').find(x => x.santri === s.id && x.keluar <= tgl && (x.status === 'Disetujui' ? x.kembali >= tgl : x.status === 'Sudah kembali' && x.tibaTgl > tgl)); if (z) return ['I', 'Sedang izin keluar sampai ' + fTgl(z.kembali)]; const u = DM.boleh('uks') && semua('uks').find(x => x.santri === s.id && x.tgl === tgl); return u ? ['S', 'Ke UKS hari ini: ' + u.keluhan] : null; };
    const info = h('div', { class: 'ringkas-hadir', 'aria-live': 'polite' }), daftar = h('div', { class: 'setoran s-absen' }), kotak = {}, bar = h('div', { class: 'aksi kiri' });
    const atur = (peta, pesan) => { const batal = DM.aturHadir(id, tgl, peta), segar = () => { sn.filter(s => peta[s.id]).forEach(gbr); hitung(); }; segar(); if (batal.setoran) pesan = (pesan ? pesan + ' ' : '') + 'Setoran hari ini ikut dihapus karena santri tidak hadir.'; if (pesan) toast(pesan, 'Urungkan', () => { batal(); segar(); }); };
    const belum = () => { const o = isi(); return sn.filter(s => !o[s.id]); }, semuaJadi = (x, l) => { const a = belum(); atur(Object.fromEntries(a.map(s => [s.id, { h: x }])), a.length + ' santri ditandai ' + l + '.'); };
    function gbr(s) {
      const v = isi()[s.id] || {}, k = !v.h && kabar(s), b = h('div', { class: 'sb' + (v.h ? ' isi' : ' belum'), 'data-s': s.id }, h('div', { class: 'sb-n' }, h('a', { href: '#/profil/' + s.id }, s.nama), k && h('small', null, k[1], ' ', ubah && h('button', { type: 'button', class: 'tautan', onclick: () => atur({ [s.id]: { h: k[0], ket: k[1] } }) }, 'Tandai ' + NAMA[k[0]].toLowerCase()))), DM.tombolHadir(v.h, s.nama, ubah, x => atur({ [s.id]: { h: x } })),
        v.h && v.h !== 'H' ? h('label', { class: 'sb-ket' }, h('span', { class: 'sr' }, 'Keterangan ' + s.nama), h('input', { type: 'text', placeholder: 'Keterangan (boleh kosong)', disabled: !ubah, value: v.ket || '', onchange: e => DM.aturHadir(id, tgl, { [s.id]: { h: v.h, ket: e.target.value.trim() } }) })) : h('span', { class: 'sb-ket redup' }, v.h ? '' : 'Belum ditandai'));
      if (kotak[s.id]) kotak[s.id].replaceWith(b); kotak[s.id] = b;
    }
    function hitung() {
      const o = DM.jumlahHadir(Object.fromEntries(sn.map(s => [s.id, isi()[s.id]]).filter(x => x[1]))), n = belum().length;
      info.replaceChildren(...URUT.map(x => h('span', { class: 'k-' + x }, h('b', null, o[x]), ' ' + NAMA[x])), h('span', { class: n ? 'kurang' : 'lengkap' }, n ? h('b', null, n) : ik('cek'), n ? ' belum ditandai' : ' Lengkap'));
      bar.replaceChildren(...(ubah ? [n > 0 && tbl(n === sn.length ? 'Semua hadir' : 'Sisanya hadir (' + n + ')', () => semuaJadi('H', 'hadir'), { ik: 'cek', c: 'utama' }), n > 0 && n < sn.length && tbl('Sisanya alpa (' + n + ')', () => semuaJadi('A', 'alpa')), n < sn.length && tbl('Kosongkan', () => atur(Object.fromEntries(sn.map(s => [s.id, { h: '' }])), 'Absensi dikosongkan.'), { c: 'polos' })] : []).filter(Boolean));
      const c = papan.querySelector('[aria-current]'); if (c) c.replaceWith(satu(q));
    }
    const satu = x => { const a = DM.anggotaHalaqah(x), o = DM.hadirHari(x.id, tgl), n = a.filter(s => o[s.id]).length, jadi = a.length > 0 && n >= a.length; return h('button', { type: 'button', class: jadi ? 'jadi' : n ? 'sebagian' : '', 'aria-current': x.id === id ? 'true' : null, onclick: () => { st.halaqah = x.id; DM.gambar(); } }, h('b', null, x.kelas ? DM.namaKelompok(x.id) : x.nama), h('small', null, jadi ? 'Lengkap' : n + ' dari ' + a.length)); };
    const papan = h('nav', { class: 'papan-absen', 'aria-label': 'Status pengisian' }, hq.length > 1 && hq.map(satu)); sn.forEach(gbr); daftar.append(...sn.map(s => kotak[s.id])); hitung();
    return h('div', null, kepala(judul, ket, DM.boleh('rekap-halaqah') && h('a', { class: 'tbl', href: '#/rekap-halaqah' }, ik('kalender'), h('span', null, 'Rekap bulanan'))), h('div', { class: 'saring' }, alat, tgl !== DM.tgl() && h('span', { class: 'pil awas' }, 'Absensi ' + fTglP(tgl))), papan, DM.ketHalaqah(q), sn.length ? [h('div', { class: 'jdl-absen' }, info, bar), daftar] : kosong('Belum ada santri di halaqah ini.', DM.boleh('bagi-halaqah') && h('a', { class: 'tbl', href: '#/bagi-halaqah' }, 'Bagi halaqah')));
  };

  /* ---------- Rekap bulanan: santri x tanggal ---------- */
  let bR = '', jR = '', hR = '';
  H['rekap-halaqah'] = function () {
    bR = bR || DM.tgl().slice(0, 7); const hq = DM.kelompokHalaqah(), bahasa = jR === 'bahasa', P = DM.petaHadir(bR + '-01', bR + '-31', bahasa), q = hq.find(x => x.id === hR); if (!q) hR = '';
    const sn = q ? DM.anggotaHalaqah(q) : DM.santri(), hari = [...new Set([].concat(...sn.map(s => Object.keys(P[s.id] || {}))))].sort();
    const o = sn.map(s => { const m = P[s.id] || {}, r = DM.jumlahHadir(m), t = r.H + r.I + r.S + r.A; return { s, m, r, t, p: t ? 100 * r.H / t : 0 }; }).filter(x => x.t);
    const unduh = DM.boleh('rekap-halaqah', 'x'), kel = s => ambil('halaqah', s.halaqah) ? DM.namaKelompok(s.halaqah) : DM.namaKelompok('kelas:' + s.kelas), jd = ['Santri', 'Halaqah'].concat(hari.map(t => +t.slice(8)), URUT.map(x => NAMA[x]), ['Persentase']), br = x => [x.s.nama, kel(x.s)].concat(hari.map(t => (x.m[t] || {}).h || ''), URUT.map(k => x.r[k]), [Math.round(x.p) + '%']);
    const buka = t => { st.tgl = t; if (q) st.halaqah = q.id; location.hash = '#/' + (bahasa ? 'setoran-bahasa' : 'absen-halaqah'); }, bisa = DM.boleh(bahasa ? 'setoran-bahasa' : 'absen-halaqah');
    const petak = cetak => h('div', { class: 'gulir' }, h('table', { class: 'rekap hal' }, h('thead', null, h('tr', null, h('th', { scope: 'col' }, 'Santri'), URUT.map((x, i) => h('th', { scope: 'col', title: NAMA[x] }, x)), h('th', { scope: 'col' }, '%'), hari.map(t => h('th', { scope: 'col', title: fTglP(t) }, cetak || !bisa ? +t.slice(8) : h('button', { type: 'button', class: 'tautan', 'aria-label': 'Buka absensi ' + fTglP(t), onclick: () => buka(t) }, +t.slice(8)))))),
      h('tbody', null, o.slice().sort((a, b) => DM.urutNama(a.s, b.s)).map(x => h('tr', null, h('th', { scope: 'row' }, cetak ? x.s.nama : h('a', { href: '#/profil/' + x.s.id }, x.s.nama)), URUT.map(k => h('td', { class: 'jml-h' }, x.r[k])), h('td', { class: x.p < 75 ? 'k-A' : '' }, Math.round(x.p)), hari.map(t => { const v = x.m[t]; return h('td', { class: v ? 'k-' + v.h : '', title: v ? fTglP(t) + ': ' + NAMA[v.h] + (v.ket ? ', ' + v.ket : '') : null }, v ? v.h : ''); }))))));
    const isiN = x => { const a = new Set(DM.anggotaHalaqah(x).map(s => s.id)); return hari.filter(t => [...a].some(i => (P[i] || {})[t])).length; }, dafN = (q ? [q] : hq).map(x => [x, isiN(x)]), maks = Math.max(1, hari.length);
    return h('div', null, kepala('Rekap Kehadiran Halaqah', 'Satu kolom satu hari. Ketuk tanggalnya untuk membuka atau memperbaiki absensi hari itu.', unduh && o.length > 0 && tbl('Cetak', () => DM.cetak('Rekap Kehadiran Halaqah ' + DM.fBulan(bR) + (q ? ', ' + q.nama : ''), petak(true)), { ik: 'cetak' }), unduh && o.length > 0 && tbl('Excel', () => DM.unduh('kehadiran-halaqah-' + bR + '.csv', DM.keCSV([jd].concat(o.map(br)))), { ik: 'unduh' })),
      h('div', { class: 'saring' }, h('input', { type: 'month', value: bR, max: DM.tgl().slice(0, 7), 'aria-label': 'Bulan', onchange: e => { bR = e.target.value; DM.gambar(); } }), pilih([['', 'Semua halaqah']].concat(hq.map(x => [x.id, x.nama])), hR, v => { hR = v; DM.gambar(); }, 'Halaqah'), pilih([['', 'Halaqah tahfizh'], ['bahasa', 'Halaqah bahasa']], jR, v => { jR = v; DM.gambar(); }, 'Jenis')),
      h('div', { class: 'kartu rapat' }, o.length ? petak() : kosong('Belum ada absensi pada bulan ini.', DM.boleh('absen-halaqah', 'u') && h('a', { class: 'tbl utama', href: '#/absen-halaqah' }, 'Isi absensi'))),
      o.length > 0 && h('section', { class: 'kartu jarak' }, h('h2', null, 'Pengisian absensi'), h('ul', { class: 'baris' }, dafN.map(([x, n]) => h('li', null, h('div', null, h('b', null, x.nama), h('small', null, (ambil('pegawai', x.guru) || {}).nama || 'Belum ada pengampu')), h('span', { class: 'persen' }, bilah(100 * n / maks), h('b', null, n + ' hari')))))));
  };
})(window.DM);
