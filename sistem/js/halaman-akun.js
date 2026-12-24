/* Halaman Level admin dan Akun pengguna. */
(function (DM) {
  'use strict';
  const { h, ik, S, H, semua, ambil, simpan, hapus, toast, pil, tbl, kepala, kosong, pilih, tabel } = DM;
  const izinAda = o => Object.values(o || {}).filter(Boolean).length;

  // Tabel centang izin per halaman, dikelompokkan sesuai menu.
  // ambilIzin(p) dan setIzin(p, huruf) menentukan sumbernya; batas(p, aksi) = boleh diberikan atau tidak.
  function matriks({ ambilIzin, setIzin, batas, beda, mati }) {
    const kelompok = DM.KELOMPOK_IZIN.map(m => {
      const hal = m.isi.filter(i => DM.aksiHalaman(i[0])); if (!hal.length) return null;
      const ringkas = h('small'), cepat = h('select', { 'aria-label': 'Akses cepat ' + m.nama, disabled: mati }, [['', 'Atur sekaligus'], ['0', 'Tertutup'], ['l', 'Lihat saja'], ['ltu', 'Lihat, tambah, ubah'], ['ltuhsx', 'Semua']].map(([v, l]) => h('option', { value: v }, l)));
      const badan = h('div'), saring = (p, a) => DM.rapikanAksi(p, [...a].filter(x => batas(p, x) || ambilIzin(p).includes(x)).join(''));
      const gambar = () => {
        const buka = hal.filter(i => ambilIzin(i[0])).length; ringkas.textContent = buka ? buka + ' dari ' + hal.length + ' halaman' : 'Tertutup'; ringkas.className = buka ? '' : 'redup';
        badan.replaceChildren(h('div', { class: 'gulir' }, h('table', { class: 'izin' }, h('thead', null, h('tr', null, h('th', { scope: 'col' }, 'Halaman'), DM.AKSI.map(a => h('th', { scope: 'col' }, a[1])))), h('tbody', null, hal.map(([p, n]) => h('tr', { class: beda && beda(p) ? 'beda' : null }, h('th', { scope: 'row' }, n, beda && beda(p) && h('small', null, 'khusus akun ini')), DM.AKSI.map(([x, l]) => h('td', null, DM.aksiHalaman(p).includes(x) ? h('input', { type: 'checkbox', checked: ambilIzin(p).includes(x), disabled: mati || (!batas(p, x) && !ambilIzin(p).includes(x)), 'aria-label': l + ' ' + n, onchange: e => {
          let a = ambilIzin(p); a = e.target.checked ? a + x : x === 'l' ? '' : a.replace(x, ''); setIzin(p, DM.rapikanAksi(p, a)); const kunci = l + ' ' + n; gambar(); const b = badan.querySelector('[aria-label="' + kunci + '"]'); if (b) b.focus();
        } }) : h('span', { class: 'redup', 'aria-hidden': 'true' }, '·')))))))));
      };
      cepat.addEventListener('change', () => { if (cepat.value === '') return; hal.forEach(([p]) => setIzin(p, cepat.value === '0' ? '' : saring(p, cepat.value))); cepat.value = ''; gambar(); }); gambar();
      return h('details', { class: 'kel' }, h('summary', null, ik(m.ikon), h('b', null, m.nama), ringkas, ik('panah')), !mati && h('div', { class: 'cepat' }, cepat), badan);
    });
    return h('div', { class: 'matriks-izin' }, kelompok);
  }

  /* ---------- Level ---------- */
  function levelBaru(asal) {
    const r = { nama: asal ? asal.nama + ' (salinan)' : '', ket: '', dari: asal ? asal.id : '' }, g = h('p', { class: 'galat', role: 'alert' });
    const t = DM.panel('Level baru', h('form', { class: 'form satu', id: 'f-level', onsubmit: e => { e.preventDefault(); const n = r.nama.trim(); if (!n) { g.textContent = 'Isi nama level.'; return; } if (semua('level').some(x => x.nama.toLowerCase() === n.toLowerCase())) { g.textContent = 'Nama level ini sudah dipakai.'; return; } const d = ambil('level', r.dari), b = simpan('level', { nama: n, ket: r.ket.trim(), akses: d ? Object.assign({}, d.akses) : {} }); semua('level').push(semua('level').shift()); DM.simpanNanti(); t(); location.hash = '#/level/' + b.id; } },
      h('div', { class: 'isian' }, h('label', { for: 'lv-n' }, 'Nama level *'), h('input', { id: 'lv-n', placeholder: 'Contoh: Admin Keuangan', value: r.nama, oninput: e => { r.nama = e.target.value; } })), h('div', { class: 'isian' }, h('label', { for: 'lv-k' }, 'Keterangan'), h('input', { id: 'lv-k', value: r.ket, oninput: e => { r.ket = e.target.value; } })),
      h('div', { class: 'isian' }, h('label', { for: 'lv-d' }, 'Mulai dari'), pilih([['', 'Kosong, semua halaman tertutup']].concat(semua('level').filter(l => !l.penuh && !l.wali).map(l => [l.id, 'Salin izin ' + l.nama])), r.dari, v => { r.dari = v; }, 'Mulai dari', 'lv-d')), g), [h('button', { type: 'submit', class: 'tbl utama', form: 'f-level' }, 'Buat dan atur izin')]);
    document.getElementById('lv-n').focus();
  }
  H.level = function (i) {
    if (i) return ubahLevel(ambil('level', i));
    const jml = l => semua('akun').filter(a => a.level === l.id).length, total = [].concat(...DM.MENU.map(m => m.isi)).filter(x => DM.aksiHalaman(x[0])).length;
    return h('div', null, kepala('Level Admin', 'Level adalah paket izin. Satu level bisa dipakai banyak akun, dan perubahan di sini langsung berlaku untuk semuanya.', tbl('Level baru', () => levelBaru(), { ik: 'plus', c: 'utama' })),
      h('ul', { class: 'kartu daftar-level' }, semua('level').map(l => h('li', null, h('div', null, h('b', null, l.nama), h('p', null, l.ket || '')), h('span', { class: 'redup' }, l.penuh ? 'Semua halaman' : l.wali ? 'Data anaknya saja' : izinAda(l.akses) + ' dari ' + total + ' halaman'), h('a', { href: '#/akun', onclick: () => { stA.level = l.id; } }, jml(l) + ' akun'), h('div', { class: 'aksi-baris' }, l.tetap ? h('span', { class: 'pil' }, 'Bawaan, terkunci') : [h('a', { class: 'tbl mini', href: '#/level/' + l.id }, 'Atur izin'), tbl('Salin', () => levelBaru(l), { c: 'mini' }), tbl('', () => { if (jml(l)) return DM.panel('Belum bisa dihapus', h('p', null, l.nama + ' masih dipakai ' + jml(l) + ' akun. Pindahkan akun itu ke level lain dulu.'), null, { c: 'kecil' }); const b = hapus('level', l.id); DM.gambar(); toast('Level dihapus.', 'Urungkan', () => { b(); DM.gambar(); }); }, { ik: 'sampah', c: 'mini polos', judul: 'Hapus ' + l.nama })])))));
  };
  function ubahLevel(l) {
    if (!l || l.tetap) return kosong(l ? 'Level bawaan ini tidak bisa diubah.' : 'Level tidak ditemukan.', h('a', { href: '#/level' }, 'Kembali ke daftar level'));
    const n = semua('akun').filter(a => a.level === l.id).length, nama = h('input', { id: 'lv-nama', value: l.nama, onchange: e => { const v = e.target.value.trim(); if (!v || semua('level').some(x => x !== l && x.nama.toLowerCase() === v.toLowerCase())) { e.target.value = l.nama; return toast(v ? 'Nama level ini sudah dipakai.' : 'Nama level tidak boleh kosong.'); } simpan('level', { id: l.id, nama: v }); toast('Nama level disimpan.'); } });
    let dicatat = false;
    return h('div', null, h('a', { class: 'balik', href: '#/level' }, ik('kembali'), 'Level admin'), kepala('Izin ' + l.nama, 'Dipakai ' + n + ' akun. Perubahan tersimpan otomatis.'),
      h('div', { class: 'kartu form' }, h('div', { class: 'isian' }, h('label', { for: 'lv-nama' }, 'Nama level'), nama), h('div', { class: 'isian' }, h('label', { for: 'lv-ket' }, 'Keterangan'), h('input', { id: 'lv-ket', value: l.ket || '', onchange: e => simpan('level', { id: l.id, ket: e.target.value.trim() }) }))),
      matriks({ ambilIzin: p => l.akses[p] || '', batas: () => true, setIzin: (p, a) => { if (a) l.akses[p] = a; else delete l.akses[p]; simpan('level', { id: l.id, akses: l.akses }, dicatat); dicatat = true; } }));
  }

  /* ---------- Akun ---------- */
  const stA = { q: '', level: '' };
  const cakupan = a => DM.levelDari(a).wali ? (a.anak || []).map(i => (ambil('santri', i) || {}).nama).filter(Boolean).join(', ') || 'Belum ada anak' : [a.prog && 'Program ' + a.prog, a.jenjang, a.milik && 'santri yang diampu'].filter(Boolean).join(', ') || 'Semua santri';
  const utamaLain = a => semua('akun').some(x => x.id !== a.id && x.aktif && DM.penuh(x));
  H.akun = function () {
    const aku = DM.akun(), b = x => DM.boleh('akun', x), q = stA.q.toLowerCase(), tampak = semua('akun').filter(x => DM.penuh() || DM.dalamHakku(x)), lvT = semua('level').filter(l => DM.penuh() || tampak.some(x => x.level === l.id)); if (!lvT.some(l => l.id === stA.level)) stA.level = '';
    const a = tampak.filter(x => (!stA.level || x.level === stA.level) && (x.nama + ' ' + x.masuk).toLowerCase().includes(q)).sort((x, y) => semua('level').findIndex(l => l.id === x.level) - semua('level').findIndex(l => l.id === y.level) || DM.urutNama(x, y));
    const inp = h('input', { type: 'search', id: 'cari-akun', placeholder: 'Cari nama atau nama masuk', 'aria-label': 'Cari akun', value: stA.q, oninput: e => { stA.q = e.target.value; DM.gambar(); const x = document.getElementById('cari-akun'); x.focus(); x.setSelectionRange(stA.q.length, stA.q.length); } });
    const status = x => { const v = !x.aktif; if (!v && DM.penuh(x) && !utamaLain(x)) return toast('Harus ada paling sedikit satu Admin Utama yang aktif.'); simpan('akun', { id: x.id, aktif: v }); DM.gambar(); toast(x.nama + (v ? ' diaktifkan.' : ' dinonaktifkan.')); };
    return h('div', null, kepala('Akun Pengguna', DM.penuh() ? 'Setiap akun memakai satu level, lalu bisa diberi batas santri dan akses khusus sendiri.' : 'Anda hanya melihat dan mengelola akun yang haknya tidak melebihi hak Anda.', DM.penuh() && h('a', { class: 'tbl', href: '#/level' }, h('span', null, 'Atur level')), b('t') && tbl('Tambah akun', () => formAkun({}), { ik: 'plus', c: 'utama' })),
      h('p', { class: 'info' }, 'Kata sandi belum ada di versi percobaan. Untuk mencoba hak sebuah akun, tekan "Coba". Pengamanan sebenarnya dipasang di database saat sistem dionlinekan.'),
      h('div', { class: 'saring' }, h('label', { class: 'cari' }, ik('cari'), inp), pilih([['', 'Semua level']].concat(lvT.map(l => [l.id, l.nama])), stA.level, v => { stA.level = v; DM.gambar(); }, 'Level'), h('span', { class: 'redup' }, a.length + ' akun')),
      h('div', { class: 'kartu rapat' }, a.length ? tabel(['Nama', 'Level', 'Cakupan santri', 'Akses khusus', 'Status', ''], a.map(x => [h('div', null, h('b', null, x.nama), h('small', { class: 'blok redup' }, x.masuk)), DM.levelDari(x).nama, cakupan(x), izinAda2(x) ? izinAda2(x) + ' halaman' : '-', pil(x.aktif ? 'Aktif' : 'Nonaktif'),
        h('div', { class: 'aksi-baris' }, x.aktif && x.id !== aku.id && DM.penuh() && tbl('Coba', () => DM.masukSebagai(x.id), { c: 'mini' }), b('u') && (x.id !== aku.id || DM.penuh()) && [tbl('Ubah', () => formAkun(x), { c: 'mini' }), x.id !== aku.id && tbl(x.aktif ? 'Nonaktifkan' : 'Aktifkan', () => status(x), { c: 'mini' })], b('h') && x.id !== aku.id && tbl('', () => { if (DM.penuh(x) && x.aktif && !utamaLain(x)) return toast('Harus ada paling sedikit satu Admin Utama yang aktif.'); const u = hapus('akun', x.id); DM.gambar(); toast('Akun dihapus.', 'Urungkan', () => { u(); DM.gambar(); }); }, { ik: 'sampah', c: 'mini polos', judul: 'Hapus akun ' + x.nama }))])) : kosong('Tidak ada akun yang cocok.')));
  };
  const izinAda2 = a => Object.keys(a.khusus || {}).length;
  function formAkun(asal) {
    const aku = DM.akun(), penuh = DM.penuh(), r = Object.assign({ nama: '', masuk: '', level: '', prog: aku.prog || '', jenjang: aku.jenjang || '', aktif: true }, asal, { khusus: Object.assign({}, asal.khusus), anak: (asal.anak || []).slice() }), g = h('p', { class: 'galat', role: 'alert' }), badan = h('div'), diri = asal.id === aku.id; let berubah = false, bukaK = izinAda2(r) > 0;
    const lv = semua('level').filter(l => penuh || (l.wali ? true : !l.penuh && DM.dalamHakku({ level: l.id, prog: aku.prog, jenjang: aku.jenjang, milik: aku.milik, pegawai: aku.pegawai }))), lebih = semua('level').filter(l => !l.penuh && !lv.includes(l));
    const isi = (id, l, el, ket, lebar) => h('div', { class: 'isian' + (lebar ? ' lebar' : '') }, h('label', { for: id }, l), el, ket && h('small', { class: 'redup' }, ket));
    const teks = (k, id, o) => h('input', Object.assign({ id, value: r[k], oninput: e => { r[k] = e.target.value; berubah = true; g.textContent = ''; } }, o));
    const gambar = () => {
      const L = ambil('level', r.level), wali = L && L.wali, bebas = L && !L.penuh && !wali;
      badan.replaceChildren(); DM.tambah(badan, [h('div', { class: 'form' }, isi('ak-n', 'Nama *', teks('nama', 'ak-n')), isi('ak-m', 'Nama masuk atau email *', teks('masuk', 'ak-m', { autocomplete: 'off', autocapitalize: 'none' })),
        isi('ak-l', 'Level *', h('select', { id: 'ak-l', value: r.level, disabled: diri, onchange: e => { r.level = e.target.value; r.khusus = {}; bukaK = false; berubah = true; gambar(); } }, h('option', { value: '' }, 'Pilih level'), lv.map(l => h('option', { value: l.id }, l.nama)), lebih.map(l => h('option', { value: l.id, disabled: true }, l.nama + ' (melebihi hak Anda)'))), diri ? 'Level akun sendiri tidak bisa diubah.' : L && L.ket),
        !wali && isi('ak-p', 'Data pegawai', DM.pilihRef('pegawai', r.pegawai, v => { r.pegawai = v; berubah = true; }, 'ak-p')),
        wali && isi('ak-a', 'Anak', h('div', null, h('ul', { class: 'penghuni' }, r.anak.map(i => h('li', null, (ambil('santri', i) || {}).nama || '(terhapus)', tbl('Lepas', () => { r.anak = r.anak.filter(x => x !== i); berubah = true; gambar(); }, { c: 'mini' })))), DM.pilihRef('santri', '', v => { if (v && !r.anak.includes(v)) { r.anak.push(v); berubah = true; gambar(); } }, 'ak-a')), 'Bisa lebih dari satu anak.', 1),
        bebas && [isi('ak-pr', 'Batas program', pilih([['', 'Semua program']].concat(DM.PROG), r.prog, v => { r.prog = v; berubah = true; }, 'Batas program', 'ak-pr')), isi('ak-j', 'Batas jenjang', pilih([['', 'SMP & SMA']].concat(DM.JENJANG), r.jenjang, v => { r.jenjang = v; berubah = true; }, 'Batas jenjang', 'ak-j')),
          h('label', { class: 'cek lebar' }, h('input', { type: 'checkbox', id: 'ak-mi', checked: !!r.milik, onchange: e => { r.milik = e.target.checked; berubah = true; } }), 'Hanya santri yang diampu: halaqah, kelas, atau kamarnya')], g),
        bebas && h('section', { class: 'khusus' }, h('div', { class: 'jdl' }, h('div', null, h('h2', null, 'Akses khusus akun ini'), h('p', { class: 'redup' }, bukaK ? 'Centangan yang berbeda dari level hanya berlaku untuk akun ini.' : 'Saat ini sama persis dengan level ' + L.nama + '.')), bukaK ? tbl('Samakan dengan level', () => { r.khusus = {}; bukaK = false; berubah = true; gambar(); }, { c: 'mini' }) : tbl('Atur khusus', () => { bukaK = true; gambar(); }, { c: 'mini' })),
          bukaK && matriks({ ambilIzin: p => r.khusus[p] != null ? r.khusus[p] : L.akses[p] || '', beda: p => r.khusus[p] != null, batas: (p, x) => penuh || DM.izin(aku, p).includes(x), setIzin: (p, a) => { berubah = true; if (a === (L.akses[p] || '')) delete r.khusus[p]; else r.khusus[p] = a; } }))]);
      const pr = badan.querySelector('#ak-pr'), jn = badan.querySelector('#ak-j'); if (pr && aku.prog) pr.disabled = true; if (jn && aku.jenjang) jn.disabled = true;
    };
    const kirim = () => {
      const L = ambil('level', r.level), salah = t => { g.textContent = t; g.scrollIntoView({ block: 'center' }); }; r.nama = r.nama.trim(); r.masuk = r.masuk.trim().toLowerCase();
      if (!r.nama || !r.masuk) return salah('Isi nama dan nama masuk.'); if (/\s/.test(r.masuk)) return salah('Nama masuk tidak boleh memakai spasi.'); if (!L) return salah('Pilih level akun.');
      if (semua('akun').some(x => x.id !== r.id && x.masuk.toLowerCase() === r.masuk)) return salah('Nama masuk ini sudah dipakai akun lain.');
      if (L.wali && !r.anak.length) return salah('Pilih anak dari wali ini.'); if (L.penuh || L.wali) { r.prog = r.jenjang = ''; r.milik = false; r.khusus = {}; } if (L.wali) r.pegawai = ''; else r.anak = [];
      if (r.milik && !r.pegawai) return salah('Pilih data pegawainya dulu, agar santri yang diampu bisa dikenali.');
      if (asal.id && DM.penuh(asal) && !L.penuh && !utamaLain(asal)) return salah('Harus ada paling sedikit satu Admin Utama yang aktif.');
      if (!DM.dalamHakku(r)) return salah('Akun ini akan punya hak melebihi hak Anda. Kurangi levelnya, akses khususnya, atau cakupannya.');
      simpan('akun', r); tutup(); DM.gambar(); toast('Akun ' + r.nama + ' tersimpan.');
    };
    gambar(); const tutup = DM.panel(asal.id ? 'Ubah akun' : 'Tambah akun', badan, [tbl('Simpan akun', kirim, { c: 'utama' })], { c: 'lega', jaga: () => { if (berubah) { g.textContent = 'Isian belum disimpan. Tekan Simpan akun, atau tombol silang untuk membuang.'; return true; } } });
    if (!asal.id) document.getElementById('ak-n').focus();
  }
})(window.DM);
