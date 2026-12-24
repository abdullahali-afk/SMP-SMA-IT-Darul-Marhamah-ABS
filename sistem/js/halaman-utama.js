/* Beranda, profil santri, dan tampilan wali. */
(function (DM) {
  'use strict';
  const { h, ik, semua, ambil, fTgl, fTglP, rp, angka, S, pil, tbl, kepala, kosong, bilah, tabel } = DM;
  const H = DM.H = {}, nm = (t, i) => (ambil(t, i) || {}).nama || '-';

  // Grafik batang harian sederhana
  function grafik(data, label) {
    const maks = Math.max(1, ...data.map(d => d.n));
    return h('div', { class: 'grafik', role: 'img', 'aria-label': label + ': ' + data.map(d => d.l + ' ' + angka(d.n, 1)).join(', ') }, data.map(d => h('div', { title: d.p + ': ' + angka(d.n, 1) }, h('b', null, d.n ? angka(d.n, d.n < 100 ? 1 : 0) : ''), h('i', { style: 'height:calc((100% - 50px) * ' + (d.n / maks).toFixed(3) + ')' }), h('span', null, d.l))));
  }
  DM.grafik = grafik;

  function perhatian() {
    const kini = DM.tgl(), o = [], tb = (g, n, teks, ke, berat) => { if (n && DM.boleh(ke)) o.push({ n, teks, ke, berat }); };
    const d = t => DM.milikku(t);
    tb('asrama', d('izin').filter(r => r.status === 'Disetujui' && r.kembali < kini).length, 'santri terlambat kembali ke asrama', 'izin', 1);
    tb('asrama', d('izin').filter(r => r.status === 'Diajukan').length, 'permohonan izin menunggu persetujuan', 'izin');
    tb('kesehatan', d('uks').filter(r => r.status === 'Istirahat' || r.status === 'Dirujuk').length, 'santri sedang sakit atau dirujuk', 'uks', 1);
    tb('asrama', d('poin').filter(r => r.status === 'Menunggu').length, 'catatan poin menunggu disahkan', 'poin');
    tb('tahfidz', DM.santri().filter(s => { const c = DM.capaian(s); return c && c.status === 'Tertinggal'; }).length, 'santri tertinggal dari target hafalan', 'capaian');
    tb('sarpras', semua('bahan').filter(b => DM.stokBahan(b.id) <= b.min).length, 'bahan dapur di bawah stok minimum', 'stok-dapur', 1);
    tb('kesehatan', semua('obat').filter(DM.T.obat.awas).length, 'obat menipis atau segera kedaluwarsa', 'obat');
    tb('pegawai', semua('cuti').filter(r => r.status === 'Diajukan').length, 'pengajuan cuti pegawai', 'cuti');
    tb('pegawai', semua('saran').filter(r => r.status === 'Baru').length, 'saran baru belum ditanggapi', 'saran');
    const aj = DM.salahSatu('rps', 'jadwal') ? DM.ajarku() : [];
    tb('akademik', aj.filter(a => !DM.rps(a).lengkap).length, 'kelas ajar belum melengkapi RPS', 'rps');
    tb('akademik', aj.filter(a => DM.jpTerjadwal(a) < a.jp).length, 'kelas ajar belum terjadwal penuh', 'jadwal');
    return o.sort((a, b) => (b.berat || 0) - (a.berat || 0));
  }

  H.beranda = function () {
    if (DM.isWali()) return H.wali();
    const kini = DM.tgl(), sn = DM.santri(), jam = new Date().getHours(), salam = jam < 11 ? 'pagi' : jam < 15 ? 'siang' : jam < 18 ? 'sore' : 'malam';
    const ids = new Set(sn.map(s => s.id)), ses = semua('sesi').filter(x => x.jenis === 'ziyadah'), hari = [];
    for (let n = 13; n >= 0; n--) { const t = DM.geser(kini, -n), d = DM.keTgl(t); let jml = 0; for (const x of ses) if (x.tgl === t) for (const i in x.isi) if (ids.has(i)) jml += +x.isi[i].hlm || 0; if (d.getDay()) hari.push({ l: DM.HARI[d.getDay()].slice(0, 3), p: fTglP(t), n: jml }); }
    const cap = sn.map(s => DM.capaian(s)).filter(Boolean), pas = cap.filter(c => c.status === 'Sesuai target').length;
    const hKini = DM.petaHadir(kini, kini), had = { H: 0, t: 0 }; for (const i in hKini) if (ids.has(i)) { had.t++; if (hKini[i][kini].h === 'H') had.H++; }
    const bln = kini.slice(0, 7), tg = semua('tagihan').filter(t => t.bulan === bln && ids.has(t.santri)), dib = tg.reduce((a, t) => a + (+t.dibayar || 0), 0), tot = tg.reduce((a, t) => a + (+t.nominal || 0), 0);
    const kartu = (l, v, k, ke) => h('a', { href: '#/' + ke }, h('span', null, l), h('b', null, v), h('small', null, k));
    const at = perhatian(), hq = DM.kelompokHalaqah().map(DM.anggotaHalaqah).filter(a => a.length), belum = hq.filter(a => !a.some(s => hKini[s.id]));
    const mengajar = DM.boleh('hadir') && DM.akun().pegawai ? DM.jadwalHari(DM.hariKe(kini), a => a.guru === DM.akun().pegawai) : [];
    const total = sn.reduce((a, s) => a + DM.rinciHafalan(s).juz, 0);
    return h('div', null,
      h('section', { class: 'sampul' }, h('div', null, h('p', null, fTglP(kini), DM.fHijriah(kini) && h('span', { class: 'blok' }, DM.fHijriah(kini))), h('h1', null, "Selamat " + salam + ", " + DM.akun().nama.replace(/,.*$/, '')),
        DM.boleh('capaian') && h('p', { class: 'besar' }, h('b', null, angka(pas)), ' dari ' + cap.length + ' santri sesuai target hafalan'), DM.boleh('setoran-ziyadah', 'u') && h('a', { class: 'tbl emas', href: '#/setoran-ziyadah' }, ik('buku'), h('span', null, 'Isi setoran hari ini'))),
        DM.boleh('capaian') && h('figure', null, h('figcaption', null, 'Halaman ziyadah yang disetor per hari'), grafik(hari, 'Halaman ziyadah per hari'))),
      h('nav', { class: 'angka', 'aria-label': 'Ringkasan' }, DM.boleh('santri') && kartu('Santri aktif', angka(sn.length), sn.filter(s => s.jenjang === 'SMP').length + ' SMP, ' + sn.filter(s => s.jenjang === 'SMA').length + ' SMA', 'santri'),
        DM.boleh('capaian') && kartu('Rata-rata hafalan', angka(sn.length ? total / sn.length : 0, 1) + ' juz', 'per santri', 'capaian'), DM.boleh('rekap-halaqah') && kartu('Hadir halaqah hari ini', had.t ? Math.round(100 * had.H / had.t) + '%' : 'Belum ada', belum.length ? belum.length + ' dari ' + hq.length + ' halaqah belum diabsen' : 'semua halaqah sudah diabsen', DM.boleh('absen-halaqah') ? 'absen-halaqah' : 'rekap-halaqah'),
        DM.boleh('infaq') && kartu('Infaq bulan ini', tot ? Math.round(100 * dib / tot) + '%' : '-', rp(dib) + ' dari ' + rp(tot), 'infaq')),
      mengajar.length > 0 && h('section', { class: 'kartu' }, h('h2', null, 'Mengajar hari ini'), DM.daftarSlot(mengajar)),
      h('div', { class: 'dua' }, h('section', { class: 'kartu' }, h('h2', null, 'Perlu ditindaklanjuti'), at.length ? h('ul', { class: 'tindak' }, at.map(a => h('li', null, h('a', { href: '#/' + a.ke, class: a.berat ? 'berat' : '' }, h('b', null, a.n), h('span', null, a.teks), ik('panah'))))) : h('p', { class: 'redup' }, 'Tidak ada yang tertunda.')),
        h('section', { class: 'kartu' }, h('h2', null, 'Agenda terdekat'), h('ul', { class: 'agenda' }, semua('agenda').filter(a => a.akhir >= kini).sort((a, b) => a.mulai < b.mulai ? -1 : 1).slice(0, 5).map(a => h('li', null, h('time', null, h('b', null, DM.keTgl(a.mulai).getDate()), DM.BULAN[DM.keTgl(a.mulai).getMonth()].slice(0, 3)), h('div', null, h('b', null, a.nama), h('small', null, [a.jenis, a.tempat].filter(Boolean).join(' · ')))))), h('a', { href: '#/kalender' }, 'Buka kalender'))));
  };

  /* ---------- Profil santri: semua catatan dalam satu halaman ---------- */
  function laporanTeks(s) {
    const c = DM.capaian(s), k = DM.hadir(s.id), z = DM.setoran(s.id, 'ziyadah', DM.geser(DM.tgl(), -6)), hl = z.reduce((a, x) => a + (+x.hlm || 0), 0), akhir = z.find(x => x.surah);
    return "Assalamu'alaikum warahmatullah.\nLaporan pekanan ananda *" + s.nama + '* (' + nm('kelas', s.kelas) + ')\n\nHafalan: ' + DM.juzSantri(s) + '\nSetoran 7 hari terakhir: ' + angka(hl, 1) + ' halaman' + (akhir ? '\nSetoran terakhir: ' + DM.teksSetor(akhir) : '') + (c ? '\nTarget: ' + c.status.toLowerCase() + ' (' + angka(c.dapat, 1) + ' dari ' + c.t.hlm + ' halaman)' : '') + '\nKehadiran halaqah: ' + k.H + ' hadir, ' + (k.I + k.S) + ' izin/sakit, ' + k.A + ' alpa\n\nJazakumullahu khairan.\nDarul Marhamah';
  }
  function isiProfil(s, wali) {
    const HAL = { tahfidz: ['capaian', 'setoran-ziyadah'], hadir: ['rekap-halaqah', 'absen-halaqah', 'setoran-ziyadah'], poin: ['poin', 'peringkat-poin'], izin: ['izin'], keuangan: ['infaq', 'tagihan'], akademik: ['nilai', 'rapor'], kesehatan: ['uks'], bk: ['konseling'], santri: ['santri'] }, lihat = g => wali || DM.salahSatu(...HAL[g]);
    const c = DM.capaian(s), blok = (judul, isi, g, lebar) => lihat(g) && h('section', { class: 'kartu' + (lebar ? ' lebar' : '') }, h('h2', null, judul), isi);
    const k = DM.hadir(s.id), tot = k.H + k.I + k.S + k.A, z = DM.setoran(s.id, 'ziyadah').filter(x => x.surah).slice(0, 6), mu = DM.setoran(s.id, 'murojaah').filter(x => x.hlm).slice(0, 3);
    const milik = t => semua(t).filter(r => r.santri === s.id), tung = milik('tagihan').filter(t => DM.sisa(t)), ob = milik('uks'), pr = milik('poin').filter(p => !wali || p.status === 'Disahkan').sort((a, b) => a.tgl < b.tgl ? 1 : -1);
    const daftar = (a, f, ks) => a.length ? h('ul', { class: 'baris' }, a.map(x => h('li', null, f(x)))) : h('p', { class: 'redup' }, ks), kr = (a, b, ka) => [h('div', null, h('b', null, a), h('small', null, b)), ka];
    const nl = lihat('akademik') ? DM.nilaiSantri(s, wali) : [], hp = lihat('akademik') ? DM.hadirPelajaran(s) : null;
    return h('div', { class: 'profil-isi' },
      blok('Hafalan', h('div', null, h('div', { class: 'capai' }, h('strong', null, DM.juzSantri(s)), c && h('div', null, bilah(c.persen, DM.nada(c.status)), h('p', null, angka(c.dapat, 1) + ' dari ' + c.t.hlm + ' halaman sampai ' + fTgl(c.t.akhir) + ' ', pil(c.status)))), h('p', { class: 'redup' }, angka(DM.hafalan(s), 0) + ' dari 604 halaman mushaf Madinah'), DM.petaJuz(s), h('h3', null, 'Setoran terakhir'), daftar(z, x => kr(DM.teksSetor(x), fTgl(x.tgl) + ' · ' + angka(x.hlm, 1) + ' halaman', h('span', { class: 'nl' }, x.n)), 'Belum ada setoran.'), h('h3', null, "Muroja'ah"), daftar(mu, x => kr(DM.teksSetor(x) || 'Juz belum ditulis', fTgl(x.tgl) + ' · ' + x.hlm + ' halaman', h('span', { class: 'nl' }, x.n)), "Belum ada muroja'ah.")), 'tahfidz'),
      blok('Kehadiran halaqah', h('div', null, h('div', { class: 'hadir4' }, [['H', 'Hadir'], ['I', 'Izin'], ['S', 'Sakit'], ['A', 'Alpa']].map(([x, l]) => h('div', { class: 'h-' + x }, h('b', null, k[x]), l))), h('p', { class: 'redup' }, tot ? Math.round(100 * k.H / tot) + '% hadir dari ' + tot + ' pertemuan.' : 'Belum ada pertemuan.'), h('h3', null, "Ujian tasmi'"), daftar(milik('tasmi'), x => kr(x.juz, fTgl(x.tgl) + ' · tajwid ' + x.tajwid + ', kelancaran ' + x.lancar, pil(x.hasil)), 'Belum pernah ujian.')), 'hadir'),
      blok('Pelanggaran & prestasi', h('div', null, h('p', null, h('b', null, DM.poin(s.id, 'Prestasi')), ' poin prestasi, ', h('b', null, DM.poin(s.id, 'Pelanggaran')), ' poin pelanggaran'), daftar(pr.slice(0, 6), x => kr(x.uraian, fTgl(x.tgl) + ' · ' + x.nilai + ' poin', pil(x.jenis)), 'Belum ada catatan.')), 'poin'),
      blok('Perizinan', daftar(milik('izin').sort((a, b) => a.keluar < b.keluar ? 1 : -1), x => kr(x.tujuan + (x.alasan ? ': ' + x.alasan : ''), fTgl(x.keluar) + ' sampai ' + fTgl(x.kembali), pil(x.status)), 'Belum pernah izin keluar.'), 'izin'),
      blok('Nilai akademik', h('div', null, nl.length ? tabel(['Mapel', { l: 'Nilai', a: 1 }, 'Huruf'], nl.map(n => [nm('mapel', n.a.mapel), n.h.k && n.h.k.ada ? angka(n.h.p.total, 1) + ' / ' + angka(n.h.k.total, 1) : angka(n.h.p.total, 1), n.h.p.huruf]), { c: 'polos' }) : h('p', { class: 'redup' }, wali ? 'Belum ada nilai yang diterbitkan.' : 'Belum ada nilai.'), hp && hp.jam > 0 && [h('h3', null, 'Kehadiran di kelas'), h('p', null, angka(hp.persen, 0) + '% dari ' + hp.jam + ' jam pelajaran: ' + hp.S + ' sakit, ' + hp.I + ' izin, ' + hp.A + ' alpa.')]), 'akademik'),
      blok('Keuangan', h('div', null, h('p', null, tung.length ? ['Tunggakan ', h('b', null, rp(tung.reduce((a, t) => a + DM.sisa(t), 0)))] : 'Semua tagihan lunas.'), daftar(tung, x => kr(x.jenis + ' ' + DM.fBulan(x.bulan), 'Sisa ' + rp(DM.sisa(x)), pil(x.dibayar > 0 ? 'Sebagian' : 'Belum bayar')), '')), 'keuangan'),
      !wali && blok('Kesehatan', h('div', null, s.alergi && h('p', { class: 'galat' }, s.alergi), daftar(ob, x => kr(x.keluhan, fTgl(x.tgl) + (x.diagnosa ? ' · ' + x.diagnosa : ''), pil(x.status)), 'Belum pernah berkunjung ke UKS.')), 'kesehatan'),
      !wali && blok('Konseling', daftar(milik('konseling'), x => kr(x.kategori, fTgl(x.tgl), pil(x.status)), 'Belum ada konseling.'), 'bk'),
      !wali && blok('Data diri', h('dl', { class: 'rinci' }, [['NIS', s.nis], ['Lahir', [s.tmpt, s.lahir && fTgl(s.lahir)].filter(Boolean).join(', ')], ['Halaqah', nm('halaqah', s.halaqah)], ['Kamar', nm('kamar', s.kamar)], ['Ayah', s.ayah], ['Ibu', s.ibu], ['Wali', s.wali], ['WhatsApp', DM.kontak(s).length ? DM.kontak(s).map(x => h('a', { class: 'blok', href: DM.wa(x.no), target: '_blank', rel: 'noopener' }, x.hub + ': ' + x.no)) : DM.boleh('santri', 'u') ? h('a', { href: '#/nomor-wa' }, 'Belum ada, isi sekarang') : ''], ['Alamat', s.alamat]].map(([a, b]) => [h('dt', null, a), h('dd', null, b || '-')])), 'santri'));
  }
  const kepalaProfil = (s, ...aksi) => h('header', { class: 'profil' }, h('span', { class: 'avatar', 'aria-hidden': 'true' }, s.nama.split(' ').map(x => x[0]).slice(0, 2).join('')), h('div', null, h('h1', null, s.nama), h('p', null, [nm('kelas', s.kelas), nm('halaqah', s.halaqah), 'Kamar ' + nm('kamar', s.kamar)].join(' · '))), h('div', { class: 'aksi' }, aksi));
  H.profil = function (i) {
    const s = ambil('santri', i); if (!s || !DM.boleh('santri') || !DM.cocok(s, 'santri')) return kosong('Santri tidak ditemukan.', h('a', { href: '#/santri' }, 'Kembali ke data santri'));
    return h('div', null, h('a', { class: 'balik', href: '#/santri' }, ik('kembali'), 'Data santri'), kepalaProfil(s, DM.boleh('capaian') && DM.tombolWA(s, 'Laporan WhatsApp', laporanTeks(s)), DM.boleh('santri', 'x') && tbl('Cetak', () => DM.cetak('Laporan Perkembangan Santri', [h('p', null, s.nama + ', ' + nm('kelas', s.kelas)), isiProfil(s)]), { ik: 'cetak' }), DM.boleh('santri', 'u') && tbl('Ubah', () => DM.formulir('santri', s, DM.gambar), { c: 'utama', ik: 'formulir' })), isiProfil(s));
  };
  H.wali = function () {
    const anak = (DM.akun().anak || []).map(i => ambil('santri', i)).filter(Boolean), s = anak.find(x => x.id === S.anak) || anak[0]; if (!s) return kosong('Akun ini belum dihubungkan dengan data anak. Hubungi admin sekolah.');
    return h('div', null, anak.length > 1 && h('div', { class: 'saring' }, DM.pilih(anak.map(x => [x.id, x.nama]), s.id, v => { S.anak = v; DM.gambar(); }, 'Pilih anak')), kepalaProfil(s, tbl('Ajukan izin', () => DM.formulir('izin', { santri: s.id, status: 'Diajukan' }, DM.gambar, { kunci: ['santri', 'status', 'tibaTgl'] }), { c: 'utama' })), isiProfil(s, true));
  };
  DM.laporanTeks = laporanTeks;
})(window.DM);
