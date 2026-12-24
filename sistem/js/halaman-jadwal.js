/* Jadwal mengajar: per kelas, per guru, per hari; diatur manual atau disusun otomatis. */
(function (DM) {
  'use strict';
  const { h, ik, H, semua, ambil, simpan, simpanBanyak, toast, tbl, kepala, kosong, pilih, tabel } = DM;
  const nm = (t, i) => (ambil(t, i) || {}).nama || '-', guru = a => nm('pegawai', a.guru).replace(/,.*$/, ''), HR = DM.HARI_KE;
  const warna = a => { let x = 0; for (const c of a.mapel) x = (x * 31 + c.charCodeAt(0)) >>> 0; return '--w:' + x % 360; };

  // Semua jam mengajar pada satu hari, urut waktu
  DM.jadwalHari = (hari, f) => [].concat(...DM.ajarPeriode(f).map(a => (a.jadwal || []).filter(e => e.h === hari).map(e => ({ a, e, w: DM.waktuAjar(a, e) })))).filter(x => x.w).sort((x, y) => x.w.mulai < y.w.mulai ? -1 : x.w.mulai > y.w.mulai ? 1 : 0);
  DM.daftarSlot = function (slot, hariIni = true) {
    const kini = DM.tgl();
    return h('ul', { class: 'slot' }, slot.map(({ a, w }) => { const pt = DM.pertemuan(a), sudah = hariIni && pt.some(p => (p.hadir._tgl || []).includes(kini)), siap = DM.rps(a).lengkap;
      return h('li', null, h('time', null, h('b', null, w.mulai), w.selesai), h('div', null, h('b', null, nm('mapel', a.mapel)), h('small', null, [nm('kelas', a.kelas), a.ruang, DM.semuaGuru() && guru(a)].filter(Boolean).join(' · '))),
        hariIni && DM.boleh('hadir') && h('a', { class: 'tbl mini' + (sudah || !siap ? '' : ' utama'), href: siap ? '#/hadir/' + a.id + '.' + (sudah ? pt.find(p => (p.hadir._tgl || []).includes(kini)).ke : DM.keBerikut(a, pt)) : '#/rps/' + a.id }, sudah ? 'Sudah diisi' : siap ? 'Isi kehadiran' : 'Lengkapi RPS')); }));
  };
  DM.keBerikut = function (a, pt) { const n = DM.jpAjar(a); pt = pt || DM.pertemuan(a); const b = pt.find(p => DM.tglJam(p, n).some(t => !t)); return b ? b.ke : pt.length ? Math.max(...pt.map(p => p.ke)) + 1 : 1; };

  const st = { lihat: '', kelas: '', guru: '' };
  H.jadwal = function () {
    const semuaG = DM.semuaGuru(), ubah = semuaG && DM.boleh('jadwal', 'u'), cx = DM.boleh('jadwal', 'x'), aj = DM.ajarku(), TAB = semuaG ? [['kelas', 'Per kelas'], ['guru', 'Per guru'], ['hari', 'Per hari']] : [['hari', 'Per hari'], ['guru', 'Sepekan']];
    if (!TAB.some(t => t[0] === st.lihat)) st.lihat = TAB[0][0];
    const kls = DM.milikku('kelas').sort(DM.urutKelas), gr = [...new Set(aj.map(a => a.guru))].map(i => ambil('pegawai', i)).filter(Boolean).sort(DM.urutNama);
    if (!kls.some(k => k.id === st.kelas)) st.kelas = (kls[0] || {}).id; if (!gr.some(g => g.id === st.guru)) st.guru = (gr[0] || {}).id;
    const kurang = aj.filter(a => DM.jpTerjadwal(a) < a.jp), tabrak = []; for (const a of semuaG ? aj : []) for (const e of a.jadwal || []) { if (!DM.waktuAjar(a, e)) tabrak.push(DM.namaAjar(a) + ' ' + HR[e.h] + ' di luar jam pelajaran'); const b = DM.bentrok(a, e, e).find(x => x.a.id > a.id || !DM.ajarDalam(x.a)); if (b) tabrak.push(HR[e.h] + ': ' + DM.namaAjar(a) + ' dengan ' + DM.namaAjar(b.a) + (b.jenis === 'guru' ? ' (' + guru(a) + ')' : '')); }
    const isi = !aj.length ? kosong(semuaG ? 'Belum ada pembagian mengajar semester ini.' : 'Belum ada kelas yang Anda ajar semester ini.', DM.boleh('ajar', 't') && h('a', { class: 'tbl utama', href: '#/ajar' }, 'Atur pembagian mengajar')) : st.lihat === 'kelas' ? perKelas(ambil('kelas', st.kelas), ubah) : st.lihat === 'guru' ? perGuru(ambil('pegawai', st.guru), aj, ubah) : perHari(aj);
    return h('div', null, kepala('Jadwal Mengajar', DM.periode() + (ubah ? '. Klik jam kosong untuk mengisi, atau seret pelajaran ke jam lain.' : ''), cx && kls.length > 0 && tbl('Cetak', cetak, { ik: 'cetak' }), cx && semuaG && tbl('Excel', excel, { ik: 'unduh', mati: !aj.length }), ubah && tbl('Jadwalkan otomatis', () => otomatis(aj), { c: 'utama', mati: !aj.length })),
      tabrak.length > 0 && h('div', { class: 'info peringatan' }, h('b', null, tabrak.length + ' jadwal perlu diperiksa'), h('ul', null, tabrak.slice(0, 5).map(x => h('li', null, x)))),
      ubah && kurang.length > 0 && h('p', { class: 'info' }, kurang.length + ' kelas ajar belum terjadwal penuh. ', 'Tekan Jadwalkan otomatis untuk mengisinya sekaligus.'),
      h('div', { class: 'saring' }, h('div', { class: 'tab' }, TAB.map(([v, l]) => h('button', { type: 'button', 'aria-pressed': String(st.lihat === v), onclick: () => { st.lihat = v; DM.gambar(); } }, l))), st.lihat === 'kelas' && kls.length > 0 && pilih(kls.map(k => [k.id, k.nama]), st.kelas, v => { st.kelas = v; DM.gambar(); }, 'Kelas'), st.lihat === 'guru' && semuaG && gr.length > 0 && pilih(gr.map(g => [g.id, g.nama]), st.guru, v => { st.guru = v; DM.gambar(); }, 'Guru')), isi);
  };
  function perHari(aj) {
    const id = new Set(aj.map(a => a.id)), hk = DM.hariKe(DM.tgl()), ada = [1, 2, 3, 4, 5, 6, 7].map(x => (x + hk - 2) % 7 + 1).map(x => [x, DM.jadwalHari(x, a => id.has(a.id))]).filter(x => x[1].length);
    return ada.length ? h('div', null, ada.map(([x, s]) => h('section', { class: 'kartu' }, h('h2', null, HR[x] + (x === hk ? ', hari ini' : '')), DM.daftarSlot(s, x === hk)))) : kosong('Jam mengajar belum diatur. Jadwal disusun Bidang Kurikulum.');
  }
  function perGuru(g, aj, ubah) {
    if (!g) return kosong('Belum ada guru.'); const mine = DM.ajarPeriode(a => a.guru === g.id), jp = mine.reduce((n, a) => n + +a.jp, 0), boleh = g.hariAjar || [], hari = [1, 2, 3, 4, 5, 6].concat(DM.jadwalHari(7, a => a.guru === g.id).length ? 7 : []);
    return h('div', null, h('p', { class: 'redup jarak-b' }, mine.length + ' kelas ajar, ' + jp + ' JP per pekan, ' + mine.reduce((n, a) => n + DM.jpTerjadwal(a), 0) + ' JP sudah terjadwal.'),
      ubah && h('fieldset', { class: 'hari-guru' }, h('legend', null, 'Hari bisa mengajar (dipakai saat menjadwalkan otomatis)'), [1, 2, 3, 4, 5, 6].map(x => h('label', { class: 'cek' }, h('input', { type: 'checkbox', checked: !boleh.length || boleh.includes(x), onchange: e => { let v = boleh.length ? boleh.slice() : [1, 2, 3, 4, 5, 6]; v = e.target.checked ? v.concat(x) : v.filter(y => y !== x); if (!v.length) { e.target.checked = true; return toast('Pilih paling sedikit satu hari.'); } simpan('pegawai', { id: g.id, hariAjar: v.length === 6 ? [] : v.sort() }); DM.gambar(); } }), HR[x]))),
      h('div', { class: 'pekan-guru' }, hari.map(x => { const s = DM.jadwalHari(x, a => a.guru === g.id); return h('section', null, h('h3', null, HR[x]), s.length ? s.map(({ a, e, w }) => h(ubah && DM.ajarDalam(a) ? 'button' : 'div', { class: 'pel', style: warna(a), type: ubah && DM.ajarDalam(a) ? 'button' : null, onclick: ubah && DM.ajarDalam(a) ? () => rincian(a, e) : null }, h('small', null, w.mulai + '-' + w.selesai), h('b', null, nm('mapel', a.mapel)), h('span', null, nm('kelas', a.kelas)))) : h('p', { class: 'redup' }, 'Kosong')); })));
  }

  /* ---------- Tabel satu kelas ---------- */
  function petak(k) {
    const at = DM.atur(k.program), jam = {}; at.hari.forEach(x => { jam[x] = DM.jamHari(k.program, k.jenjang, x, at); }); const isi = {};
    for (const a of DM.ajarPeriode(a => a.kelas === k.id)) for (const e of a.jadwal || []) for (let i = 0; i < e.n; i++) isi[e.h + '.' + (e.p + i)] = isi[e.h + '.' + (e.p + i)] || { a, e, awal: i === 0, n: Math.min(e.n, (jam[e.h] || []).length - e.p) };
    return { at, jam, isi, maks: Math.max(0, ...at.hari.map(x => jam[x].length)), dasar: DM.jamHari(k.program, k.jenjang, 0, at), jeda: at.jam[k.jenjang].jeda };
  }
  function tabelKelas(k, ubah) {
    const P = petak(k), br = [];
    for (let p = 0; p < P.maks; p++) br.push(h('tr', null, h('th', { scope: 'row' }, 'JP ' + (p + 1), h('small', null, P.dasar[p].mulai + '-' + P.dasar[p].selesai), P.jeda.filter(j => +j.s === p + 1 && p + 1 < P.maks).map(j => h('small', { class: 'jeda' }, 'lalu istirahat ' + j.m + ' menit'))), P.at.hari.map(x => {
      const c = P.isi[x + '.' + p]; if (c && !c.awal) return null; if (!P.jam[x][p]) return h('td', { class: 'tutup' });
      const turun = ubah && { ondragover: e => { e.preventDefault(); e.currentTarget.classList.add('atasnya'); }, ondragleave: e => e.currentTarget.classList.remove('atasnya'), ondrop: e => { e.preventDefault(); e.currentTarget.classList.remove('atasnya'); const [i, n] = e.dataTransfer.getData('text/plain').split('|'), a = ambil('ajar', i); if (a && a.kelas === k.id && a.jadwal[n]) pindah(a, a.jadwal[n], x, p); } };
      if (!c) return h('td', turun || null, ubah && h('button', { type: 'button', class: 'isi-jam', 'aria-label': 'Isi ' + HR[x] + ' JP ' + (p + 1), onclick: () => pasang(k, x, p) }, '+'));
      const isi = [h('b', null, nm('mapel', c.a.mapel)), h('span', null, guru(c.a)), c.a.ruang && h('small', null, c.a.ruang), c.e.k && h('small', null, 'Terkunci')];
      return h('td', Object.assign({ rowspan: c.n }, turun), ubah ? h('button', { type: 'button', class: 'pel', style: warna(c.a), draggable: 'true', ondragstart: e => e.dataTransfer.setData('text/plain', c.a.id + '|' + c.a.jadwal.indexOf(c.e)), onclick: () => rincian(c.a, c.e) }, isi) : h('div', { class: 'pel', style: warna(c.a) }, isi));
    })));
    return h('div', { class: 'gulir' }, h('table', { class: 'jadwal' }, h('thead', null, h('tr', null, h('th', null, 'Jam'), P.at.hari.map(x => h('th', { scope: 'col' }, HR[x], P.at.jam[k.jenjang].mulaiHari[x] && h('small', null, 'mulai ' + P.at.jam[k.jenjang].mulaiHari[x]))))), h('tbody', null, br)));
  }
  function perKelas(k, ubah) {
    if (!k) return kosong('Belum ada kelas.'); const kr = DM.ajarPeriode(a => a.kelas === k.id && DM.jpTerjadwal(a) < a.jp);
    return h('div', null, h('div', { class: 'kartu rapat' }, tabelKelas(k, ubah)), kr.length > 0 && h('p', { class: 'redup' }, 'Belum terjadwal: ' + kr.map(a => nm('mapel', a.mapel) + ' ' + (a.jp - DM.jpTerjadwal(a)) + ' JP').join(', ') + '.'));
  }
  const muat = (a, e) => !!DM.waktuAjar(a, e), sebab = b => b.jenis === 'guru' ? guru(b.a) + ' sedang mengajar ' + DM.namaAjar(b.a) : 'jam ini sudah diisi ' + nm('mapel', b.a.mapel);
  const ganti = (a, jadwal, teks) => { const batal = simpanBanyak('ajar', [{ id: a.id, jadwal }], 'menjadwalkan', DM.namaAjar(a)); DM.gambar(); toast(teks, 'Urungkan', () => { batal(); DM.gambar(); }); };
  function pindah(a, e, x, p) {
    if (e.h === x && e.p === p) return; const b = Object.assign({}, e, { h: x, p }); if (!muat(a, b)) return toast('Tidak cukup jam pelajaran di sana.');
    const t = DM.bentrok(a, b, e)[0]; if (t) return toast('Tidak bisa: ' + sebab(t) + '.'); ganti(a, a.jadwal.map(y => y === e ? b : y), nm('mapel', a.mapel) + ' dipindah ke ' + HR[x] + ' JP ' + (p + 1) + '.');
  }
  function pasang(k, x, p) {
    const aj = DM.ajarPeriode(a => a.kelas === k.id && DM.jpTerjadwal(a) < a.jp);
    const t = DM.panel(HR[x] + ' JP ' + (p + 1) + ', ' + k.nama, aj.length ? h('div', { class: 'pilihan' }, aj.map(a => { const sisa = a.jp - DM.jpTerjadwal(a); let n = Math.min(sisa, a.blok || 2), e, b; for (; n > 0; n--) { e = { h: x, p, n }; b = muat(a, e) ? DM.bentrok(a, e)[0] : { mentok: 1 }; if (!b) break; } return h('button', { type: 'button', disabled: !!b, onclick: () => { t(); ganti(a, (a.jadwal || []).concat({ h: x, p, n }), nm('mapel', a.mapel) + ' diisi ' + n + ' JP.'); } }, h('span', null, h('b', null, nm('mapel', a.mapel)), h('small', { class: 'blok redup' }, b ? (b.mentok ? 'jam tidak cukup' : sebab(b)) : guru(a))), h('span', null, 'sisa ' + sisa + ' JP')); })) : h('p', null, 'Semua mapel kelas ini sudah terjadwal penuh.'), null, { c: 'kecil' });
  }
  function rincian(a, e) {
    const w = DM.waktuAjar(a, e), t = DM.panel(DM.namaAjar(a), h('dl', { class: 'rinci' }, [['Guru', nm('pegawai', a.guru)], ['Waktu', HR[e.h] + (w ? ', ' + w.mulai + '-' + w.selesai : '')], ['Lama', e.n + ' JP']].map(([x, y]) => [h('dt', null, x), h('dd', null, y)])), [tbl('Keluarkan', () => { t(); ganti(a, a.jadwal.filter(y => y !== e), 'Dikeluarkan dari jadwal.'); }, { c: 'bahaya' }), tbl(e.k ? 'Buka kunci' : 'Kunci jam ini', () => { t(); const b = Object.assign({}, e); if (e.k) delete b.k; else b.k = 1; ganti(a, a.jadwal.map(y => y === e ? b : y), e.k ? 'Kunci dibuka.' : 'Dikunci. Penjadwalan otomatis tidak akan memindahkannya.'); })], { c: 'kecil' });
  }

  /* ---------- Otomatis, cetak, Excel ---------- */
  function otomatis(aj) {
    let ulang = false; const siap = aj.filter(a => ambil('pegawai', a.guru)), radio = (v, l, k) => h('label', { class: 'radio' }, h('input', { type: 'radio', name: 'cara-j', checked: ulang === v, onchange: () => { ulang = v; } }), h('span', null, h('b', null, l), h('small', null, k)));
    const b = tbl('Jadwalkan', () => { b.disabled = true; b.lastChild.textContent = 'Menyusun…'; setTimeout(() => {
      const r = DM.susunJadwal(siap, ulang), batal = simpanBanyak('ajar', r.baris, ulang ? 'menyusun ulang jadwal' : 'melengkapi jadwal', siap.length + ' kelas ajar'); t(); DM.gambar(); const urung = () => { DM.tutupPanel(); batal(); DM.gambar(); };
      if (r.gagal.length) DM.panel('Jadwal tersusun, ' + r.sisa + ' JP belum muat', h('ul', { class: 'baris' }, r.gagal.map(g => h('li', null, h('div', null, h('b', null, DM.namaAjar(ambil('ajar', g.id)) + ', ' + g.sisa + ' JP'), h('small', null, g.alasan))))), [tbl('Urungkan semua', urung), tbl('Lihat jadwal', () => DM.tutupPanel(), { c: 'utama' })]);
      else toast('Semua jam terjadwal tanpa bentrok.', 'Urungkan', urung);
    }, 30); }, { c: 'utama' });
    const t = DM.panel('Jadwalkan otomatis', h('div', { class: 'radio-grup' }, h('p', null, siap.length + ' kelas ajar dijadwalkan. Guru tidak akan mengajar dua kelas pada waktu yang sama, termasuk antara SMP dan SMA.'), siap.length < aj.length && h('p', { class: 'galat' }, aj.length - siap.length + ' kelas ajar dilewati karena belum ada gurunya.'), radio(false, 'Lengkapi yang belum', 'Jadwal yang ada dipertahankan, hanya digeser bila perlu.'), radio(true, 'Susun ulang semua', 'Mulai dari kosong. Hanya jam yang dikunci yang tetap.')), [b], { c: 'kecil' });
  }
  function cetak() {
    const kls = st.lihat === 'kelas' ? [ambil('kelas', st.kelas)] : null;
    if (kls) return DM.cetak('Jadwal Pelajaran ' + kls[0].nama, tabelKelas(kls[0], false), { kaki: DM.periode() + '.' });
    const id = new Set(DM.ajarku().map(a => a.id)), g = ambil('pegawai', st.guru), br = [].concat(...[1, 2, 3, 4, 5, 6, 7].map(x => DM.jadwalHari(x, a => st.lihat === 'guru' ? g && a.guru === g.id : id.has(a.id)).map(s => [HR[x], s.w.mulai + '-' + s.w.selesai, nm('mapel', s.a.mapel), nm('kelas', s.a.kelas), guru(s.a), s.a.ruang || ''])));
    DM.cetak('Jadwal Mengajar' + (st.lihat === 'guru' && g ? ' ' + g.nama : ''), tabel(['Hari', 'Jam', 'Mata pelajaran', 'Kelas', 'Guru', 'Ruang'], br, { c: 'polos' }), { kaki: DM.periode() + '.' });
  }
  function excel() {
    const b = DM.buatXlsx(DM.milikku('kelas').sort(DM.urutKelas).map(k => { const P = petak(k); return { nama: k.nama.replace(/[\\/?*[\]:]/g, ' ').slice(0, 31), kolom: [{ l: 'JP', lebar: 6 }, { l: 'Jam', lebar: 14 }].concat(P.at.hari.map(x => ({ l: HR[x], lebar: 30 }))), baris: Array.from({ length: P.maks }, (_, p) => [String(p + 1), P.dasar[p].mulai + '-' + P.dasar[p].selesai].concat(P.at.hari.map(x => { const c = P.isi[x + '.' + p]; return c ? nm('mapel', c.a.mapel) + ' (' + guru(c.a) + ')' : ''; }))) }; }));
    DM.unduh('jadwal-' + DM.periode().replace(/\W+/g, '-') + '.xlsx', b, b.type);
  }
})(window.DM);
