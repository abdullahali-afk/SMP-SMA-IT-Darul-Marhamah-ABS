/* Kerangka halaman: menu, pencarian cepat, dan perpindahan halaman. */
(function (DM) {
  'use strict';
  const { h, ik, semua, S, H, tbl, pilih, pref } = DM, app = document.getElementById('app');
  Object.assign(S, pref.baca('status', {})); delete S.peran;
  const d = DM.simpanan.baca(); d && d.tabel ? DM.gantiSemua(d) : DM.gantiSemua(DM.buatContoh()); const kabar = DM.isiBawaan(!(d && d.tabel));
  const simpanS = DM.simpanStatus = () => pref.tulis('status', S), tema = () => { S.tema ? document.documentElement.dataset.theme = S.tema : delete document.documentElement.dataset.theme; }; tema();
  const rute = () => { const [a, b] = location.hash.replace(/^#\/?/, '').split('/').map(x => { try { return decodeURIComponent(x); } catch (e) { return ''; } }); return [a || 'beranda', b]; };
  const menuBoleh = () => DM.MENU.map(m => Object.assign({}, m, { isi: m.isi.filter(i => DM.boleh(i[0])) })).filter(m => m.isi.length);
  let isi, laci, dulu = '';
  const tutupLaci = () => document.body.classList.remove('laci');

  function cariCepat() {
    if (DM.isWali()) return;
    const hasil = h('div', { class: 'hasil' }), inp = h('input', { type: 'search', placeholder: 'Cari santri, pegawai, atau menu', 'aria-label': 'Cari', oninput: () => gambar(), onkeydown: e => { if (e.key === 'Enter') { const a = hasil.querySelector('a'); if (a) a.click(); } if (e.key === 'ArrowDown') { const a = hasil.querySelector('a'); if (a) { e.preventDefault(); a.focus(); } } } });
    const gambar = () => {
      const q = inp.value.trim().toLowerCase(), ada = x => String(x || '').toLowerCase().includes(q), o = [];
      menuBoleh().forEach(m => m.isi.forEach(i => { if (ada(i[1]) || ada(m.nama)) o.push([i[1], m.nama, '#/' + i[0], m.ikon]); }));
      const org = !q ? [] : [].concat(DM.boleh('santri') ? DM.milikku('santri').filter(s => ada(s.nama) || ada(s.nis)).map(s => [s.nama, 'Santri · ' + ((DM.ambil('kelas', s.kelas) || {}).nama || '-'), '#/profil/' + s.id, 'santri']) : [], DM.boleh('pegawai') ? DM.milikku('pegawai').filter(p => ada(p.nama)).map(p => [p.nama, p.jabatan, '#/pegawai', 'tas']) : []);
      const a = org.slice(0, 8).concat(o.slice(0, q ? 8 : 10)); hasil.replaceChildren(...(a.length ? a.map(([n, k, u, i]) => h('a', { href: u, onclick: () => t(), onkeydown: e => { const x = e.key === 'ArrowDown' ? e.currentTarget.nextSibling : e.key === 'ArrowUp' ? e.currentTarget.previousSibling || inp : null; if (x) { e.preventDefault(); x.focus(); } } }, ik(i), h('span', null, h('b', null, n), h('small', null, k)))) : [h('p', { class: 'redup' }, 'Tidak ditemukan.')]));
    };
    const t = DM.panel('Pencarian', h('div', null, h('label', { class: 'cari besar' }, ik('cari'), inp), hasil), null, { c: 'pencarian' }); gambar(); inp.focus();
  }
  addEventListener('keydown', e => { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); cariCepat(); } });

  // Menu yang panjang dilipat per bagian, menu pendek cukup diberi judul kecil
  function isiMenu(m, r) {
    const t = i => h('a', { href: '#/' + i[0], class: r === i[0] ? 'on' : '', 'aria-current': r === i[0] ? 'page' : null }, i[1]), bag = [...new Set(m.isi.map(i => i[3]))];
    if (m.isi.length <= 14 || bag.length < 2) return m.isi.map((i, n) => [i[3] && i[3] !== (m.isi[n - 1] || [])[3] && h('h4', null, i[3]), t(i)]);
    return bag.map(b => { const a = m.isi.filter(i => i[3] === b); return h('details', { class: 'anak', open: a.some(i => i[0] === r) }, h('summary', null, b, ik('panah')), a.map(t)); });
  }
  function kerangka() {
    const [r] = rute(), aktif = DM.grupDari(r) || (r === 'profil' ? 'santri' : ''), t = (a, i, l) => h('a', { href: '#/' + a, class: 'm1' + (r === a ? ' on' : ''), 'aria-current': r === a ? 'page' : null }, ik(i), l);
    laci = h('aside', { class: 'sisi' }, h('a', { class: 'merek', href: '#/beranda' }, h('img', { src: DM.LOGO || '../assets/logo.png', alt: '' }), h('span', null, h('b', null, 'Darul Marhamah'), h('small', null, 'Sistem sekolah & asrama'))), h('nav', { 'aria-label': 'Menu utama' }, t('beranda', 'beranda', 'Beranda'), menuBoleh().map(m => h('details', { open: m.id === aktif }, h('summary', { class: m.id === aktif ? 'on' : '' }, ik(m.ikon), m.nama, ik('panah')), isiMenu(m, r))), !DM.isWali() && h('a', { class: 'm1', href: 'https://darulmarhamahabs.my.id/guru/', target: '_blank', rel: 'noopener' }, ik('tautan'), 'Portal Guru')));
    isi = h('main', { id: 'isi', tabindex: '-1' });
    const aku = DM.akun(), wl = DM.isWali(), gelap = () => S.tema ? S.tema === 'dark' : matchMedia('(prefers-color-scheme:dark)').matches;
    app.replaceChildren(h('a', { class: 'lompat', href: '#isi', onclick: e => { e.preventDefault(); isi.focus(); } }, 'Lompat ke isi'), laci, h('div', { class: 'lapis', onclick: tutupLaci }), h('div', { class: 'utama-k' }, h('div', { class: 'atas' }, h('button', { type: 'button', class: 'ikon menu', 'aria-label': 'Buka menu', onclick: () => document.body.classList.add('laci') }, ik('menu')), !wl && h('button', { type: 'button', class: 'kotak-cari', onclick: cariCepat }, ik('cari'), h('span', null, 'Cari santri atau menu'), h('kbd', null, 'Ctrl K')), h('div', { class: 'cakup' }, !wl && !aku.prog && pilih([['', 'Semua program']].concat(DM.PROG), S.prog, v => { S.prog = v; simpanS(); gambar(); }, 'Program'), !wl && !aku.jenjang && pilih([['', 'SMP & SMA']].concat(DM.JENJANG), S.jenjang, v => { S.jenjang = v; simpanS(); gambar(); }, 'Jenjang'), DM.sambung.terkunci() ? h('span', { class: 'peran nama-akun' }, aku.nama) : h('label', { class: 'peran' }, h('span', null, 'Masuk sebagai'), pilih(semua('akun').filter(a => a.aktif).map(a => [a.id, a.nama.replace(/,.*$/, '') + (a.nama === DM.levelDari(a).nama ? '' : ' (' + DM.levelDari(a).nama + ')')]), aku.id, DM.masukSebagai, 'Masuk sebagai'))), h('button', { type: 'button', class: 'ikon', 'aria-label': 'Ganti tema terang atau gelap', onclick: () => { S.tema = gelap() ? 'light' : 'dark'; simpanS(); tema(); } }, ik('bulan'))), DM.daring() ? DM.bilahSambungan() : h('p', { class: 'contoh' }, DM.data().asli ? 'Versi percobaan berisi data asli' + (DM.data().asli === 2 ? ' yang tercampur data contoh' : '') + '. Data hanya tersimpan di browser ini, jangan dibagikan ke luar sekolah.' : DM.data().kosong ? 'Versi percobaan. Data hanya tersimpan di browser ini.' : 'Versi percobaan dengan data contoh. Semua nama karangan, dan data hanya tersimpan di browser ini.'), isi),
      h('nav', { class: 'bawah', 'aria-label': 'Menu cepat' }, [['beranda', 'beranda', 'Beranda', 1], ['santri', 'santri', 'Santri', DM.boleh('santri')], ['absen-halaqah', 'cek', 'Absensi', DM.boleh('absen-halaqah', 'u') && !DM.boleh('izin')], ['setoran-ziyadah', 'buku', 'Setoran', DM.boleh('setoran-ziyadah')], ['izin', 'perisai', 'Izin', DM.boleh('izin')]].filter(x => x[3]).map(([a, i, l]) => h('a', { href: '#/' + a, class: r === a ? 'on' : '' }, ik(i), l)), h('button', { type: 'button', onclick: () => document.body.classList.add('laci') }, ik('menu'), 'Menu')));
  }
  function gambar() {
    if (DM.saatPindah) { const f = DM.saatPindah; DM.saatPindah = null; f(); }
    const [r, p] = rute(), kunci = r + '/' + (p || ''), y = scrollY, g = DM.grupDari(r), sy = laci ? laci.querySelector('nav').scrollTop : 0; kerangka(); laci.querySelector('nav').scrollTop = sy;
    let el; if (r !== 'beranda' && r !== 'profil' && !(g && DM.boleh(r))) el = DM.kosong(g ? 'Akun ' + DM.akun().nama + ' tidak punya akses ke halaman ini.' : 'Halaman tidak ditemukan.', h('a', { href: '#/beranda' }, 'Kembali ke beranda'));
    else try { el = H[r] && r !== 'wali' ? H[r](p) : DM.halamanTabel(r); } catch (e) { console.error(e); el = DM.kosong('Halaman ini gagal dibuka: ' + e.message, h('a', { href: '#/beranda' }, 'Kembali ke beranda')); }
    isi.append(el); const j = el.querySelector && el.querySelector('h1'); document.title = (j && r !== 'beranda' ? j.textContent + ' | ' : '') + 'Sistem Darul Marhamah'; scrollTo(0, dulu === kunci ? y : 0); dulu = kunci;
  }
  DM.masukSebagai = i => { const f = DM.saatPindah; DM.saatPindah = null; if (f) f(); S.akun = i; S.prog = S.jenjang = S.anak = ''; simpanS(); if (location.hash === '#/beranda') gambar(); else location.hash = '#/beranda'; };
  DM.gambar = gambar; addEventListener('hashchange', () => { tutupLaci(); DM.tutupPanel(); gambar(); }); gambar(); if (kabar) DM.kabarBawaan(); DM.sambung.nyala();
})(window.DM);
