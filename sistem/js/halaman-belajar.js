/* Halaqah: setoran, target, dan capaian. Halaman dihitung menurut mushaf Madinah (mushaf.js). */
(function (DM) {
  'use strict';
  const { h, ik, semua, ambil, simpan, toast, fTgl, angka, S, H, pil, tbl, kepala, kosong, bilah, pilih, tabel, Q } = DM;
  const nm = (t, i) => (ambil(t, i) || {}).nama || '-';
  const JENIS = {
    ziyadah: { nama: 'Setoran Ziyadah', ket: 'Hafalan baru. Isi surah dan ayatnya, jumlah halaman dihitung sendiri menurut mushaf Madinah.' },
    murojaah: { nama: "Setoran Muroja'ah", ket: 'Mengulang hafalan lama. Isi juz dan halaman mushaf Madinah yang dibaca.' },
    tahsin: { nama: 'Tahsin', ket: 'Perbaikan bacaan per jilid.', kol: [['jilid', 'Jilid', 'teks', 'Jilid 3'], ['hlm', 'Halaman', 'bil', '2']] },
    bahasa: { nama: 'Halaqah Bahasa', ket: 'Kehadiran dan setoran kosakata.', kol: [['kata', 'Kosakata', 'bil', '5'], ['ket', 'Catatan', 'teks', '']] }
  };
  const NAMA_H = { H: 'Hadir', I: 'Izin', S: 'Sakit', A: 'Alpa' }, bulat = n => Math.round(n * 100) / 100, bilangan = n => angka(n, 1), panjang = n => bilangan(n) + ' halaman (' + Math.max(1, Math.round(n * Q.BARIS)) + ' baris)';
  DM.tombolHadir = (nilai, nama, ubah, klik) => h('div', { class: 'hisa', role: 'group', 'aria-label': 'Kehadiran ' + nama }, Object.keys(NAMA_H).map(x => h('button', { type: 'button', disabled: !ubah, class: 'h-' + x + (nilai === x ? ' on' : ''), 'aria-pressed': String(nilai === x), 'aria-label': NAMA_H[x], title: NAMA_H[x], onclick: () => klik(nilai === x ? '' : x) }, x)));
  // Pilihan halaqah dan tanggal dipakai bersama oleh absensi dan semua halaman setoran
  const st = DM.stHalaqah = { halaqah: '', tgl: '' };
  DM.pilihHalaqah = function () {
    const kini = DM.tgl(), hq = DM.kelompokHalaqah(); if (!st.tgl || st.tgl > kini) st.tgl = kini; if (!hq.some(q => q.id === st.halaqah)) st.halaqah = (hq[0] || {}).id;
    const ganti = (k, v) => { if (DM.saatPindah) DM.saatPindah(); st[k] = v > kini && k === 'tgl' ? kini : v; DM.gambar(); }, q = hq.find(x => x.id === st.halaqah);
    return { hq, q, alat: [pilih(hq.map(x => [x.id, x.nama]), st.halaqah, v => ganti('halaqah', v), 'Halaqah'), h('div', { class: 'tgl-pindah' }, tbl('', () => ganti('tgl', DM.geser(st.tgl, -1)), { ik: 'kembali', judul: 'Hari sebelumnya' }), h('input', { type: 'date', max: kini, value: st.tgl, 'aria-label': 'Tanggal', onchange: e => { if (e.target.value) ganti('tgl', e.target.value); } }), tbl('', () => ganti('tgl', DM.geser(st.tgl, 1)), { ik: 'panah', judul: 'Hari berikutnya', mati: st.tgl >= kini }))] };
  };
  DM.tanpaHalaqah = () => kosong('Belum ada santri atau halaqah untuk pilihan ini. Periksa pilihan program dan jenjang di bagian atas.', DM.boleh('bagi-halaqah') && h('a', { class: 'tbl', href: '#/bagi-halaqah' }, 'Bagi halaqah'));
  DM.ketHalaqah = q => h('p', { class: 'redup' }, q.kelas ? ['Santri kelas ini belum dibagi ke halaqah, jadi dicatat per kelas dulu. ', DM.boleh('bagi-halaqah') && h('a', { href: '#/bagi-halaqah' }, 'Bagi halaqah')] : 'Pengampu: ' + nm('pegawai', q.guru), ' · Isian tersimpan otomatis');

  function halamanSetoran(jenis) {
    const J = JENIS[jenis], ubah = DM.boleh('setoran-' + jenis, 'u'), { hq, q, alat } = DM.pilihHalaqah(), bersama = jenis !== 'bahasa';
    if (!hq.length) return h('div', null, kepala(J.nama, J.ket), DM.tanpaHalaqah());
    const tgl = st.tgl, hqSesi = st.halaqah, ses = semua('sesi').find(x => x.jenis === jenis && x.tgl === tgl && x.halaqah === hqSesi), sudah = bersama ? DM.hadirHari(hqSesi, tgl) : {};
    const sn = DM.anggotaHalaqah(q); for (const i of new Set(Object.keys(ses ? ses.isi : {}).concat(Object.keys(sudah)))) { const s = ambil('santri', i); if (s && !sn.includes(s)) sn.push(s); } sn.sort(DM.urutNama);
    let isi = ses ? JSON.parse(JSON.stringify(ses.isi)) : {}, baris = ses, jeda; const info = h('span', { class: 'redup', 'aria-live': 'polite' });
    // Simpan otomatis setiap ada perubahan, supaya isian tidak hilang bila halaman tertutup
    const tulis = () => { clearTimeout(jeda); jeda = 0; const b = baris && ambil('sesi', baris.id); baris = simpan('sesi', Object.assign(b ? { id: b.id } : {}, { jenis, tgl, halaqah: hqSesi, isi: JSON.parse(JSON.stringify(isi)) }), true); hitung('Tersimpan. '); };
    const nanti = () => { clearTimeout(jeda); info.textContent = 'Menyimpan…'; jeda = setTimeout(tulis, 400); }; DM.saatPindah = () => { if (jeda) tulis(); };
    const hadirS = s => bersama ? (DM.hadirHari(hqSesi, tgl)[s.id] || {}).h : (isi[s.id] || {}).h;
    const hitung = a => { const v = Object.values(isi).filter(DM.adaSetoran), n = v.reduce((n, x) => n + (+(jenis === 'bahasa' ? x.kata : x.hlm) || 0), 0); info.textContent = (a || '') + v.length + ' dari ' + sn.length + ' santri sudah setor, ' + bilangan(n) + (jenis === 'bahasa' ? ' kosakata' : ' halaman'); };
    const daftar = h('div', { class: 'setoran s-' + jenis }), kotak = {}, gambarSatu = s => { const b = barisSantri(s); if (kotak[s.id]) kotak[s.id].replaceWith(b); kotak[s.id] = b; };
    const muat = () => { const b = baris && ambil('sesi', baris.id); isi = b ? JSON.parse(JSON.stringify(b.isi)) : {}; };
    function tandai(peta) {
      if (!bersama) { for (const i in peta) if (peta[i].h) isi[i] = peta[i].h === 'H' ? Object.assign({}, isi[i], { h: 'H' }) : { h: peta[i].h }; else if (isi[i]) { delete isi[i].h; } nanti(); sn.filter(s => peta[s.id]).forEach(gambarSatu); return; }
      if (jeda) tulis(); const batal = DM.aturHadir(hqSesi, tgl, peta); muat(); const segar = () => { muat(); sn.filter(s => peta[s.id]).forEach(gambarSatu); hitung('Tersimpan. '); }; segar();
      if (batal.setoran) toast('Setoran hari ini ikut dihapus karena santri tidak hadir.', 'Urungkan', () => { batal(); segar(); });
    }
    function barisSantri(s) {
      const st1 = hadirS(s), boleh = ubah && (!st1 || st1 === 'H'), r = () => isi[s.id] || {}, dulu = DM.setoran(s.id, jenis).find(x => x.tgl < tgl && DM.teksSetor(x)), hisa = h('div');
      const gbrHadir = () => hisa.replaceChildren(DM.tombolHadir(hadirS(s), s.nama, ubah, x => tandai({ [s.id]: { h: x } }))); gbrHadir();
      // Santri yang menyetor sudah pasti hadir, jadi kehadirannya ditandai sendiri
      const set = o => { isi[s.id] = Object.assign({}, isi[s.id], o); for (const k in o) if (o[k] === '' || o[k] == null) delete isi[s.id][k]; if (DM.adaSetoran(isi[s.id]) && !hadirS(s)) { if (bersama) DM.aturHadir(hqSesi, tgl, { [s.id]: { h: 'H' } }); else isi[s.id].h = 'H'; gbrHadir(); baris1.classList.add('isi'); } if (!Object.keys(isi[s.id]).length) delete isi[s.id]; nanti(); };
      const kol = (k, l, el) => h('label', { class: 'sb-' + k }, h('span', null, l), el), teks = (k, o) => h('input', Object.assign({ type: 'text', disabled: !boleh, autocomplete: 'off', value: r()[k] == null ? '' : r()[k], oninput: e => set({ [k]: e.target.value }) }, o)), bil = (k, o) => teks(k, Object.assign({ type: 'number', min: 0, step: 'any', inputmode: 'decimal', oninput: e => set({ [k]: e.target.value === '' ? '' : Math.max(0, Number(e.target.value)) }) }, o));
      const nilai = kol('nl', 'Nilai', h('select', { disabled: !boleh, value: r().n || '', onchange: e => set({ n: e.target.value }) }, ['', 'A', 'B', 'C', 'D'].map(x => h('option', { value: x }, x || '-'))));
      const isian = jenis === 'ziyadah' ? ziyadah() : jenis === 'murojaah' ? murojaah() : [J.kol.map(([k, l, j, c]) => kol(k, l, j === 'bil' ? bil(k, { placeholder: c }) : teks(k, { placeholder: c }))), nilai];
      const baris1 = h('div', { class: 'sb' + (st1 ? ' isi' : ''), 'data-s': s.id }, h('div', { class: 'sb-n' }, h('a', { href: '#/profil/' + s.id }, s.nama), h('small', null, dulu ? 'Terakhir: ' + DM.teksSetor(dulu) + ', ' + fTgl(dulu.tgl) : 'Belum pernah setor')), hisa, isian);
      return baris1;

      function ziyadah() {
        const p = String(r().ayat || '').split('-'), d = { s: r().surah || '', a: p[0] || '', b: p[1] === undefined ? p[0] || '' : p[1], s2: r().surah2 || '' }, ket = h('div', { class: 'sb-info' }), hlm = bil('hlm', { placeholder: '1' }), lanjut = DM.lanjutan(s.id, tgl);
        const surah = (k, l) => h('input', { type: 'text', list: 'daftar-surah', autocomplete: 'off', disabled: !boleh, value: d[k], 'aria-label': l, placeholder: k === 's' && lanjut ? DM.SURAH[lanjut[0] - 1] : 'Surah', onchange: e => { const n = Q.surah(e.target.value); if (e.target.value.trim() && !n) toast('Nama surah tidak dikenali. Pilih dari daftar.'); d[k] = n ? DM.SURAH[n - 1] : ''; e.target.value = d[k]; catat(); } });
        const ayat = (k, l) => h('input', { type: 'number', min: 1, step: 1, inputmode: 'numeric', disabled: !boleh, value: d[k], 'aria-label': l, placeholder: k === 'a' ? 'dari' : 's.d.', oninput: e => { d[k] = e.target.value.replace(/\D/g, ''); catat(); } });
        const eS = surah('s', 'Surah ' + s.nama), eA = ayat('a', 'Ayat awal ' + s.nama), eB = ayat('b', 'Ayat akhir ' + s.nama), eS2 = surah('s2', 'Sampai surah ' + s.nama), kS2 = kol('surah2', 'Sampai surah', eS2); kS2.hidden = !d.s2;
        function catat() { const o = { surah: d.s, ayat: d.a || d.b ? d.a + '-' + d.b : '', surah2: d.s2 && d.s2 !== d.s ? d.s2 : '' }, x = d.b ? Q.rentang(o) : null; if (x) o.hlm = bulat(Q.ukur(...x)); else if (hlm.readOnly) o.hlm = ''; set(o); jelas(); }
        function isiRentang(x) { const [s1, a] = Q.letak(x[0]), [s2, b] = Q.letak(x[1]); Object.assign(d, { s: DM.SURAH[s1 - 1], a: String(a), b: String(b), s2: s2 !== s1 ? DM.SURAH[s2 - 1] : '' }); eS.value = d.s; eA.value = d.a; eB.value = d.b; eS2.value = d.s2; kS2.hidden = !d.s2; catat(); }
        function banyak(n) { const s1 = Q.surah(d.s), a = s1 ? Math.min(+d.a || (lanjut && lanjut[0] === s1 ? lanjut[1] : 1), Q.AYAT[s1 - 1]) : 0, m = s1 ? Q.no(s1, a) : lanjut ? Q.no(...lanjut) : 0; if (!m) { toast('Isi surah dan ayat awalnya dulu.'); eS.focus(); return; } isiRentang([m, Q.sampai(m, n)]); }
        function jelas() {
          const n = Q.surah(d.s), m = Q.surah(d.s2) || n, x = d.a && d.b ? Q.rentang({ surah: d.s, ayat: d.a + '-' + d.b, surah2: d.s2 }) : null; hlm.readOnly = !!x; if (x) hlm.value = bulat(Q.ukur(...x)); else if (r().hlm == null) hlm.value = '';
          const salah = !n || x ? '' : +d.a > Q.AYAT[n - 1] || d.a === '0' ? d.s + ' hanya sampai ayat ' + Q.AYAT[n - 1] + '.' : +d.b > Q.AYAT[m - 1] ? DM.SURAH[m - 1] + ' hanya sampai ayat ' + Q.AYAT[m - 1] + '.' : d.a && d.b ? (m < n ? 'Surah akhir berada sebelum surah awal.' : 'Ayat akhir lebih kecil dari ayat awal.') : d.a || d.b ? 'Isi ayat awal dan akhirnya.' : '';
          const p1 = x && Q.hlm(x[0]), p2 = x && Q.hlm(x[1]), j1 = x && Q.juz(x[0]), j2 = x && Q.juz(x[1]);
          ket.replaceChildren(...[salah ? h('span', { class: 'galat', role: 'alert' }, salah) : x ? h('span', null, h('b', null, panjang(Q.ukur(...x))), ' · hlm ' + p1 + (p2 > p1 ? '-' + p2 : '') + ' · juz ' + j1 + (j2 > j1 ? '-' + j2 : '')) : boleh && lanjut && !d.s ? tbl('Lanjut: ' + DM.SURAH[lanjut[0] - 1] + ' ' + lanjut[1], () => { d.s = DM.SURAH[lanjut[0] - 1]; d.a = String(lanjut[1]); eS.value = d.s; eA.value = d.a; catat(); eB.focus(); }, { c: 'mini' }) : null,
            boleh && h('span', { class: 'pintas', role: 'group', 'aria-label': 'Isi cepat ' + s.nama }, [[.5, '½ hlm'], [1, '1 hlm'], [2, '2 hlm']].map(([v, l]) => tbl(l, () => banyak(v), { c: 'mini' })), kS2.hidden && tbl('Beda surah', () => { kS2.hidden = false; jelas(); eS2.focus(); }, { c: 'mini polos' }))].filter(Boolean));
        }
        jelas(); return [kol('surah', 'Surah', eS), h('div', { class: 'sb-ayat', role: 'group', 'aria-label': 'Ayat' }, h('span', null, 'Ayat'), h('div', null, eA, '–', eB)), kol('hlm', 'Halaman', hlm), nilai, kS2, ket];
      }
      function murojaah() {
        const d = { j: r().juz ? String(parseInt(r().juz, 10) || '') : '', a: r().p1 || '', b: r().p2 || '' }, ket = h('div', { class: 'sb-info' }), hlm = bil('hlm', { placeholder: '5' });
        const eJ = h('select', { disabled: !boleh, value: d.j, 'aria-label': 'Juz ' + s.nama, onchange: e => { d.j = e.target.value; if (d.j && d.a) { const [m, n] = Q.hlmJuz(+d.j); if (+d.a < m || +d.a > n) { d.a = d.b = eA.value = eB.value = ''; } } catat(); } }, h('option', { value: '' }, '-'), Array.from({ length: 30 }, (_, i) => h('option', { value: i + 1 }, i + 1)));
        const hal = (k, l) => h('input', { type: 'number', min: 1, max: 604, step: 1, inputmode: 'numeric', disabled: !boleh, value: d[k], 'aria-label': l, placeholder: k === 'a' ? 'dari' : 's.d.', oninput: e => { d[k] = e.target.value.replace(/\D/g, ''); catat(); } }), eA = hal('a', 'Halaman awal ' + s.nama), eB = hal('b', 'Halaman akhir ' + s.nama), sah = () => d.a && d.b && +d.a >= 1 && +d.b <= 604 && +d.b >= +d.a;
        function catat() { const o = { juz: d.j, p1: d.a ? +d.a : '', p2: d.b ? +d.b : '' }; if (sah()) { o.hlm = +d.b - +d.a + 1; if (!d.j) { o.juz = d.j = String(Q.juz(Q.isiHlm(+d.a)[1])); eJ.value = d.j; } } else if (hlm.readOnly) o.hlm = ''; set(o); jelas(); }
        function bagian(x, y) { const [m, n] = Q.hlmJuz(+d.j), t = n - m + 1; d.a = m + Math.round(t * x); d.b = m + Math.round(t * y) - 1; eA.value = d.a; eB.value = d.b; catat(); }
        function jelas() {
          const ok = sah(), batas = d.j && Q.hlmJuz(+d.j); hlm.readOnly = !!ok; if (ok) hlm.value = +d.b - +d.a + 1; else if (r().hlm == null) hlm.value = '';
          const salah = +d.a > 604 || +d.b > 604 ? 'Mushaf Madinah hanya sampai halaman 604.' : d.a && d.b && !ok && String(d.b).length >= String(d.a).length ? 'Halaman akhir lebih kecil dari halaman awal.' : '';
          ket.replaceChildren(...[salah ? h('span', { class: 'galat', role: 'alert' }, salah) : batas ? h('span', null, 'Juz ' + d.j + ' ada di halaman ' + batas[0] + '-' + batas[1]) : h('span', { class: 'redup' }, 'Pilih juz, lalu isi halamannya'), boleh && batas && h('span', { class: 'pintas', role: 'group', 'aria-label': 'Isi cepat ' + s.nama }, [[0, 1, '1 juz'], [0, .5, '½ awal'], [.5, 1, '½ akhir']].map(([x, y, l]) => tbl(l, () => bagian(x, y), { c: 'mini' })))].filter(Boolean));
        }
        jelas(); return [kol('juz', 'Juz', eJ), h('div', { class: 'sb-ayat', role: 'group', 'aria-label': 'Halaman mushaf' }, h('span', null, 'Halaman mushaf'), h('div', null, eA, '–', eB)), kol('hlm', 'Jumlah', hlm), nilai, ket];
      }
    }
    sn.forEach(gambarSatu); daftar.append(...sn.map(s => kotak[s.id])); hitung();
    return h('div', null, kepala(J.nama, J.ket, ubah && sn.length > 0 && tbl('Semua hadir', () => { const a = sn.filter(s => !hadirS(s)); if (a.length) tandai(Object.fromEntries(a.map(s => [s.id, { h: 'H' }]))); toast(a.length ? a.length + ' santri ditandai hadir.' : 'Semua sudah terisi.'); }, { ik: 'cek' })),
      h('div', { class: 'saring' }, alat, info), DM.ketHalaqah(q), sn.length ? daftar : kosong('Belum ada santri di halaqah ini.', DM.boleh('bagi-halaqah') && h('a', { class: 'tbl', href: '#/bagi-halaqah' }, 'Bagi halaqah')), h('datalist', { id: 'daftar-surah' }, DM.SURAH.map(x => h('option', { value: x }))));
  }
  for (const j in JENIS) H['setoran-' + j] = () => halamanSetoran(j);

  /* ---------- Target & capaian ---------- */
  let hC = '', sC = '';
  H.capaian = function () {
    const ubah = DM.boleh('capaian', 'u'), hq = DM.milikku('halaqah'); if (hC && !hq.some(q => q.id === hC)) hC = '';
    const semuaB = DM.santri(s => !hC || s.halaqah === hC).map(s => ({ s, c: DM.capaian(s), hf: DM.rinciHafalan(s) })), urut = { Tertinggal: 0, 'Sedikit tertinggal': 1, 'Sesuai target': 2 };
    const a = semuaB.filter(x => !sC || (x.c ? x.c.status : 'Belum ada target') === sC).sort((x, y) => (x.c ? urut[x.c.status] : -1) - (y.c ? urut[y.c.status] : -1) || (x.c && y.c ? x.c.persen - y.c.persen : 0));
    const judul = ['Santri', { l: 'Total hafalan', a: 1 }, { l: 'Target', a: 1 }, { l: 'Tercapai', a: 1 }, 'Kemajuan', 'Keterangan'], sel = x => [x.s.nama, angka(x.hf.juz, 1) + ' juz (' + angka(x.hf.hlm, 0) + ' hlm)', x.c ? x.c.t.hlm + ' hlm' : '-', x.c ? angka(x.c.dapat, 1) + ' hlm' : '-', x.c ? Math.round(x.c.persen) + '%' : '-', x.c ? x.c.status : 'Belum ada target'];
    const massal = () => {
      const r = { mulai: DM.tgl(), akhir: DM.geser(DM.tgl(), 90), n: 30, juz: false }, pesan = h('p', { class: 'galat', role: 'alert' }), info = h('p', { class: 'redup lebar', 'aria-live': 'polite' }), hlm = () => r.juz ? DM.dariJuz(r.n) : r.n;
      const ket = () => { let hari = 0; for (let t = r.mulai; r.mulai && r.akhir && t <= r.akhir && hari < 2000; t = DM.geser(t, 1)) if (DM.keTgl(t).getDay()) hari++; info.textContent = hlm() > 0 && hari ? 'Sama dengan ' + angka(hlm(), 1) + ' halaman, sekitar ' + angka(Math.max(1, hlm() * Q.BARIS / hari), 0) + ' baris setiap hari selain Ahad.' : ''; };
      const f = (k, l, t) => h('div', { class: 'isian' }, h('label', { for: 'm-' + k }, l), h('input', { id: 'm-' + k, type: t, min: t === 'number' ? 1 : null, step: t === 'number' ? 'any' : null, value: r[k], oninput: e => { r[k] = t === 'number' ? Number(e.target.value) : e.target.value; pesan.textContent = ''; ket(); } })); ket();
      const sas = semuaB.map(x => x.s), t = DM.panel('Buat target untuk ' + sas.length + ' santri', h('div', { class: 'form' }, f('mulai', 'Mulai', 'date'), f('akhir', 'Sampai', 'date'), f('n', 'Target', 'number'), h('div', { class: 'isian' }, h('label', { for: 'm-sat' }, 'Satuan'), pilih([['h', 'Halaman'], ['j', 'Juz']], 'h', v => { r.juz = v === 'j'; ket(); }, 'Satuan', 'm-sat')), info, pesan), [tbl('Simpan', () => { if (!r.mulai || !r.akhir || r.akhir <= r.mulai || !(r.n > 0) || hlm() > Q.HLM) { pesan.textContent = 'Periksa tanggal dan jumlahnya. Paling banyak 604 halaman atau 30 juz.'; return; } sas.forEach(s => simpan('target', { santri: s.id, mulai: r.mulai, akhir: r.akhir, hlm: hlm() }, true)); t(); toast('Target dibuat untuk ' + sas.length + ' santri.'); DM.gambar(); }, { c: 'utama' })]);
    };
    return h('div', null, kepala('Target & Capaian Hafalan', 'Halaman mushaf Madinah, dibandingkan dengan target yang seharusnya tercapai sampai hari ini.', DM.boleh('capaian', 'x') && tbl('Cetak', () => DM.cetak('Capaian Hafalan', tabel(judul, a.map(sel), { c: 'polos' })), { ik: 'cetak' }), DM.boleh('capaian', 'x') && tbl('Excel', () => DM.unduh('capaian-' + DM.tgl() + '.csv', DM.keCSV([judul.map(j => j.l || j)].concat(a.map(sel)))), { ik: 'unduh' }), ubah && tbl('Buat target', massal, { ik: 'plus', c: 'utama' })),
      h('div', { class: 'saring' }, pilih([['', 'Semua halaqah']].concat(hq.map(q => [q.id, q.nama])), hC, v => { hC = v; DM.gambar(); }, 'Halaqah'), h('div', { class: 'tab' }, [['', 'Semua'], ['Tertinggal', 'Tertinggal'], ['Sedikit tertinggal', 'Sedikit tertinggal'], ['Sesuai target', 'Sesuai target']].map(([v, l]) => h('button', { type: 'button', 'aria-pressed': String(sC === v), onclick: () => { sC = v; DM.gambar(); } }, l, h('b', null, v ? semuaB.filter(x => x.c && x.c.status === v).length : semuaB.length))))),
      h('div', { class: 'kartu rapat' }, a.length ? tabel(judul, a.map(x => { const v = sel(x); v[0] = h('a', { href: '#/profil/' + x.s.id }, x.s.nama); v[4] = x.c ? h('span', { class: 'persen' }, bilah(x.c.persen, DM.nada(x.c.status)), h('b', null, v[4])) : '-'; v[5] = pil(v[5]); return v; })) : kosong('Tidak ada santri pada pilihan ini.')));
  };

})(window.DM);
