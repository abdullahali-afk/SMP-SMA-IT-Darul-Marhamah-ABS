/* Halaqah, capaian, nilai, rapor. */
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

  /* ---------- Nilai & rapor ---------- */
  const BOBOT = { t: 40, p: 30, a: 30 };
  DM.nilaiAkhir = r => { let j = 0, b = 0; for (const k in BOBOT) if (r && r[k] !== '' && r[k] != null) { j += r[k] * BOBOT[k]; b += BOBOT[k]; } return b ? j / b : 0; };
  const adaNilai = r => r && Object.keys(BOBOT).some(k => r[k] !== '' && r[k] != null), pred = (n, k) => { const i = (100 - k) / 3; return n >= k + 2 * i ? 'A' : n >= k + i ? 'B' : n >= k ? 'C' : 'D'; };
  let kN = '', mN = '';
  const kelasAda = () => DM.milikku('kelas'), pilihKelas = () => { const a = kelasAda(); if (!a.some(k => k.id === kN)) kN = (a[0] || {}).id; return pilih(a.map(k => [k.id, k.nama]), kN, v => { DM.saatPindah && DM.saatPindah(); kN = v; DM.gambar(); }, 'Kelas'); };
  H.nilai = function () {
    const ubah = DM.boleh('nilai', 'u'), pk = pilihKelas(), mp = semua('mapel'); if (!mp.some(m => m.id === mN)) mN = (mp[0] || {}).id; const m = ambil('mapel', mN);
    if (!kN || !m) return h('div', null, kepala('Input Nilai'), kosong('Lengkapi data kelas dan mata pelajaran dulu.'));
    const sn = semua('santri').filter(s => s.status === 'Aktif' && s.kelas === kN).sort(DM.urutNama), n = semua('nilai').find(x => x.kelas === kN && x.mapel === mN) || { kelas: kN, mapel: mN, isi: {} };
    const kol = [['t', 'Tugas & harian'], ['p', 'PTS'], ['a', 'PAS']];
    const br = sn.map(s => {
      const akhir = h('b'), prd = h('span'), up = () => { const r = n.isi[s.id]; akhir.textContent = adaNilai(r) ? angka(DM.nilaiAkhir(r), 0) : '-'; prd.replaceChildren(adaNilai(r) ? h('span', { class: 'nl' + (DM.nilaiAkhir(r) < m.kkm ? ' buruk' : '') }, pred(DM.nilaiAkhir(r), +m.kkm)) : '-'); }; up();
      return [s.nama].concat(kol.map(([k, l]) => h('input', { type: 'number', min: 0, max: 100, inputmode: 'decimal', class: 'n', disabled: !ubah, 'aria-label': l + ' ' + s.nama, value: (n.isi[s.id] || {})[k] ?? '', oninput: e => { let v = e.target.value; if (v !== '') { v = Number(v); if (v > 100 || v < 0) { v = Math.max(0, Math.min(100, v)); e.target.value = v; toast('Nilai antara 0 dan 100.'); } } n.isi[s.id] = Object.assign({}, n.isi[s.id], { [k]: v }); if (!n.id) Object.assign(n, simpan('nilai', n, true)); else DM.simpanNanti(); up(); }, onkeydown: e => { if (e.key !== 'Enter' && e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return; e.preventDefault(); const td = e.target.closest('td'), tr = e.key === 'ArrowUp' ? td.parentNode.previousSibling : td.parentNode.nextSibling, x = tr && tr.cells[td.cellIndex].querySelector('input'); if (x) { x.focus(); x.select(); } } })), [akhir, prd]);
    });
    return h('div', null, kepala('Input Nilai', 'KKM ' + m.nama + ' ' + m.kkm + '. Bobot: tugas & harian 40%, PTS 30%, PAS 30%. Tersimpan otomatis.', DM.boleh('rapor') && h('a', { class: 'tbl', href: '#/rapor' }, h('span', null, 'Lihat rapor'))),
      h('p', { class: 'info' }, 'Saat digabungkan nanti, nilai di sini diambil dari Portal Guru, jadi guru cukup mengisi satu kali.'), h('div', { class: 'saring' }, pk, pilih(mp.map(x => [x.id, x.nama]), mN, v => { mN = v; DM.gambar(); }, 'Mata pelajaran')), h('div', { class: 'kartu rapat' }, sn.length ? tabel(['Santri', 'Tugas', 'PTS', 'PAS', { l: 'Akhir', a: 1 }, 'Predikat'], br, { c: 'nilai' }) : kosong('Belum ada santri di kelas ini.')));
  };
  H.rapor = function () {
    const cx = DM.boleh('rapor', 'x'), pk = pilihKelas(), k = ambil('kelas', kN), mp = semua('mapel'), nl = Object.fromEntries(semua('nilai').filter(n => n.kelas === kN).map(n => [n.mapel, n.isi]));
    const a = semua('santri').filter(s => s.status === 'Aktif' && s.kelas === kN).map(s => { const v = mp.map(m => adaNilai((nl[m.id] || {})[s.id]) ? DM.nilaiAkhir(nl[m.id][s.id]) : null), ada = v.filter(x => x != null); return { s, v, j: ada.reduce((x, y) => x + y, 0), r: ada.length ? ada.reduce((x, y) => x + y, 0) / ada.length : 0 }; }).sort((x, y) => y.j - x.j); a.forEach((x, i) => { x.p = i && Math.abs(a[i - 1].j - x.j) < 1e-9 ? a[i - 1].p : i + 1; });
    const lembar = x => { const s = x.s, hd = DM.hadir(s.id), c = DM.capaian(s); return h('article', { class: 'lembar' }, h('h1', null, 'Laporan Hasil Belajar'), h('dl', { class: 'rinci' }, [['Nama', s.nama], ['NIS', s.nis], ['Kelas', k.nama], ['Peringkat', x.p + ' dari ' + a.length]].map(([p, q]) => [h('dt', null, p), h('dd', null, q)])),
      tabel(['Mata pelajaran', { l: 'KKM', a: 1 }, { l: 'Nilai', a: 1 }, 'Predikat'], mp.map((m, i) => [m.nama, m.kkm, x.v[i] == null ? '-' : angka(x.v[i], 0), x.v[i] == null ? '-' : pred(x.v[i], +m.kkm)]).concat([[h('b', null, 'Rata-rata'), '', h('b', null, angka(x.r, 1)), '']]), { c: 'polos' }),
      h('p', null, h('b', null, 'Tahfidz: '), DM.juz(DM.hafalan(s)) + (c ? ', ' + c.status.toLowerCase() : '') + '. ', h('b', null, 'Kehadiran halaqah: '), hd.H + ' hadir, ' + hd.I + ' izin, ' + hd.S + ' sakit, ' + hd.A + ' alpa.'), h('div', { class: 'ttd' }, ['Wali santri', 'Wali kelas', 'Kepala sekolah'].map((l, i) => h('div', null, l, h('span', null, i === 1 ? nm('pegawai', k.wali) : i === 2 ? (semua('pegawai').find(p => p.jabatan === 'Kepala Sekolah') || {}).nama : s.wali))))); };
    const jd = [{ l: 'Peringkat', a: 1 }, 'Santri'].concat(mp.map(m => ({ l: m.nama, a: 1 })), [{ l: 'Jumlah', a: 1 }, { l: 'Rata-rata', a: 1 }]), br = x => [x.p, x.s.nama].concat(x.v.map(n => n == null ? '-' : angka(n, 0)), [angka(x.j, 0), angka(x.r, 1)]);
    return h('div', null, kepala('Rapor & Peringkat', 'Daftar kumpulan nilai per kelas.', cx && tbl('Excel', () => DM.unduh('nilai-' + (k ? k.nama : '') + '.csv', DM.keCSV([jd.map(j => j.l || j)].concat(a.map(br)))), { ik: 'unduh' }), cx && tbl('Cetak daftar', () => DM.cetak('Daftar Kumpulan Nilai ' + k.nama, tabel(jd, a.map(br), { c: 'polos' })), { ik: 'cetak' }), cx && tbl('Cetak semua rapor', () => DM.cetak('', a.map(lembar)), { ik: 'cetak', c: 'utama', mati: !a.length })),
      h('div', { class: 'saring' }, pk), h('div', { class: 'kartu rapat' }, a.length ? tabel(jd.concat(''), a.map(x => br(x).concat(cx && tbl('Rapor', () => DM.cetak('', lembar(x)), { c: 'mini' })))) : kosong('Belum ada santri di kelas ini.')));
  };
})(window.DM);
