/* Komponen bersama: tabel, formulir, pilihan bercari, impor, cetak. */
(function (DM) {
  'use strict';
  const { h, ik, semua, ambil, simpan, hapus, toast, fTgl, rp, angka, S, T } = DM;
  const sama = (a, b) => String(a).localeCompare(String(b), 'id', { numeric: true });
  DM.urutNama = (a, b) => sama(a.nama, b.nama);

  /* ---------- Potongan kecil ---------- */
  const NADA = { baik: ['Aktif', 'Lulus', 'Disetujui', 'Sudah kembali', 'Selesai', 'Sembuh', 'Prestasi', 'Baik', 'Lunas', 'Naik', 'Disahkan', 'Diserahkan', 'Dikembalikan', 'Kembali belajar', 'Daftar ulang', 'Berkembang baik', 'Masuk', 'Diambil', 'Sudah diambil', 'Sesuai target', 'Dibeli', 'Ya', 'Baru dibuat', 'Diterbitkan'], awas: ['Diajukan', 'Menunggu', 'Di pos', 'Istirahat', 'Baru', 'Mengulang', 'Cuti', 'Cadangan', 'Menunggu pemeriksaan', 'Dipinjam', 'Dilaporkan', 'Sebagian', 'Rusak ringan', 'Perlu bimbingan', 'Dipantau', 'Diusulkan', 'Diproses', 'Sedikit tertinggal', 'Stok menipis', 'Segera kedaluwarsa'], buruk: ['Ditolak', 'Dirujuk', 'Pelanggaran', 'Rusak berat', 'Belum bayar', 'Nonaktif', 'Terlambat kembali', 'Lewat batas', 'Lewat tenggat', 'Kedaluwarsa', 'Keluar', 'Tertinggal', 'Tidak lulus', 'Dibatalkan'] };
  const nada = v => Object.keys(NADA).find(k => NADA[k].includes(v)) || 'netral';
  const pil = v => v ? h('span', { class: 'pil ' + nada(v) }, v) : '';
  const tbl = (teks, onclick, o = {}) => h('button', { type: 'button', class: 'tbl ' + (o.c || ''), onclick, disabled: o.mati, title: o.judul, 'aria-label': o.judul }, o.ik && ik(o.ik), teks && h('span', null, teks));
  const kepala = (judul, ket, ...aksi) => h('header', { class: 'kepala' }, h('div', null, h('h1', null, judul), ket && h('p', null, typeof ket === 'string' ? ket.replace(/\.\.(?=\s|$)/g, '.') : ket)), h('div', { class: 'aksi' }, aksi));
  const kosong = (teks, ...aksi) => h('div', { class: 'kosong' }, h('p', null, teks), aksi);
  const bilah = (p, n) => h('span', { class: 'bilah', role: 'img', 'aria-label': Math.round(p) + ' persen' }, h('i', { class: n || '', style: 'width:' + Math.max(0, Math.min(100, p)) + '%' }));
  const pilih = (opsi, nilai, onchange, label, id) => h('select', { value: nilai, onchange: e => onchange(e.target.value), 'aria-label': label, id }, opsi.map(o => Array.isArray(o) ? h('option', { value: o[0] }, o[1]) : h('option', { value: o }, o)));
  const tabel = (kepalaKol, baris, o = {}) => h('div', { class: 'gulir' }, h('table', { class: o.c || 'tumpuk' }, h('thead', null, h('tr', null, kepalaKol.map(k => h('th', { class: k && k.a ? 'kanan' : null, scope: 'col' }, k && k.l !== undefined ? k.l : k)))),
    h('tbody', null, baris.map(b => h('tr', b.at || null, (b.sel || b).map((c, i) => { const k = kepalaKol[i]; return h('td', { class: k && k.a ? 'kanan' : null, 'data-l': k && k.l !== undefined ? k.l : typeof k === 'string' ? k : '' }, c); }))))));
  Object.assign(DM, { pil, tbl, kepala, kosong, bilah, pilih, tabel, nada });

  /* ---------- Panel samping (formulir) ---------- */
  let tutupAktif;
  DM.panel = function (judul, isi, kaki, o = {}) {
    if (tutupAktif) tutupAktif();
    const asal = document.activeElement;
    const d = h('dialog', { class: 'panel ' + (o.c || ''), 'aria-label': judul }, h('div', { class: 'panel-atas' }, h('h2', null, judul), !o.tetap && h('button', { type: 'button', class: 'ikon', 'aria-label': 'Tutup', onclick: () => tutup() }, ik('x'))), h('div', { class: 'panel-isi' }, isi), kaki && h('div', { class: 'panel-kaki' }, kaki));
    const tutup = () => { if (tutupAktif === tutup) tutupAktif = null; d.close(); d.remove(); if (asal && asal.isConnected) asal.focus(); };
    d.addEventListener('cancel', e => { e.preventDefault(); if (!o.jaga || !o.jaga()) tutup(); });
    d.addEventListener('mousedown', e => { if (e.target === d && (!o.jaga || !o.jaga())) tutup(); });
    document.body.append(d); d.showModal(); tutupAktif = tutup; return tutup;
  };
  DM.tutupPanel = () => tutupAktif && tutupAktif();
  DM.tanya = (judul, teks, ya, aksi) => { const t = DM.panel(judul, h('p', null, teks), [tbl('Batal', () => t()), tbl(ya, () => { t(); aksi(); }, { c: 'bahaya' })], { c: 'kecil' }); };

  /* ---------- Pilihan data lain, bisa diketik untuk mencari ---------- */
  const labelRef = (t, r) => r ? DM.namaBaris(t, r) : '';
  const ketRef = (t, r) => t === 'santri' ? [r.nis, (ambil('kelas', r.kelas) || {}).nama].filter(Boolean).join(' · ') : t === 'ajar' ? (ambil('pegawai', r.guru) || {}).nama || '' : r.jabatan || r.program || '';
  function pilihRef(t, nilai, ubah, id, saring) {
    let buka = [], sorot = 0, dipilih = nilai || '';
    const kotak = h('div', { class: 'usul', role: 'listbox', hidden: true, id: id + '-l' });
    const inp = h('input', { id, type: 'text', autocomplete: 'off', role: 'combobox', 'aria-expanded': 'false', 'aria-controls': id + '-l', placeholder: 'Ketik untuk mencari', value: labelRef(t, ambil(t, dipilih)) });
    const tutup = () => { kotak.hidden = true; inp.setAttribute('aria-expanded', 'false'); };
    const ambilSatu = r => { dipilih = r ? r.id : ''; inp.value = labelRef(t, r); ubah(dipilih); tutup(); };
    const gambar = () => {
      const q = inp.value.toLowerCase(), utuh = dipilih && inp.value === labelRef(t, ambil(t, dipilih));
      buka = DM.milikku(t).filter(r => (!saring || saring()(r)) && (t !== 'santri' || r.status === 'Aktif') && (t !== 'pegawai' || r.status !== 'Nonaktif') && (utuh || !q || (labelRef(t, r) + ' ' + ketRef(t, r)).toLowerCase().includes(q))).sort((a, b) => sama(labelRef(t, a), labelRef(t, b))).slice(0, 40);
      sorot = Math.min(sorot, Math.max(0, buka.length - 1));
      kotak.replaceChildren(...(buka.length ? buka.map((r, i) => h('div', { role: 'option', class: i === sorot ? 'sorot' : '', 'aria-selected': String(i === sorot), onmousedown: e => { e.preventDefault(); ambilSatu(r); } }, h('b', null, labelRef(t, r)), h('small', null, ketRef(t, r)))) : [h('p', null, 'Tidak ditemukan')]));
      kotak.hidden = false; inp.setAttribute('aria-expanded', 'true');
    };
    inp.addEventListener('focus', () => { inp.select(); sorot = 0; gambar(); }); inp.addEventListener('input', () => { dipilih = ''; ubah(''); sorot = 0; gambar(); });
    inp.addEventListener('blur', () => { tutup(); if (!dipilih) inp.value = ''; });
    inp.addEventListener('keydown', e => {
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); sorot = Math.max(0, Math.min(buka.length - 1, sorot + (e.key === 'ArrowDown' ? 1 : -1))); gambar(); const x = kotak.querySelector('.sorot'); if (x) x.scrollIntoView({ block: 'nearest' }); }
      else if (e.key === 'Enter' && !kotak.hidden) { e.preventDefault(); if (buka[sorot]) ambilSatu(buka[sorot]); }
      else if (e.key === 'Escape' && !kotak.hidden) { e.preventDefault(); e.stopPropagation(); tutup(); }
    });
    return h('div', { class: 'bungkus-usul' }, inp, kotak);
  }
  DM.pilihRef = pilihRef;

  /* ---------- Tampilan & isian per jenis kolom ---------- */
  const nilaiTeks = (k, r) => { const v = r[k.k]; if (v == null || v === '') return ''; return k.j === 'ref' ? labelRef(k.p, ambil(k.p, v)) || '(terhapus)' : k.j === 'tgl' ? fTgl(v) : k.j === 'bulan' ? DM.fBulan(v) : k.j === 'uang' ? rp(v) : String(v); };
  const kananKah = k => ['angka', 'uang', 'nilai'].includes(k.j);
  const amanTaut = v => /^https?:\/\//i.test(v || '');
  function sel(k, r) {
    const v = r[k.k];
    if (k.j === 'pilih' && /^(status|jenis|hasil|tahap|kondisi|sifat)$/.test(k.k)) return pil(v);
    if (k.j === 'persen') return h('span', { class: 'persen' }, bilah(+v || 0), h('b', null, (+v || 0) + '%'));
    if (k.j === 'tautan') return amanTaut(v) ? h('a', { href: v, target: '_blank', rel: 'noopener', onclick: e => e.stopPropagation() }, 'Buka') : '';
    if (k.j === 'ref' && k.p === 'santri' && ambil('santri', v)) return h('a', { href: '#/profil/' + v, onclick: e => e.stopPropagation() }, nilaiTeks(k, r));
    if (k.j === 'teks' && /[\u0600-\u06ff]/.test(v || '')) return h('span', { lang: 'ar', dir: 'rtl', class: 'arab' }, v);
    return nilaiTeks(k, r);
  }
  function isian(k, r, id, ubah, m) {
    const v = r[k.k] == null ? '' : r[k.k], set = x => { r[k.k] = x; ubah(); };
    if (k.j === 'ref') return pilihRef(k.p, v, set, id, m && m.saringRef && k.p !== 'santri' ? () => m.saringRef(r, k.p) : null);
    if (k.j === 'pilih') return h('select', { id, value: v, onchange: e => set(e.target.value) }, h('option', { value: '' }, 'Pilih'), k.p.map(o => h('option', { value: o }, o)));
    if (k.j === 'panjang') return h('textarea', { id, rows: 3, value: v, oninput: e => set(e.target.value) });
    const j = { tgl: 'date', jam: 'time', bulan: 'month', tautan: 'url' }[k.j], bil = ['angka', 'uang', 'nilai', 'persen'].includes(k.j);
    return h('input', { id, type: j || (bil ? 'number' : 'text'), step: bil ? 'any' : null, min: bil ? 0 : null, max: k.j === 'nilai' || k.j === 'persen' ? 100 : null, inputmode: bil ? 'decimal' : null, value: v, oninput: e => set(bil && e.target.value !== '' ? Number(e.target.value) : e.target.value) });
  }
  function periksa(t, r) {
    const g = {};
    for (const k of T[t].kolom) {
      const v = r[k.k]; if (k.w && (v == null || v === '')) { g[k.k] = 'Wajib diisi'; continue; }
      if (v == null || v === '') continue;
      if (['angka', 'uang', 'nilai', 'persen'].includes(k.j) && (!isFinite(v) || v < 0)) g[k.k] = 'Isi dengan angka';
      if ((k.j === 'nilai' || k.j === 'persen') && v > 100) g[k.k] = 'Paling besar 100';
      if (k.j === 'tautan' && !amanTaut(v)) g[k.k] = 'Tautan harus diawali https://';
      if (k.j === 'tgl' && !/^\d{4}-\d\d-\d\d$/.test(v)) g[k.k] = 'Tanggal tidak dikenali';
      if (k.j === 'pilih' && !k.p.includes(String(v))) g[k.k] = 'Pilihan tidak dikenal';
    }
    const [a, z] = [['mulai', 'akhir'], ['keluar', 'kembali'], ['tgl', 'kembali']].find(([a, z]) => r[a] && r[z] && T[t].kolom.some(k => k.k === z)) || [];
    if (a && r[z] < r[a]) g[z] = 'Tidak boleh sebelum tanggal awal';
    return g;
  }
  DM.formulir = function (t, baris, selesai, o = {}) {
    if (T[t].tolakBaru && !(baris && baris.id)) return T[t].tolakBaru();
    const kunci = (o.kunci || []).concat(T[t].tetap || [], T[t].alur && !DM.boleh(t, 's') ? ['status'] : []), m = Object.assign({}, T[t], { kolom: T[t].kolom.filter(k => !kunci.includes(k.k)) }), r = Object.assign({}, baris), baru = !r.id; let berubah = false; if (baru && m.bawaan) { const b = m.bawaan(); for (const k in b) if (r[k] == null) r[k] = b[k]; }
    if (baru) for (const k of T[t].kolom) if (r[k.k] == null) { if (k.j === 'tgl' && k.k === 'tgl' && k.w) r[k.k] = DM.tgl(); if (k.k === 'status' || k.k === 'tahap') r[k.k] = k.p[0]; if (k.k === 'program') r.program = S.prog || DM.akun().prog || undefined; if (k.k === 'jenjang') r.jenjang = S.jenjang || DM.akun().jenjang || undefined; }
    const pesan = h('p', { class: 'galat', role: 'alert' }), galat = {};
    const f = h('form', { class: 'form', id: 'f-' + t, novalidate: true, onsubmit: e => { e.preventDefault(); kirim(); } }, m.kolom.map(k => { const id = 'k-' + k.k; return [m.bagian && m.bagian[k.k] && h('h3', { class: 'lebar' }, m.bagian[k.k]), h('div', { class: 'isian' + (k.j === 'panjang' ? ' lebar' : '') }, h('label', { for: id }, k.l, k.w && h('span', { 'aria-hidden': 'true' }, ' *')), isian(k, r, id, () => { berubah = true; galat[k.k].textContent = ''; }, m), galat[k.k] = h('small', { class: 'galat' }))]; }), pesan);
    const kirim = lagi => {
      const g = periksa(t, r), awal = Object.keys(g)[0]; for (const k of m.kolom) galat[k.k].textContent = g[k.k] || '';
      pesan.textContent = ''; if (awal) { const e = document.getElementById('k-' + awal); if (e) e.focus(); return; }
      const lain = m.periksa && m.periksa(r); if (lain) { pesan.textContent = lain; return; }
      if (!DM.isWali() && !DM.dalam(r, t)) { pesan.textContent = 'Data ini di luar program, jenjang, atau santri yang bisa Anda kelola saat ini.'; return; }
      if (m.sebelum) m.sebelum(r); simpan(t, r); tutup(); toast(baru ? 'Tersimpan.' : 'Perubahan tersimpan.'); selesai && selesai(r);
      if (lagi === true) { const n = {}; for (const k of m.kolom) if (['tgl', 'kelas', 'ekskul', 'ajar', 'mapel', 'guru', 'tingkat', 'bab', 'jenis', 'tema', 'bahasa', 'program', 'jenjang'].includes(k.k)) n[k.k] = r[k.k]; DM.formulir(t, n, selesai); }
    };
    const tutup = DM.panel((baru ? 'Tambah ' : 'Ubah ') + m.nama.toLowerCase(), f, [baru && !o.kunci && tbl('Simpan & tambah lagi', () => kirim(true)), h('button', { type: 'submit', class: 'tbl utama', form: 'f-' + t }, 'Simpan')], { jaga: () => { if (berubah) { pesan.textContent = 'Isian belum disimpan. Tekan Simpan, atau tombol silang untuk membuang.'; return true; } } });
    const p = f.querySelector('input,select'); if (baru && p && !p.closest('.bungkus-usul')) p.focus();
  };
  DM.hapusBaris = (t, r, selesai) => {
    if (T[t].tolakHapus) return DM.panel('Tidak dihapus dari sini', h('p', null, T[t].tolakHapus), null, { c: 'kecil' });
    const pakai = Object.keys(T).filter(x => T[x].kolom.some(k => k.j === 'ref' && k.p === t && semua(x).some(b => b[k.k] === r.id))).map(x => T[x].nama);
    if (t === 'halaqah' && semua('sesi').some(x => x.halaqah === r.id)) pakai.push('Setoran halaqah');
    if (t === 'santri' && semua('sesi').some(x => x.isi[r.id])) pakai.push('Setoran halaqah');
    if (t === 'santri' && (semua('nilai').some(x => x.data[r.id]) || semua('pertemuan').some(x => x.hadir[r.id]))) pakai.push('Nilai atau daftar hadir pelajaran');
    if (T[t].dipakai) pakai.push(...T[t].dipakai(r)); if (t === 'pegawai' && semua('santri').some(s => s.guruWali === r.id)) pakai.push('Guru wali');
    if (semua('akun').some(a => a.pegawai === r.id || (a.anak || []).includes(r.id))) pakai.push('Akun pengguna');
    if (pakai.length) return DM.panel('Belum bisa dihapus', h('p', null, DM.namaBaris(t, r) + ' masih dipakai di: ' + pakai.join(', ') + '. ' + (T[t].kolom.some(k => k.k === 'status') ? 'Ubah statusnya saja agar riwayatnya tetap ada.' : 'Pindahkan dulu data tersebut.')), null, { c: 'kecil' });
    const batal = hapus(t, r.id); selesai(); toast('Data dihapus.', 'Urungkan', () => { batal(); selesai(); });
  };

  /* ---------- Impor dari Excel (salin-tempel) ---------- */
  function impor(t, selesai) {
    const m = T[t], area = h('textarea', { rows: 8, id: 'impor', 'aria-label': 'Tempel data', placeholder: m.kolom.slice(0, 5).map(k => k.l).join('\t') }), hasil = h('div'); let siap = [];
    const urai = () => {
      const br = area.value.split(/\r?\n/).filter(x => x.trim()).map(x => x.split(x.includes('\t') ? '\t' : ';').map(c => c.trim().replace(/^"|"$/g, '')));
      siap = []; hasil.replaceChildren(); if (br.length < 2) return;
      const kol = br[0].map(j => m.kolom.find(k => k.l.toLowerCase() === j.toLowerCase() || k.k.toLowerCase() === j.toLowerCase())), gagal = [];
      br.slice(1).forEach((b, i) => {
        const r = m.bawaan ? m.bawaan() : {}; let g = '';
        kol.forEach((k, n) => {
          let v = b[n]; if (!k || !v) return;
          if (k.j === 'ref') { const o = DM.milikku(k.p).filter(x => labelRef(k.p, x).toLowerCase() === v.toLowerCase() || (x.nis && x.nis === v)); if (o.length !== 1) { g = k.l + ' "' + v + '" ' + (o.length ? 'ada lebih dari satu' : 'tidak ditemukan'); return; } v = o[0].id; }
          if (k.j === 'pilih') v = k.p.find(o => o.toLowerCase() === v.toLowerCase()) || v;
          if (k.j === 'uang') v = Number(v.replace(/[^\d]/g, '')); else if (['angka', 'nilai', 'persen'].includes(k.j)) v = Number(v.replace(',', '.'));
          if (k.j === 'tgl') { const d = v.match(/^(\d{1,2})[\/\-.](\d{1,2})[\/\-.](\d{4})$/); if (d) v = d[3] + '-' + DM.pad(d[2]) + '-' + DM.pad(d[1]); }
          r[k.k] = v;
        });
        if (m.kolom.some(k => k.k === 'status') && (!r.status || (m.alur && !DM.boleh(t, 's')))) r.status = m.kolom.find(k => k.k === 'status').p[0];
        const p = g ? {} : periksa(t, r), a = Object.keys(p)[0]; if (a) g = m.kolom.find(k => k.k === a).l + ': ' + p[a].toLowerCase(); if (!g && !DM.dalam(r, t)) g = 'di luar cakupan akun ini';
        g ? gagal.push('Baris ' + (i + 2) + ': ' + g) : siap.push(r);
      });
      DM.tambah(hasil, [h('p', null, h('b', null, siap.length + ' baris siap disimpan'), gagal.length ? ', ' + gagal.length + ' baris dilewati.' : '.'), gagal.length ? h('ul', { class: 'galat' }, gagal.slice(0, 8).map(x => h('li', null, x))) : '']);
    };
    area.addEventListener('input', urai);
    const tutup = DM.panel('Impor ' + m.nama.toLowerCase(), h('div', { class: 'form' }, h('div', { class: 'lebar' }, h('p', null, 'Salin tabel dari Excel beserta baris judulnya, lalu tempel di sini. Judul kolom yang dikenali: ' + m.kolom.map(k => k.l + (k.w ? ' *' : '')).join(', ') + '.'), area, hasil)), [tbl('Unduh format kosong', () => DM.unduh('format-' + t + '.csv', DM.keCSV([m.kolom.map(k => k.l)]))), tbl('Simpan', () => {
      if (!siap.length) return toast('Belum ada baris yang bisa disimpan.');
      // m.periksa membaca stok terkini, jadi diperiksa satu per satu saat menyimpan
      let n = 0; for (const r of siap) if (!(m.periksa && m.periksa(r))) { simpan(t, r, true); n++; }
      tutup(); toast(n + ' baris ditambahkan' + (n < siap.length ? ', ' + (siap.length - n) + ' ditolak.' : '.')); selesai();
    }, { c: 'utama' })]);
  }

  DM.impor = impor;

  /* ---------- Cetak ---------- */
  DM.cetak = function (judul, isi, o = {}) {
    const c = document.getElementById('cetak');
    c.replaceChildren(h('div', { class: 'kop' }, h('img', { src: DM.LOGO || '../assets/logo.png', alt: '' }), h('div', null, h('b', null, "SMP & SMA IT Darul Marhamah Al-Qur'an Boarding School"), h('span', null, 'Jl. Perintis Kemerdekaan 3, BTN Asal Mula Blok E2/B, Tamalanrea Indah, Makassar'))), judul && h('h1', null, judul), isi, h('p', { class: 'kaki-cetak' }, (o.kaki ? o.kaki + ' ' : '') + 'Dicetak ' + DM.fTglP(DM.tgl())));
    const im = c.querySelector('img'), jalan = () => window.print(); if (im.complete) jalan(); else im.onload = im.onerror = jalan;
  };

  /* ---------- Halaman tabel serbaguna ---------- */
  DM.halamanTabel = function (t, awal) {
    const m = T[t], b = x => DM.boleh(t, x), st = Object.assign({ q: '', s: {}, u: '', arah: 1, hal: 0 }, awal);
    const wadah = h('div'), PER = 25, tampil = m.kolom.filter(k => !k.s), saring = m.kolom.filter(k => (k.j === 'pilih' && !k.s && k.p.length < 12) || (k.j === 'ref' && ['kelas', 'halaqah', 'kamar', 'ekskul'].includes(k.p)));
    const data = () => {
      const q = st.q.toLowerCase();
      let a = semua(t).filter(r => DM.dalam(r, t) && saring.every(k => !st.s[k.k] || r[k.k] === st.s[k.k]) && (!q || m.kolom.some(k => nilaiTeks(k, r).toLowerCase().includes(q))));
      const u = m.kolom.find(k => k.k === st.u) || m.kolom.find(k => k.j === 'tgl' && !k.s && k.w), turun = st.u ? st.arah : -1;
      if (u) a = a.slice().sort((x, y) => turun * (['tgl', 'jam', 'bulan'].includes(u.j) ? sama(x[u.k] || '', y[u.k] || '') : kananKah(u) || u.j === 'persen' ? (+x[u.k] || 0) - (+y[u.k] || 0) : sama(nilaiTeks(u, x), nilaiTeks(u, y))));
      return a;
    };
    const tableRows = (a, polos) => a.map(r => tampil.map(k => polos ? nilaiTeks(k, r) : sel(k, r)).concat((m.hitung || []).map(([, f]) => f(r))));
    const isi = h('div', { class: 'kartu rapat' }), jml = h('span', { class: 'redup', 'aria-live': 'polite' });
    const gambar = () => {
      const a = data(), hal = Math.max(1, Math.ceil(a.length / PER)); st.hal = Math.min(st.hal, hal - 1);
      const ptg = a.slice(st.hal * PER, st.hal * PER + PER), judul = tampil.map(k => ({ a: kananKah(k), l: h('button', { type: 'button', class: 'urut' + (st.u === k.k ? ' on' : ''), 'aria-label': 'Urutkan ' + k.l, onclick: () => { st.arah = st.u === k.k ? -st.arah : 1; st.u = k.k; gambar(); } }, k.l, st.u === k.k ? (st.arah > 0 ? ' ↑' : ' ↓') : ''), n: k.l })).concat((m.hitung || []).map(([l]) => l), ['']);
      jml.textContent = angka(a.length) + ' ' + (m.satuan || 'data');
      isi.replaceChildren(); DM.tambah(isi, [a.length ? tabel(judul, ptg.map((r, i) => {
        const w = m.awas && m.awas(r), al = m.alur && b('s') && m.alur[r.status];
        const s = tableRows([r])[0]; if (w) s[0] = [s[0], ' ', pil(w)];
        s.push(h('div', { class: 'aksi-baris' }, (al || []).map(x => tbl(x, e => { e.stopPropagation(); const n = Object.assign({}, r, { status: x }); m.saatAlur && m.saatAlur(n, x); const g = m.periksa && m.periksa(n); if (g) return toast(g); const lama = Object.assign({}, r); simpan(t, n); gambar(); toast('Status: ' + x + '.', 'Urungkan', () => { simpan(t, lama); gambar(); }); }, { c: 'mini' })), b('u') && tbl('', e => { e.stopPropagation(); DM.formulir(t, r, gambar); }, { ik: 'formulir', c: 'mini polos', judul: 'Ubah ' + DM.namaBaris(t, r) }), b('h') && tbl('', e => { e.stopPropagation(); DM.hapusBaris(t, r, gambar); }, { ik: 'sampah', c: 'mini polos', judul: 'Hapus ' + DM.namaBaris(t, r) })));
        return { at: { onclick: () => { if (getSelection().toString()) return; m.buka ? location.hash = m.buka(r) : rincian(t, r, gambar, b('u')); }, class: 'klik' }, sel: s };
      })) : kosong(st.q || Object.values(st.s).some(Boolean) ? 'Tidak ada data yang cocok dengan pencarian ini.' : 'Belum ada ' + m.nama.toLowerCase() + '.', b('t') && tbl('Tambah', () => DM.formulir(t, {}, gambar), { c: 'utama', ik: 'plus' })), hal > 1 && h('div', { class: 'halaman' }, tbl('Sebelumnya', () => { st.hal--; gambar(); }, { mati: !st.hal }), h('span', null, st.hal + 1 + ' dari ' + hal), tbl('Berikutnya', () => { st.hal++; gambar(); }, { mati: st.hal >= hal - 1 }))]);
      isi.querySelectorAll('tbody tr').forEach(tr => [...tr.cells].forEach((c, i) => { if (judul[i] && judul[i].n) c.dataset.l = judul[i].n; }));
      const rk = wadah.querySelector('.ringkas'); if (rk) rk.replaceChildren(...m.ringkas(a).map(([l, v]) => h('div', null, h('span', null, l), h('b', null, v))));
    };
    const barisEks = () => [tampil.map(k => k.l).concat((m.hitung || []).map(x => x[0]))].concat(data().map(r => tableRows([r], true)[0].map(String)));
    const lengkap = () => [m.kolom.map(k => k.l)].concat(data().map(r => m.kolom.map(k => ['uang', 'tgl'].includes(k.j) ? r[k.k] : nilaiTeks(k, r))));
    DM.tambah(wadah, [kepala(m.nama, m.ket, b('x') && tbl('Cetak', () => { const e = barisEks(); DM.cetak(m.nama, tabel(e[0], e.slice(1), { c: 'polos' })); }, { ik: 'cetak' }), b('x') && tbl('Excel', () => DM.unduh(t + '-' + DM.tgl() + '.csv', DM.keCSV(lengkap())), { ik: 'unduh' }), m.tombolLain && m.tombolLain(), b('t') && !m.tombol && tbl('Impor', () => impor(t, gambar), { ik: 'unggah' }), b('t') && (m.tombol ? m.tombol() : tbl('Tambah', () => DM.formulir(t, {}, gambar), { ik: 'plus', c: 'utama' }))), m.ringkas && h('div', { class: 'ringkas' }),
      h('div', { class: 'saring' }, h('label', { class: 'cari' }, ik('cari'), h('input', { type: 'search', placeholder: 'Cari di ' + m.nama.toLowerCase(), 'aria-label': 'Cari', value: st.q, oninput: e => { st.q = e.target.value; st.hal = 0; gambar(); } })), saring.map(k => pilih([['', k.l + ': semua']].concat(k.j === 'ref' ? DM.milikku(k.p).sort(DM.urutNama).map(o => [o.id, o.nama]) : k.p), st.s[k.k] || '', v => { st.s[k.k] = v; st.hal = 0; gambar(); }, 'Saring ' + k.l)), jml), isi]);
    gambar(); return wadah;
  };
  function rincian(t, r, ulang, ubah) {
    const m = T[t], tutup = DM.panel(DM.namaBaris(t, r), h('dl', { class: 'rinci' }, m.kolom.map(k => [h('dt', null, k.l), h('dd', null, sel(k, r) || '-')]), (m.hitung || []).map(([l, f]) => [h('dt', null, l), h('dd', null, f(r))])), [m.tombolRinci && m.tombolRinci(r), ubah && tbl('Ubah', () => { tutup(); DM.formulir(t, r, ulang); }, { c: 'utama' })]);
  }

  /* ---------- Hitungan bersama ---------- */
  DM.sisaObat = o => (+o.stok || 0) - semua('uks').filter(u => u.obat === o.id).reduce((a, u) => a + (+u.jml || 0), 0);
  DM.stokBahan = i => { const b = ambil('bahan', i); return b ? Math.round(100 * semua('mutasi').filter(m => m.bahan === i).reduce((a, m) => a + (m.jenis === 'Masuk' ? 1 : -1) * (+m.jml || 0), +b.awal || 0)) / 100 : 0; };
  DM.setoran = (sid, jenis, a, z) => { const o = []; for (const x of semua('sesi')) if (x.jenis === jenis && x.isi[sid] && (!a || x.tgl >= a) && (!z || x.tgl <= z)) o.push(Object.assign({ tgl: x.tgl, sesi: x.id }, x.isi[sid])); return o.sort((p, q) => q.tgl < p.tgl ? -1 : 1); };
  const jumlahHlm = a => a.reduce((n, x) => n + (+x.hlm || 0), 0);
  DM.hafalan = s => (+s.awal || 0) + jumlahHlm(DM.setoran(s.id, 'ziyadah'));
  DM.capaian = s => {
    const kini = DM.tgl(), t = semua('target').filter(x => x.santri === s.id && x.mulai <= kini).sort((a, b) => b.mulai < a.mulai ? -1 : 1)[0]; if (!t) return null;
    const dapat = jumlahHlm(DM.setoran(s.id, 'ziyadah', t.mulai, t.akhir)), lama = DM.selisih(t.mulai, t.akhir) + 1, jalan = Math.min(lama, DM.selisih(t.mulai, kini) + 1);
    const mesti = t.hlm * jalan / lama, r = mesti ? dapat / mesti : 1; return { t, dapat, mesti, persen: 100 * dapat / t.hlm, status: r >= .95 ? 'Sesuai target' : r >= .7 ? 'Sedikit tertinggal' : 'Tertinggal' };
  };
  DM.juz = h => angka(h / 20, 1) + ' juz';
  DM.hadir = (sid, jenis) => { const o = { H: 0, I: 0, S: 0, A: 0 }; for (const x of DM.setoran(sid, jenis || 'ziyadah')) o[x.h]++; return o; };
  DM.poin = (sid, jenis) => semua('poin').filter(p => p.santri === sid && p.jenis === jenis && p.status === 'Disahkan').reduce((a, p) => a + (+p.nilai || 0), 0);
  DM.sisa = t => Math.max(0, (+t.nominal || 0) - (+t.dibayar || 0));
})(window.DM);
