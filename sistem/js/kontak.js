/* Nomor WhatsApp orang tua atau wali: pengisian banyak santri sekaligus dan tombol kirim pesan. */
(function (DM) {
  'use strict';
  const { h, ik, ambil, simpan, simpanBanyak, toast, H, S, tbl, kepala, kosong, bilah, pilih, rapiHp, salahHp } = DM;
  const KOLOM = [['hp_ayah', 'WA ayah', 'Ayah', 'ayah'], ['hp_ibu', 'WA ibu', 'Ibu', 'ibu'], ['hp', 'WA wali', 'Wali', 'wali']];
  DM.kontak = s => KOLOM.filter(([k]) => s && s[k] && !salahHp(s[k])).map(([k, , l, n]) => ({ k, hub: l, nama: s[n] || '', no: rapiHp(s[k]) }));

  /* ---------- Tombol WhatsApp: langsung bila satu nomor, memilih bila lebih, mengisi bila belum ada ---------- */
  DM.tombolWA = function (s, label, teks) {
    const a = DM.kontak(s), isi = h('span', null, label); if (a.length === 1) return h('a', { class: 'tbl', target: '_blank', rel: 'noopener', href: DM.wa(a[0].no, teks) }, ik('pesan'), isi);
    if (a.length) return tbl(label, () => { const t = DM.panel('Kirim ke siapa?', h('ul', { class: 'baris' }, a.map(x => h('li', null, h('div', null, h('b', null, x.nama || x.hub), h('small', null, (x.nama ? x.hub + ' · ' : '') + x.no)), h('a', { class: 'tbl utama', target: '_blank', rel: 'noopener', href: DM.wa(x.no, teks), onclick: () => t() }, ik('pesan'), h('span', null, 'Kirim'))))), null, { c: 'kecil' }); }, { ik: 'pesan' });
    return DM.boleh('santri', 'u') ? tbl('Isi nomor WA', () => isiNomor(s), { ik: 'pesan', judul: 'Nomor WA orang tua ' + s.nama + ' belum ada' }) : tbl('Nomor WA belum ada', null, { ik: 'pesan', mati: true });
  };
  function isiNomor(s) {
    const r = {}, galat = {}, id = k => 'wa-' + k, f = h('form', { class: 'form', id: 'f-wa', novalidate: true, onsubmit: e => { e.preventDefault(); let salah = ''; for (const [k] of KOLOM) { r[k] = rapiHp(r[k]); galat[k].textContent = salahHp(r[k]); if (salahHp(r[k])) salah = salah || k; } if (!salah && !KOLOM.some(([k]) => r[k])) { galat.hp_ayah.textContent = 'Isi paling sedikit satu nomor'; salah = 'hp_ayah'; } if (salah) return document.getElementById(id(salah)).focus(); simpan('santri', Object.assign({ id: s.id }, r)); t(); DM.gambar(); toast('Nomor WA ' + s.nama + ' tersimpan.'); } },
      KOLOM.map(([k, l, , n]) => { r[k] = s[k] || ''; return h('div', { class: 'isian' }, h('label', { for: id(k) }, l + (s[n] ? ' (' + s[n] + ')' : '')), h('input', { id: id(k), type: 'tel', inputmode: 'tel', autocomplete: 'off', placeholder: '0812…', value: r[k], oninput: e => { r[k] = e.target.value; galat[k].textContent = ''; } }), galat[k] = h('small', { class: 'galat', role: 'alert' })); }));
    const t = DM.panel('Nomor WA orang tua ' + s.nama, f, [h('button', { type: 'submit', class: 'tbl utama', form: 'f-wa' }, 'Simpan')]);
  }

  /* ---------- Halaman pengisian cepat ---------- */
  const st = { q: '', k: '', t: '' }, rapi = t => String(t || '').toLowerCase().replace(/\s+/g, ' ').trim(), punya = s => DM.kontak(s).length > 0, salah = s => KOLOM.some(([k]) => salahHp(s[k]));
  let tahan = null; // Santri yang sedang diisi tetap tampil sampai pilihan diganti, supaya barisnya tidak lompat
  H['nomor-wa'] = function () {
    const sn = DM.santri(), kls = [...new Set(sn.map(s => s.kelas))].map(i => ambil('kelas', i)).filter(Boolean).sort((a, b) => DM.tingkat(a) - DM.tingkat(b) || DM.urutNama(a, b)); if (!kls.some(k => k.id === st.k)) st.k = '';
    if (!st.t) st.t = sn.some(s => !punya(s)) ? 'belum' : 'semua'; const lulus = { semua: () => true, belum: s => !punya(s), salah }, dasar = sn.filter(s => (!st.k || s.kelas === st.k) && (!st.q || rapi(s.nama).includes(rapi(st.q)))), kunci = [st.k, st.t, st.q, S.prog, S.jenjang, S.akun].join('|'); if (!tahan || tahan.kunci !== kunci) tahan = { kunci, id: new Set(dasar.filter(lulus[st.t]).map(s => s.id)) };
    const a = dasar.filter(s => tahan.id.has(s.id) || lulus[st.t](s)), angka = h('div', { class: 'kemajuan-wa', 'aria-live': 'polite' }), tab = h('div', { class: 'tab' }), masuk = [];
    const ringkas = () => { const n = sn.filter(punya).length; angka.replaceChildren(h('p', null, h('b', null, n + ' dari ' + sn.length), ' santri sudah punya nomor WA orang tua atau wali'), bilah(sn.length ? 100 * n / sn.length : 0)); tab.replaceChildren(...[['belum', 'Belum ada nomor'], ['semua', 'Semua'], ['salah', 'Nomor salah']].map(([v, l]) => { const n = dasar.filter(lulus[v]).length; return (v !== 'salah' || n > 0 || st.t === v) && h('button', { type: 'button', 'aria-pressed': String(st.t === v), onclick: () => { st.t = v; tahan = null; DM.gambar(); } }, l, h('b', null, n)); }).filter(Boolean)); };
    const satu = (s, k, l, i) => {
      const g = h('small', { class: 'galat' }), e = h('input', { type: 'tel', inputmode: 'tel', autocomplete: 'off', placeholder: '0812…', value: s[k] || '', 'aria-label': l + ' ' + s.nama, 'data-b': i, 'data-k': k, oninput: () => { g.textContent = ''; }, onchange: () => simpanSatu(), onkeydown: x => { if (x.key !== 'Enter') return; x.preventDefault(); const n = masuk[i + 1]; simpanSatu(); if (n) n[k].focus(); }, onpaste: x => tempel(x, i, k) });
      // Nomor yang salah tidak disimpan dulu, tetapi tetap terlihat supaya bisa dibetulkan
      const simpanSatu = () => { const v = rapiHp(e.value), x = salahHp(v); e.value = v; g.textContent = x; e.setAttribute('aria-invalid', String(!!x)); if (x || v === (ambil('santri', s.id)[k] || '')) return !x; simpan('santri', { id: s.id, [k]: v }); ringkas(); return true; };
      const x = salahHp(s[k]); g.textContent = x; masuk[i] = Object.assign(masuk[i] || {}, { [k]: e }); return h('td', { 'data-l': l }, e, g);
    };
    function tempel(e, i, k) {
      const t = e.clipboardData.getData('text'); if (!/[\t\n]/.test(t.trim())) return; e.preventDefault(); const b = t.replace(/\r?\n$/, '').split(/\r?\n/).map(x => x.split('\t')), m = KOLOM.findIndex(x => x[0] === k), ubah = [], galat = [];
      b.forEach((r, n) => { const s = a[i + n]; if (!s) return; const o = { id: s.id }; r.forEach((v, j) => { const K = KOLOM[m + j]; if (!K || !v.trim()) return; if (salahHp(v)) galat.push([i + n, K[0], v.trim()]); else o[K[0]] = rapiHp(v); }); if (Object.keys(o).length > 1) ubah.push(o); });
      const batal = ubah.length ? simpanBanyak('santri', ubah, 'mengubah', 'Nomor WA ' + ubah.length + ' santri') : null; DM.gambar(); galat.forEach(([n, x, v]) => { const y = document.querySelector('.isi-wa [data-b="' + n + '"][data-k="' + x + '"]'); if (y) { y.value = v; y.dispatchEvent(new Event('change')); } });
      toast('Nomor ' + ubah.length + ' santri tersimpan.' + (galat.length ? ' ' + galat.length + ' nomor salah ditandai merah.' : '') + (b.length > a.length - i ? ' Baris yang lebih dari daftar tidak dipakai.' : ''), batal && 'Urungkan', batal && (() => { batal(); DM.gambar(); }));
    }
    ringkas();
    return h('div', null, kepala('Nomor WA Orang Tua', 'Cukup isi satu nomor untuk setiap santri. Tersimpan otomatis setiap pindah kolom.', DM.boleh('tambah-santri') && DM.unduhTemplatSantri && DM.boleh('santri', 'x') && tbl('Isi lewat Excel', () => { const t = DM.panel('Isi nomor WA lewat Excel', h('ol', { class: 'langkah' }, h('li', null, 'Unduh daftar santri yang sudah berisi nama dan kelas.'), h('li', null, 'Isi kolom WhatsApp ayah, ibu, atau wali. Kolom lain biarkan.'), h('li', null, 'Unggah lagi. Santri yang nama dan kelasnya sama akan diperbarui, tidak menjadi santri baru.')), [tbl('Unduh daftar', () => DM.unduhTemplatSantri(true), { ik: 'unduh' }), h('a', { class: 'tbl utama', href: '#/tambah-santri/unggah', onclick: () => t() }, ik('unggah'), h('span', null, 'Unggah hasilnya'))]); }, { ik: 'unduh' })),
      h('section', { class: 'kartu' }, angka), h('div', { class: 'saring' }, h('label', { class: 'cari' }, ik('cari'), h('input', { type: 'search', placeholder: 'Cari nama santri', 'aria-label': 'Cari nama santri', value: st.q, onchange: e => { st.q = e.target.value; DM.gambar(); } })), pilih([['', 'Semua kelas']].concat(kls.map(k => [k.id, k.nama])), st.k, v => { st.k = v; DM.gambar(); }, 'Kelas'), tab),
      a.length ? h('section', { class: 'kartu rapat' }, h('p', { class: 'ket-tabel' }, 'Tekan Enter untuk turun ke santri berikutnya. Deretan nomor dari Excel bisa langsung ditempel di sini.'), h('div', { class: 'gulir' }, h('table', { class: 'isi-cepat isi-wa' }, h('thead', null, h('tr', null, h('th', { scope: 'col' }, 'Santri'), KOLOM.map(k => h('th', { scope: 'col' }, k[1])))), h('tbody', null, a.map((s, i) => h('tr', null, h('th', { scope: 'row' }, h('a', { href: '#/profil/' + s.id }, s.nama), h('small', null, (ambil('kelas', s.kelas) || {}).nama || 'Tanpa kelas', s.wali && ' · ' + s.wali)), KOLOM.map(([k, l]) => satu(s, k, l, i)))))))) : kosong(st.t === 'belum' && !st.q ? 'Semua santri di pilihan ini sudah punya nomor.' : 'Tidak ada santri yang cocok.'));
  };
})(window.DM);
