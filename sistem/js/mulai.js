/* Kerangka halaman: menu, pencarian cepat, dan perpindahan halaman. */
(function (DM) {
  'use strict';
  const { h, ik, semua, S, H, tbl, pilih, pref } = DM, app = document.getElementById('app');
  Object.assign(S, pref.baca('status', {})); if (!DM.PERAN[S.peran]) S.peran = 'admin';
  const d = DM.simpanan.baca(); d && d.tabel ? DM.gantiSemua(d) : DM.gantiSemua(DM.buatContoh());
  const simpanS = () => pref.tulis('status', S), tema = () => { S.tema ? document.documentElement.dataset.theme = S.tema : delete document.documentElement.dataset.theme; }; tema();
  const rute = () => { const [a, b] = location.hash.replace(/^#\/?/, '').split('/').map(x => { try { return decodeURIComponent(x); } catch (e) { return ''; } }); return [a || 'beranda', b]; };
  const menuBoleh = () => DM.MENU.filter(m => m.id === 'atur' ? S.peran === 'admin' : DM.hak(m.id) > 0);
  let isi, laci, dulu = '';
  const tutupLaci = () => document.body.classList.remove('laci');

  function cariCepat() {
    if (S.peran === 'wali') return;
    const hasil = h('div', { class: 'hasil' }), inp = h('input', { type: 'search', placeholder: 'Cari santri, pegawai, atau menu', 'aria-label': 'Cari', oninput: () => gambar(), onkeydown: e => { if (e.key === 'Enter') { const a = hasil.querySelector('a'); if (a) a.click(); } if (e.key === 'ArrowDown') { const a = hasil.querySelector('a'); if (a) { e.preventDefault(); a.focus(); } } } });
    const gambar = () => {
      const q = inp.value.trim().toLowerCase(), ada = x => String(x || '').toLowerCase().includes(q), o = [];
      menuBoleh().forEach(m => m.isi.forEach(i => { if (ada(i[1]) || ada(m.nama)) o.push([i[1], m.nama, '#/' + i[0], m.ikon]); }));
      const org = !q ? [] : [].concat(DM.hak('santri') ? semua('santri').filter(s => ada(s.nama) || ada(s.nis)).map(s => [s.nama, 'Santri · ' + ((DM.ambil('kelas', s.kelas) || {}).nama || '-'), '#/profil/' + s.id, 'santri']) : [], DM.hak('pegawai') ? semua('pegawai').filter(p => ada(p.nama)).map(p => [p.nama, p.jabatan, '#/pegawai', 'tas']) : []);
      const a = org.slice(0, 8).concat(o.slice(0, q ? 8 : 10)); hasil.replaceChildren(...(a.length ? a.map(([n, k, u, i]) => h('a', { href: u, onclick: () => t(), onkeydown: e => { const x = e.key === 'ArrowDown' ? e.currentTarget.nextSibling : e.key === 'ArrowUp' ? e.currentTarget.previousSibling || inp : null; if (x) { e.preventDefault(); x.focus(); } } }, ik(i), h('span', null, h('b', null, n), h('small', null, k)))) : [h('p', { class: 'redup' }, 'Tidak ditemukan.')]));
    };
    const t = DM.panel('Pencarian', h('div', null, h('label', { class: 'cari besar' }, ik('cari'), inp), hasil), null, { c: 'pencarian' }); gambar(); inp.focus();
  }
  addEventListener('keydown', e => { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); cariCepat(); } });

  function kerangka() {
    const [r] = rute(), aktif = DM.grupDari(r) || (r === 'profil' ? 'santri' : ''), t = (a, i, l) => h('a', { href: '#/' + a, class: 'm1' + (r === a ? ' on' : ''), 'aria-current': r === a ? 'page' : null }, ik(i), l);
    laci = h('aside', { class: 'sisi' }, h('a', { class: 'merek', href: '#/beranda' }, h('img', { src: DM.LOGO || '../assets/logo.png', alt: '' }), h('span', null, h('b', null, 'Darul Marhamah'), h('small', null, 'Sistem sekolah & asrama'))), h('nav', { 'aria-label': 'Menu utama' }, t('beranda', 'beranda', 'Beranda'), menuBoleh().map(m => h('details', { open: m.id === aktif }, h('summary', { class: m.id === aktif ? 'on' : '' }, ik(m.ikon), m.nama, ik('panah')), m.isi.map(i => h('a', { href: '#/' + i[0], class: r === i[0] ? 'on' : '', 'aria-current': r === i[0] ? 'page' : null }, i[1])))), S.peran !== 'wali' && h('a', { class: 'm1', href: 'https://darulmarhamahabs.my.id/guru/', target: '_blank', rel: 'noopener' }, ik('tautan'), 'Portal Guru')));
    isi = h('main', { id: 'isi', tabindex: '-1' });
    const gantiP = v => { S.peran = v; simpanS(); location.hash = '#/beranda'; gambar(); }, wl = S.peran === 'wali', gelap = () => S.tema ? S.tema === 'dark' : matchMedia('(prefers-color-scheme:dark)').matches;
    app.replaceChildren(h('a', { class: 'lompat', href: '#isi', onclick: e => { e.preventDefault(); isi.focus(); } }, 'Lompat ke isi'), laci, h('div', { class: 'lapis', onclick: tutupLaci }), h('div', { class: 'utama-k' }, h('div', { class: 'atas' }, h('button', { type: 'button', class: 'ikon menu', 'aria-label': 'Buka menu', onclick: () => document.body.classList.add('laci') }, ik('menu')), !wl && h('button', { type: 'button', class: 'kotak-cari', onclick: cariCepat }, ik('cari'), h('span', null, 'Cari santri atau menu'), h('kbd', null, 'Ctrl K')), h('div', { class: 'cakup' }, !wl && pilih([['', 'Semua program']].concat(DM.PROG), S.prog, v => { S.prog = v; simpanS(); gambar(); }, 'Program'), !wl && pilih([['', 'SMP & SMA']].concat(DM.JENJANG), S.jenjang, v => { S.jenjang = v; simpanS(); gambar(); }, 'Jenjang'), h('label', { class: 'peran' }, h('span', null, 'Masuk sebagai'), pilih(Object.entries(DM.PERAN), S.peran, gantiP, 'Masuk sebagai'))), h('button', { type: 'button', class: 'ikon', 'aria-label': 'Ganti tema terang atau gelap', onclick: () => { S.tema = gelap() ? 'light' : 'dark'; simpanS(); tema(); } }, ik('bulan'))), h('p', { class: 'contoh' }, DM.data().kosong ? 'Versi percobaan. Data hanya tersimpan di browser ini.' : 'Versi percobaan dengan data contoh. Semua nama karangan, dan data hanya tersimpan di browser ini.'), isi),
      h('nav', { class: 'bawah', 'aria-label': 'Menu cepat' }, [['beranda', 'beranda', 'Beranda', 1], ['santri', 'santri', 'Santri', DM.hak('santri')], ['setoran-ziyadah', 'buku', 'Setoran', DM.hak('tahfidz')], ['izin', 'perisai', 'Izin', DM.hak('asrama')]].filter(x => x[3]).map(([a, i, l]) => h('a', { href: '#/' + a, class: r === a ? 'on' : '' }, ik(i), l)), h('button', { type: 'button', onclick: () => document.body.classList.add('laci') }, ik('menu'), 'Menu')));
  }
  function gambar() {
    if (DM.saatPindah) { const f = DM.saatPindah; DM.saatPindah = null; f(); }
    const [r, p] = rute(), kunci = r + '/' + (p || ''), y = scrollY, g = DM.grupDari(r), sy = laci ? laci.querySelector('nav').scrollTop : 0; kerangka(); laci.querySelector('nav').scrollTop = sy;
    let el; if (r !== 'beranda' && r !== 'profil' && !(g === 'atur' ? S.peran === 'admin' : g && DM.hak(g) > 0)) el = DM.kosong(g ? 'Peran ' + DM.PERAN[S.peran] + ' tidak punya akses ke halaman ini.' : 'Halaman tidak ditemukan.', h('a', { href: '#/beranda' }, 'Kembali ke beranda'));
    else try { el = H[r] && r !== 'wali' ? H[r](p) : DM.halamanTabel(r); } catch (e) { console.error(e); el = DM.kosong('Halaman ini gagal dibuka: ' + e.message, h('a', { href: '#/cadangan' }, 'Buka cadangan data')); }
    isi.append(el); const j = el.querySelector && el.querySelector('h1'); document.title = (j && r !== 'beranda' ? j.textContent + ' | ' : '') + 'Sistem Darul Marhamah'; scrollTo(0, dulu === kunci ? y : 0); dulu = kunci;
  }
  DM.gambar = gambar; addEventListener('hashchange', () => { tutupLaci(); DM.tutupPanel(); gambar(); }); gambar();
})(window.DM);
