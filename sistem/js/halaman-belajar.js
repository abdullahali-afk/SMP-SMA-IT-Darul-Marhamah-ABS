/* Halaqah: setoran, capaian, dan rekap kehadiran. */
(function (DM) {
  'use strict';
  const { h, ik, semua, ambil, simpan, toast, fTgl, angka, S, H, pil, tbl, kepala, kosong, bilah, pilih, tabel } = DM;
  const nm = (t, i) => (ambil(t, i) || {}).nama || '-';
  const JENIS = {
    ziyadah: { nama: 'Setoran Ziyadah', ket: 'Hafalan baru. Halaman yang diisi langsung menambah capaian santri.', kol: [['surah', 'Surah', 'surah'], ['ayat', 'Ayat', 'teks', '1-10'], ['hlm', 'Halaman', 'bil', '1']] },
    murojaah: { nama: "Setoran Muroja'ah", ket: 'Mengulang hafalan lama.', kol: [['juz', 'Juz', 'teks', '30'], ['hlm', 'Halaman', 'bil', '5']] },
    tahsin: { nama: 'Tahsin', ket: 'Perbaikan bacaan per jilid.', kol: [['jilid', 'Jilid', 'teks', 'Jilid 3'], ['hlm', 'Halaman', 'bil', '2']] },
    bahasa: { nama: 'Halaqah Bahasa', ket: 'Kehadiran dan setoran kosakata.', kol: [['kata', 'Kosakata', 'bil', '5'], ['ket', 'Catatan', 'teks', '']] }
  };
  const st = { halaqah: '', tgl: '' };
  function halamanSetoran(jenis) {
    const J = JENIS[jenis], ubah = DM.boleh('setoran-' + jenis, 'u'), kini = DM.tgl(), hq = DM.milikku('halaqah').sort(DM.urutNama);
    if (!st.tgl) st.tgl = kini; if (!hq.some(q => q.id === st.halaqah)) st.halaqah = (hq[0] || {}).id;
    if (!hq.length) return h('div', null, kepala(J.nama, J.ket), kosong('Belum ada halaqah untuk pilihan ini.'));
    const ses = semua('sesi').find(x => x.jenis === jenis && x.tgl === st.tgl && x.halaqah === st.halaqah);
    const sn = semua('santri').filter(s => (s.status === 'Aktif' && s.halaqah === st.halaqah) || (ses && ses.isi[s.id])).sort(DM.urutNama);
    const isi = ses ? JSON.parse(JSON.stringify(ses.isi)) : {}, info = h('span', { class: 'redup', 'aria-live': 'polite' });
    // Simpan otomatis setiap ada perubahan, supaya isian tidak hilang bila halaman tertutup
    let baris = ses, jeda; const tulis = () => { clearTimeout(jeda); jeda = 0; const b = baris; baris = simpan('sesi', Object.assign(b ? { id: b.id } : {}, { jenis, tgl: tglSesi, halaqah: hqSesi, isi: JSON.parse(JSON.stringify(isi)) }), true); hitung('Tersimpan. '); };
    const tglSesi = st.tgl, hqSesi = st.halaqah, nanti = () => { clearTimeout(jeda); info.textContent = 'Menyimpan…'; jeda = setTimeout(tulis, 400); }; DM.saatPindah = () => { if (jeda) tulis(); };
    const hitung = a => { const v = Object.values(isi); info.textContent = (a || '') + v.filter(x => x.h).length + ' dari ' + sn.length + ' santri terisi, ' + angka(v.reduce((n, x) => n + (+(jenis === 'bahasa' ? x.kata : x.hlm) || 0), 0), 1) + (jenis === 'bahasa' ? ' kosakata' : ' halaman'); };
    const daftar = h('div', { class: 'setoran' });
    const gambar = () => daftar.replaceChildren(...sn.map(s => {
      const r = isi[s.id] || {}, set = (k, v) => { isi[s.id] = Object.assign(isi[s.id] || {}, { [k]: v }); if (v === '') delete isi[s.id][k]; nanti(); };
      const akhir = DM.setoran(s.id, jenis).find(x => x.tgl < st.tgl && (x.surah || x.hlm || x.kata)), hadir = r.h === 'H';
      return h('div', { class: 'sb' + (r.h ? ' isi' : '') }, h('div', { class: 'sb-n' }, h('a', { href: '#/profil/' + s.id }, s.nama), h('small', null, akhir ? 'Terakhir: ' + (akhir.surah ? akhir.surah + ' ' + akhir.ayat : akhir.juz ? 'Juz ' + akhir.juz : akhir.jilid || akhir.kata + ' kata') + ', ' + fTgl(akhir.tgl) : 'Belum pernah setor')),
        h('div', { class: 'hisa', role: 'group', 'aria-label': 'Kehadiran ' + s.nama }, ['H', 'I', 'S', 'A'].map(x => h('button', { type: 'button', disabled: !ubah, class: 'h-' + x + (r.h === x ? ' on' : ''), 'aria-pressed': String(r.h === x), 'aria-label': { H: 'Hadir', I: 'Izin', S: 'Sakit', A: 'Alpa' }[x], onclick: () => { isi[s.id] = x === 'H' ? Object.assign({}, isi[s.id], { h: x }) : { h: x }; nanti(); gambar(); } }, x))),
        J.kol.map(([k, l, j, c]) => h('label', { class: 'sb-' + k }, h('span', null, l), h('input', { type: j === 'bil' ? 'number' : 'text', min: 0, step: k === 'kata' ? 1 : .5, inputmode: j === 'bil' ? 'decimal' : null, list: j === 'surah' ? 'daftar-surah' : null, placeholder: c, disabled: !hadir || !ubah, value: r[k] == null ? '' : r[k], oninput: e => { const v = e.target.value; set(k, j === 'bil' && v !== '' ? Math.max(0, Number(v)) : v); }, onchange: e => { if (j === 'surah' && e.target.value) { const q = e.target.value.toLowerCase().replace(/[^a-z]/g, ''), a = DM.SURAH.find(x => x.toLowerCase().replace(/[^a-z]/g, '') === q) || DM.SURAH.find(x => x.toLowerCase().replace(/[^a-z]/g, '').includes(q)); if (a) { e.target.value = a; set(k, a); } else { e.target.value = ''; set(k, ''); toast('Nama surah tidak dikenali.'); } } } }))),
        h('label', { class: 'sb-nl' }, h('span', null, 'Nilai'), h('select', { disabled: !hadir || !ubah, value: r.n || '', onchange: e => set('n', e.target.value) }, ['', 'A', 'B', 'C', 'D'].map(x => h('option', { value: x }, x || '-')))));
    }));
    gambar(); hitung();
    const pindah = n => { let t = DM.geser(st.tgl, n); if (t > kini) t = kini; DM.saatPindah(); st.tgl = t; DM.gambar(); };
    return h('div', null, kepala(J.nama, J.ket, ubah && tbl('Semua hadir', () => { let n = 0; sn.forEach(s => { if (!isi[s.id] || !isi[s.id].h) { isi[s.id] = { h: 'H' }; n++; } }); if (n) { nanti(); gambar(); } toast(n ? n + ' santri ditandai hadir.' : 'Semua sudah terisi.'); }, { ik: 'cek' })),
      h('div', { class: 'saring' }, pilih(hq.map(q => [q.id, q.nama]), st.halaqah, v => { DM.saatPindah(); st.halaqah = v; DM.gambar(); }, 'Halaqah'), h('div', { class: 'tgl-pindah' }, tbl('', () => pindah(-1), { ik: 'kembali', judul: 'Hari sebelumnya' }), h('input', { type: 'date', max: kini, value: st.tgl, 'aria-label': 'Tanggal', onchange: e => { if (!e.target.value) return; DM.saatPindah(); st.tgl = e.target.value > kini ? kini : e.target.value; DM.gambar(); } }), tbl('', () => pindah(1), { ik: 'panah', judul: 'Hari berikutnya', mati: st.tgl >= kini })), info),
      h('p', { class: 'redup' }, 'Pengampu: ' + nm('pegawai', (ambil('halaqah', st.halaqah) || {}).guru) + ' · Isian tersimpan otomatis'), sn.length ? daftar : kosong('Belum ada santri di halaqah ini.'), h('datalist', { id: 'daftar-surah' }, DM.SURAH.map(x => h('option', { value: x }))));
  }
  for (const j in JENIS) H['setoran-' + j] = () => halamanSetoran(j);

  /* ---------- Target & capaian ---------- */
  let hC = '', sC = '';
  H.capaian = function () {
    const ubah = DM.boleh('capaian', 'u'), hq = DM.milikku('halaqah'); if (hC && !hq.some(q => q.id === hC)) hC = '';
    const semuaB = DM.santri(s => !hC || s.halaqah === hC).map(s => ({ s, c: DM.capaian(s), hf: DM.hafalan(s) })), urut = { Tertinggal: 0, 'Sedikit tertinggal': 1, 'Sesuai target': 2 };
    const a = semuaB.filter(x => !sC || (x.c ? x.c.status : 'Belum ada target') === sC).sort((x, y) => (x.c ? urut[x.c.status] : -1) - (y.c ? urut[y.c.status] : -1) || (x.c && y.c ? x.c.persen - y.c.persen : 0));
    const judul = ['Santri', { l: 'Total hafalan', a: 1 }, { l: 'Target', a: 1 }, { l: 'Tercapai', a: 1 }, 'Kemajuan', 'Keterangan'], sel = x => [x.s.nama, DM.juz(x.hf), x.c ? x.c.t.hlm + ' hlm' : '-', x.c ? angka(x.c.dapat, 1) + ' hlm' : '-', x.c ? Math.round(x.c.persen) + '%' : '-', x.c ? x.c.status : 'Belum ada target'];
    const massal = () => {
      const r = { mulai: DM.tgl(), akhir: DM.geser(DM.tgl(), 90), hlm: 30 }, pesan = h('p', { class: 'galat', role: 'alert' }), f = (k, l, t) => h('div', { class: 'isian' }, h('label', { for: 'm-' + k }, l), h('input', { id: 'm-' + k, type: t, min: 1, value: r[k], oninput: e => { r[k] = t === 'number' ? Number(e.target.value) : e.target.value; } }));
      const sas = semuaB.map(x => x.s), t = DM.panel('Buat target untuk ' + sas.length + ' santri', h('div', { class: 'form' }, f('mulai', 'Mulai', 'date'), f('akhir', 'Sampai', 'date'), f('hlm', 'Target (halaman)', 'number'), pesan), [tbl('Simpan', () => { if (!r.mulai || !r.akhir || r.akhir <= r.mulai || !(r.hlm > 0)) { pesan.textContent = 'Periksa tanggal dan jumlah halaman.'; return; } sas.forEach(s => simpan('target', Object.assign({ santri: s.id }, r), true)); t(); toast('Target dibuat untuk ' + sas.length + ' santri.'); DM.gambar(); }, { c: 'utama' })]);
    };
    return h('div', null, kepala('Target & Capaian Hafalan', 'Dibandingkan dengan target yang seharusnya tercapai sampai hari ini.', DM.boleh('capaian', 'x') && tbl('Cetak', () => DM.cetak('Capaian Hafalan', tabel(judul, a.map(sel), { c: 'polos' })), { ik: 'cetak' }), DM.boleh('capaian', 'x') && tbl('Excel', () => DM.unduh('capaian-' + DM.tgl() + '.csv', DM.keCSV([judul.map(j => j.l || j)].concat(a.map(sel)))), { ik: 'unduh' }), ubah && tbl('Buat target', massal, { ik: 'plus', c: 'utama' })),
      h('div', { class: 'saring' }, pilih([['', 'Semua halaqah']].concat(hq.map(q => [q.id, q.nama])), hC, v => { hC = v; DM.gambar(); }, 'Halaqah'), h('div', { class: 'tab' }, [['', 'Semua'], ['Tertinggal', 'Tertinggal'], ['Sedikit tertinggal', 'Sedikit tertinggal'], ['Sesuai target', 'Sesuai target']].map(([v, l]) => h('button', { type: 'button', 'aria-pressed': String(sC === v), onclick: () => { sC = v; DM.gambar(); } }, l, h('b', null, v ? semuaB.filter(x => x.c && x.c.status === v).length : semuaB.length))))),
      h('div', { class: 'kartu rapat' }, a.length ? tabel(judul, a.map(x => { const v = sel(x); v[0] = h('a', { href: '#/profil/' + x.s.id }, x.s.nama); v[4] = x.c ? h('span', { class: 'persen' }, bilah(x.c.persen, DM.nada(x.c.status)), h('b', null, v[4])) : '-'; v[5] = pil(v[5]); return v; })) : kosong('Tidak ada santri pada pilihan ini.')));
  };

  /* ---------- Rekap kehadiran halaqah ---------- */
  let bR = '', jR = 'ziyadah';
  H['rekap-halaqah'] = function () {
    bR = bR || DM.tgl().slice(0, 7); const hq = DM.milikku('halaqah'), ses = semua('sesi').filter(x => x.jenis === jR && x.tgl.startsWith(bR));
    const o = DM.santri().map(s => { const r = { H: 0, I: 0, S: 0, A: 0 }; ses.forEach(x => { if (x.isi[s.id] && x.isi[s.id].h) r[x.isi[s.id].h]++; }); const t = r.H + r.I + r.S + r.A; return { s, r, t, p: t ? 100 * r.H / t : 0 }; }).filter(x => x.t).sort((a, b) => a.p - b.p);
    const jd = ['Santri', 'Halaqah', { l: 'Hadir', a: 1 }, { l: 'Izin', a: 1 }, { l: 'Sakit', a: 1 }, { l: 'Alpa', a: 1 }, { l: 'Persentase', a: 1 }], br = x => [x.s.nama, nm('halaqah', x.s.halaqah), x.r.H, x.r.I, x.r.S, x.r.A, Math.round(x.p) + '%'];
    return h('div', null, kepala('Rekap Kehadiran Halaqah', 'Kehadiran terendah tampil paling atas.', DM.boleh('rekap-halaqah', 'x') && tbl('Cetak', () => DM.cetak('Rekap Kehadiran Halaqah ' + DM.fBulan(bR), tabel(jd, o.map(br), { c: 'polos' })), { ik: 'cetak' }), DM.boleh('rekap-halaqah', 'x') && tbl('Excel', () => DM.unduh('kehadiran-' + bR + '.csv', DM.keCSV([jd.map(j => j.l || j)].concat(o.map(br)))), { ik: 'unduh' })),
      h('div', { class: 'saring' }, h('input', { type: 'month', value: bR, 'aria-label': 'Bulan', onchange: e => { bR = e.target.value; DM.gambar(); } }), pilih([['ziyadah', 'Ziyadah'], ['murojaah', "Muroja'ah"], ['tahsin', 'Tahsin'], ['bahasa', 'Bahasa']], jR, v => { jR = v; DM.gambar(); }, 'Jenis')),
      h('section', { class: 'kartu' }, h('h2', null, 'Pengisian oleh pengampu'), h('ul', { class: 'baris' }, hq.map(q => { const n = ses.filter(x => x.halaqah === q.id).length, m = Math.max(1, ...hq.map(z => ses.filter(x => x.halaqah === z.id).length)); return h('li', null, h('div', null, h('b', null, q.nama), h('small', null, nm('pegawai', q.guru))), h('span', { class: 'persen' }, bilah(100 * n / m), h('b', null, n + ' kali'))); }))),
      h('div', { class: 'kartu rapat' }, o.length ? tabel(jd, o.map(br)) : kosong('Belum ada kehadiran pada bulan ini.')));
  };
})(window.DM);
