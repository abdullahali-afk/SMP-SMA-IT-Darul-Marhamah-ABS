/* Halaman Sambungan online, bilah status di atas halaman, dan menu PPDB saat tersambung ke PPDB online. */
(function (DM) {
  'use strict';
  const { h, tbl, kepala, semua, ambil, simpan, toast, angka, H, T } = DM, C = DM.sambung, PS = DM.petaSambung, WEB = 'https://darulmarhamahabs.my.id/';
  const pukul = w => { const d = new Date(w); return DM.pad(d.getHours()) + '.' + DM.pad(d.getMinutes()); }, ke = () => [DM.daring('guru') && 'Portal Guru', DM.daring('ppdb') && 'PPDB online'].filter(Boolean).join(' dan ');

  /* ---------- Bilah status ---------- */
  const status = () => ({ baik: C.menunggu ? ['jalan', 'Mengirim ' + C.menunggu + ' perubahan…'] : C.tahan.size ? ['awas', C.tahan.size + ' data belum bisa dikirim'] : ['baik', 'Semua sama' + (C.terakhir ? ' · ' + pukul(C.terakhir) : '')], jalan: ['jalan', C.menunggu ? 'Mengirim ' + C.menunggu + ' perubahan…' : 'Menyamakan data…'], luring: ['awas', 'Tidak ada internet' + (C.menunggu ? ' · ' + C.menunggu + ' perubahan menunggu dikirim' : '')], masuk: ['buruk', 'Perlu masuk lagi'], tanya: ['awas', 'Penghapusan menunggu persetujuan'], galat: ['buruk', 'Sambungan bermasalah'], putus: ['', 'Tidak tersambung'] })[C.keadaan];
  let elStatus = null, elHal = null;
  DM.bilahSambungan = () => { elStatus = h('b', { role: 'status' }); const a = h('a', { class: 'contoh sambung', href: '#/sambungan' }, h('span', null, 'Tersambung ke ' + ke() + '. Perubahan di sini langsung berlaku di sana.'), elStatus); C.gambarLencana(); return a; };
  C.gambarLencana = () => { const [n, t] = status(); if (elStatus) { elStatus.className = n; elStatus.textContent = t; } if (elHal && elHal.isConnected) elHal.replaceChildren(isiStatus()); };

  /* ---------- Halaman ---------- */
  function formMasuk(label, selesai) {
    const p = h('p', { class: 'galat', role: 'alert' }), e = h('input', { id: 'sb-email', type: 'email', autocomplete: 'username', required: true, value: (C.sesi() || {}).email || '' }), s = h('input', { id: 'sb-sandi', type: 'password', autocomplete: 'current-password', required: true }), k = h('button', { type: 'submit', class: 'tbl utama' }, label);
    return h('form', { class: 'form satu', novalidate: true, onsubmit: async ev => { ev.preventDefault(); if (!e.value.trim() || !s.value) { p.textContent = 'Isi email dan password.'; return; } p.textContent = ''; k.disabled = true; k.textContent = 'Menyambungkan…'; try { const r = await C.sambungkan(e.value, s.value); s.value = ''; selesai(r); } catch (x) { if (!x.message || x instanceof Error) console.error(x); p.textContent = x.message || 'Sambungan gagal. Coba lagi.'; k.disabled = false; k.textContent = label; } } },
      h('div', { class: 'isian' }, h('label', { for: 'sb-email' }, 'Email akun Portal Guru atau Panel Admin'), e), h('div', { class: 'isian' }, h('label', { for: 'sb-sandi' }, 'Password'), s), p, h('div', { class: 'aksi kiri' }, k));
  }
  function setelahSambung(r) {
    if (r.lagi) { DM.gambar(); return toast('Tersambung lagi.'); } const n = r.lebih.kelas.length, m = r.lebih.santri.length, teks = [n && n + ' kelas', m && m + ' santri'].filter(Boolean).join(' dan '); DM.gambar();
    const isi = [h('p', null, 'Data sekarang sama dengan ' + ke() + ': ' + [DM.daring('guru') && semua('kelas').length + ' kelas, ' + semua('santri').length + ' santri, ' + semua('ajar').length + ' pembagian mengajar', DM.daring('ppdb') && semua('pendaftar').length + ' pendaftar'].filter(Boolean).join(', ') + '.'), h('p', null, 'Isi aplikasi ini sebelumnya sudah disalin dan bisa dilihat lagi lewat Cadangan data.')];
    if (!teks) return DM.panel('Sudah tersambung', h('div', null, isi), [tbl('Mengerti', () => DM.tutupPanel(), { c: 'utama' })], { c: 'kecil' });
    const t = DM.panel('Sudah tersambung', h('div', null, isi, h('p', { class: 'info peringatan' }, h('b', null, teks + ' hanya ada di aplikasi ini. '), 'Kirim juga ke Portal Guru? Contoh: ' + r.lebih.kelas.concat(r.lebih.santri).slice(0, 4).map(x => x.nama).join(', ') + '.')), [tbl('Tidak, cukup di cadangan', () => t()), tbl('Kirim ' + teks, () => { t(); C.kirimLebih(r.lebih); DM.gambar(); }, { c: 'utama' })], { c: 'kecil' });
  }
  function isiStatus() {
    const [n, t] = status(), s = C.sesi(); if (!s) return h('div'); const baris = [...C.tahan.entries()];
    return h('div', { class: 'dua' }, h('div', null,
      h('section', { class: 'kartu' }, h('h2', null, 'Keadaan sambungan'), h('p', { class: 'titik ' + n }, h('b', null, t)), C.pesan && h('p', null, C.pesan), h('p', { class: 'redup' }, 'Masuk sebagai ' + s.nama + ' (' + s.namaPeran + '). Perubahan dikirim sekitar satu detik setelah disimpan, dan data dari sana diperiksa tiap 20 detik selama halaman ini terbuka. Portal Guru di HP guru memeriksa data tiap satu menit.'),
        C.keadaan === 'masuk' ? formMasuk('Masuk lagi', setelahSambung) : h('div', { class: 'aksi kiri' }, tbl('Samakan sekarang', () => C.sekarang(), { c: 'utama', mati: C.keadaan === 'jalan' }), tbl('Putuskan sambungan', () => DM.tanya('Putuskan sambungan?', (C.menunggu ? C.menunggu + ' perubahan belum terkirim dan tidak akan dikirim. ' : '') + 'Data tetap ada di browser ini, tetapi perubahan setelah ini tidak lagi sampai ke ' + ke() + '.', 'Putuskan', () => C.putus()), { c: 'bahaya' }))),
      C.tanya && h('section', { class: 'kartu jarak' }, h('h2', null, C.tanya.n + ' data akan dihapus di Portal Guru'), h('p', null, 'Penghapusan sebanyak ini ditahan dulu supaya tidak terjadi karena salah tekan.'), h('ul', { class: 'daftar-tahan' }, C.tanya.daftar.slice(0, 12).map(x => h('li', null, x.r ? DM.namaBaris(x.p.l, x.r) : x.s.m.nama || x.s.m.judul || x.s.m.mapel || x.s.m.materi || 'Data ' + x.p.l)), C.tanya.n > 12 && h('li', null, 'dan ' + (C.tanya.n - 12) + ' lainnya')), h('div', { class: 'aksi kiri' }, tbl('Kembalikan semuanya', () => C.batalkanHapus(), { c: 'utama' }), tbl('Hapus juga di Portal Guru', () => C.setujuiHapus(), { c: 'bahaya' }))),
      baris.length > 0 && h('section', { class: 'kartu jarak' }, h('h2', null, 'Belum bisa dikirim'), h('ul', { class: 'daftar-tahan' }, baris.map(([, x]) => h('li', null, x.pesan))), h('p', { class: 'redup' }, 'Data ini tetap ada di sini dan dicoba lagi setelah diperbaiki.'))),
    h('section', { class: 'kartu' }, h('h2', null, 'Catatan sambungan'), C.kabar.length ? h('ul', { class: 'daftar-tahan' }, C.kabar.slice(0, 15).map(k => h('li', null, h('small', { class: 'redup' }, pukul(k.w)), ' ', k.t))) : h('p', { class: 'redup' }, 'Belum ada catatan. Perubahan yang ditolak server akan tertulis di sini.')));
  }
  H.sambungan = function () {
    if (DM.daring()) { elHal = h('div', null, isiStatus()); return h('div', null, kepala('Sambungan Online', 'Tersambung ke ' + ke() + '.'), elHal); }
    const bagian = (j, t) => h('li', null, h('b', null, j + ' '), t);
    return h('div', null, kepala('Sambungan Online', 'Menyamakan data aplikasi ini dengan Portal Guru dan PPDB online, dua arah.'), h('div', { class: 'dua' },
      h('section', { class: 'kartu' }, h('h2', null, 'Sambungkan'), !window.DM_SERVER ? h('p', null, 'Sambungan hanya tersedia di berkas aplikasi yang sudah digabung (scripts/buat-sistem.py).') : [h('p', { class: 'info peringatan' }, h('b', null, 'Setelah tersambung, ini data yang sungguh dipakai. '), 'Setiap perubahan di sini langsung berlaku di Portal Guru dan PPDB, begitu juga sebaliknya.'), formMasuk('Masuk dan sambungkan', setelahSambung)]),
      h('section', { class: 'kartu' }, h('h2', null, 'Yang ikut tersambung'), h('ul', { class: 'daftar-tahan' }, bagian('Portal Guru:', 'kelas, santri, guru wali, pembagian mengajar, jadwal, jam pelajaran, aturan nilai, RPS, daftar hadir, nilai, tugas, bank soal, dan dokumen.'), bagian('PPDB:', 'data pendaftar, status pembayaran, hasil tes, nilai tes, kelulusan, dan pesan panitia.'), bagian('Tetap di sini saja:', 'halaqah, setoran, asrama, keuangan, dan menu lain yang belum ada di Portal Guru.'), bagian('Hak akses:', 'mengikuti akun yang dipakai masuk. Admin bisa mengubah semuanya, guru hanya kelasnya sendiri.')))));
  };

  /* ---------- PPDB ---------- */
  const isiAda = v => v != null && v !== '', awal = Object.assign({}, T.pendaftar), komponen = p => ((DM.data().ppdb || {}).komponen || []).filter(k => k.kode && k.nama && (!p || !p.jenjang || !k.berlaku || k.berlaku === 'Semua jenjang' || k.berlaku === p.jenjang)), maks = k => +k.maks > 0 ? +k.maks : 100;
  // Nilai akhir dihitung sama dengan Panel Admin: rata-rata berbobot komponen yang sudah diisi, skala 0 sampai 100
  DM.nilaiPpdb = function (p) {
    const ks = DM.daring('ppdb') ? komponen(p).map(k => ({ v: p['n_' + k.kode], m: maks(k), w: isiAda(k.bobot) && +k.bobot >= 0 ? +k.bobot : 1 })).filter(k => k.w) : ['quran', 'akademik', 'wawancara'].map(k => ({ v: p[k], m: 100, w: 1 })), d = ks.filter(k => isiAda(k.v)), w = d.reduce((n, k) => n + k.w, 0);
    return { akhir: w ? d.reduce((n, k) => n + Math.min(100, Math.max(0, 100 * k.v / k.m)) * k.w, 0) / w : null, lengkap: ks.length > 0 && d.length === ks.length };
  };
  const L = PS.LABEL, opsi = o => Object.values(o);
  DM.kolomPpdb = function () {
    for (const k in T.pendaftar) delete T.pendaftar[k]; Object.assign(T.pendaftar, awal); if (!DM.daring('ppdb')) return;
    const kol = (k, l, j, p, f) => ({ k, l, j: j || 'teks', p, w: /\*/.test(f || ''), s: /-/.test(f || '') }), lama = k => awal.kolom.find(x => x.k === k); let yakin = '';
    Object.assign(T.pendaftar, {
      ket: 'Tersambung dengan PPDB online. Status dan pesan langsung tampil di dashboard calon santri.', tetap: ['nomor', 'daftar', 'tahap'],
      kolom: [lama('nama'), kol('nomor', 'Nomor'), lama('daftar'), Object.assign({}, lama('jenjang'), { w: false }), Object.assign({}, lama('program'), { w: false }), kol('asal', 'Asal sekolah', 'teks', null, '-'), lama('wali'), kol('hp', 'WhatsApp', 'teks', null, '-'), kol('bayar', 'Pembayaran', 'pilih', opsi(L.bayar)), kol('tesAwal', 'Tes tahap awal', 'pilih', opsi(L.tes)), kol('tesAkhir', 'Tes tahap akhir', 'pilih', opsi(L.tes)), kol('hasil', 'Kelulusan', 'pilih', opsi(L.lulus))]
        .concat(komponen().map(k => Object.assign(kol('n_' + k.kode, k.nama + (maks(k) !== 100 || k.satuan ? ' (dari ' + maks(k) + (k.satuan ? ' ' + k.satuan : '') + ')' : ''), 'angka', null, '-'), { maks: maks(k) })), [kol('pesan', 'Pesan untuk calon santri', 'panjang', null, '-'), lama('tahap')]),
      hitung: [['Nilai akhir', r => { const n = DM.nilaiPpdb(r); return n.akhir == null ? '-' : angka(n.akhir, 1) + (n.lengkap ? '' : ' (belum lengkap)'); }]],
      bagian: { nama: 'Data calon santri', bayar: 'Status seleksi', [komponen().length ? 'n_' + komponen()[0].kode : 'pesan']: 'Nilai tes' },
      periksa(r) {
        const x = T.pendaftar.kolom.find(k => k.maks && isiAda(r[k.k]) && +r[k.k] > k.maks); if (x) return x.l + ' paling besar ' + x.maks + '.'; const l = ambil('pendaftar', r.id) || {}, s = r.id + r.hasil;
        if (r.hasil !== l.hasil && yakin !== s) { yakin = s; return (r.hasil === L.lulus.belum ? 'Pengumuman untuk ' + r.nama + ' akan ditarik dari dashboard calon santri.' : 'Hasil "' + r.hasil + '" langsung tampil di dashboard ' + r.nama + '.') + ' Tekan Simpan sekali lagi untuk melanjutkan.'; } yakin = ''; return '';
      },
      sebelum: r => { r.tahap = PS.tahap(r); },
      tolakBaru: () => DM.panel('Pendaftar baru', h('p', null, 'Calon santri mendaftar lewat halaman PPDB online karena setiap pendaftar perlu akun sendiri. Setelah mendaftar, datanya muncul di sini dengan sendirinya.'), [h('a', { class: 'tbl utama', href: WEB + 'pendaftaran/', target: '_blank', rel: 'noopener' }, 'Buka halaman pendaftaran')], { c: 'kecil' }),
      tombol: () => tbl('Pendaftar baru', () => T.pendaftar.tolakBaru(), { ik: 'plus', c: 'utama' }), tolakHapus: 'Menghapus pendaftar ikut menghapus akun dan berkasnya, jadi hanya bisa lewat Panel Admin, menu Pendaftar PPDB.',
      tombolRinci: r => [r.bukti && tbl('Lihat bukti bayar', async () => { const w = window.open('', '_blank'); try { const u = await C.tautanBerkas(r.bukti); if (w) w.location = u; } catch (e) { if (w) w.close(); toast('Bukti bayar tidak bisa dibuka: ' + e.message); } }), h('a', { class: 'tbl', href: WEB + 'admin/#/pendaftar/' + r.id, target: '_blank', rel: 'noopener' }, 'Berkas & tagihan')]
    });
  };
  // Memindahkan kartu di papan seleksi mengubah status resmi di PPDB online
  DM.geserPpdb = function (p, t) {
    const { tes, lulus } = L, o = { Tes: { tesAwal: tes.lulus, tesAkhir: tes.belum, hasil: lulus.belum }, Lulus: { tesAwal: tes.lulus, tesAkhir: tes.lulus, hasil: lulus.lulus }, 'Daftar ulang': { tesAwal: tes.lulus, tesAkhir: tes.lulus, hasil: lulus.lulus }, Cadangan: { hasil: lulus.cadangan }, 'Tidak lulus': { hasil: lulus.tidak_lulus } }[t] || { tesAwal: tes.belum, tesAkhir: tes.belum, hasil: lulus.belum };
    const baru = Object.assign({}, p, o, { tahap: t }), jadi = PS.tahap(baru); if (jadi !== t) { DM.gambar(); return toast(t === 'Berkas lengkap' ? 'Tahap ini tercapai sendiri setelah pembayaran diterima dan calon santri melengkapi formulir wawancara.' : 'Tahap ' + t + ' mengikuti isian calon santri.'); }
    const jalan = () => { const l = { id: p.id, tesAwal: p.tesAwal, tesAkhir: p.tesAkhir, hasil: p.hasil, tahap: p.tahap }; simpan('pendaftar', Object.assign({ id: p.id }, o, { tahap: t })); DM.gambar(); toast(p.nama + ': ' + t + '.', 'Urungkan', () => { simpan('pendaftar', l); DM.gambar(); }); }, n = DM.nilaiPpdb(p);
    if (o.hasil === p.hasil) return jalan(); DM.gambar();
    DM.tanya(o.hasil === lulus.belum ? 'Tarik pengumuman ' + p.nama + '?' : 'Umumkan ' + p.nama + ' ' + o.hasil.toLowerCase() + '?', (o.hasil === lulus.belum ? 'Hasil kelulusan tidak lagi tampil di dashboard calon santri.' : 'Hasil ini langsung tampil di dashboard calon santri.') + (!n.lengkap && o.hasil !== lulus.belum ? ' Nilai tesnya belum lengkap.' : ''), o.hasil === lulus.belum ? 'Tarik' : 'Umumkan', jalan);
  };
})(window.DM);
