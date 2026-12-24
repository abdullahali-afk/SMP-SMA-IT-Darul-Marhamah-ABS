/* Portal Guru Darul Marhamah ABS
 * Satu halaman, ramah HP, tetap jalan saat sinyal hilang:
 * semua data disimpan dulu di perangkat, lalu dikirim ke Supabase begitu online.
 * Tanpa konfigurasi/koneksi pertama kali → Mode Coba (data contoh, hanya di perangkat ini).
 */
(function () {
  'use strict';

  /* ================= Utilitas ================= */
  const app = document.getElementById('app');
  const PATH = {
    menu: 'M4 6h16M4 12h16M4 18h16', x: 'M18 6 6 18M6 6l12 12', home: 'M3 11l9-8 9 8M5 10v10h14V10',
    kalender: 'M8 2v4M16 2v4M3 9h18M5 4h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z',
    hadir: 'M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM16 11l2 2 4-4',
    buku: 'M2 4h6a4 4 0 0 1 4 4v13a3 3 0 0 0-3-3H2zM22 4h-6a4 4 0 0 0-4 4v13a3 3 0 0 1 3-3h7z',
    dokumen: 'M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8zM14 2v6h6M16 13H8M16 17H8M10 9H8',
    nilai: 'M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7M18.5 2.5a2.1 2.1 0 0 1 3 3L12 15l-4 1 1-4z',
    tugas: 'M9 2h6a1 1 0 0 1 1 1v2a1 1 0 0 1-1 1H9a1 1 0 0 1-1-1V3a1 1 0 0 1 1-1zM16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2M9 12h6M9 16h6',
    soal: 'M12 8c4.97 0 9-1.34 9-3s-4.03-3-9-3-9 1.34-9 3 4.03 3 9 3zM3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5M3 12c0 1.66 4 3 9 3s9-1.34 9-3',
    santri: 'M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75',
    akun: 'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM12 13a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM6.2 18.8a7 7 0 0 1 11.6 0',
    papan: 'M2 4h20v12H2zM12 16v4M8 20h8', jam: 'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM12 6v6l4 2',
    cek: 'M9 11l3 3 8-8M20 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11', plus: 'M12 5v14M5 12h14',
    cetak: 'M6 9V2h12v7M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2M6 14h12v8H6z',
    salin: 'M9 9h11v11H9zM5 15H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v1',
    unduh: 'M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3', kembali: 'M19 12H5M12 19l-7-7 7-7',
    tautan: 'M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71',
    keluar: 'M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9',
    kompas: 'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM16 8l-2.4 5.6L8 16l2.4-5.6z',
    sinkron: 'M21 12a9 9 0 0 1-15 6.7L3 16M3 12a9 9 0 0 1 15-6.7L21 8M21 3v5h-5M3 21v-5h5',
    topi: 'M22 10 12 5 2 10l10 5 10-5zM6 12v5c3 2 9 2 12 0v-5',
    web: 'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM2 12h20M12 2a15 15 0 0 1 0 20M12 2a15 15 0 0 0 0 20',
    sampah: 'M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6', panel: 'M3 3h7v7H3zM14 3h7v7h-7zM14 14h7v7h-7zM3 14h7v7H3z',
    lapis: 'M12 2 2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5', orang: 'M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21v-1a6 6 0 0 1 6-6h4a6 6 0 0 1 6 6v1',
    grafik: 'M3 3v18h18M7 15l4-4 3 3 6-6'
  };
  function ik(n) {
    const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('fill', 'none'); s.setAttribute('stroke', 'currentColor');
    s.setAttribute('stroke-width', '2'); s.setAttribute('stroke-linecap', 'round'); s.setAttribute('stroke-linejoin', 'round');
    s.setAttribute('class', 'ik'); s.setAttribute('aria-hidden', 'true');
    const p = document.createElementNS('http://www.w3.org/2000/svg', 'path'); p.setAttribute('d', PATH[n] || ''); s.append(p);
    return s;
  }
  function h(tag, at) {
    const el = document.createElement(tag);
    let nilaiAwal;
    if (at) for (const k of Object.keys(at)) {
      const v = at[k];
      if (v == null || v === false) continue;
      if (k.slice(0, 2) === 'on' && typeof v === 'function') el.addEventListener(k.slice(2), v);
      else if (k === 'class') el.className = v;
      else if (k === 'value') nilaiAwal = v;
      else el.setAttribute(k, v === true ? '' : v);
    }
    for (let i = 2; i < arguments.length; i++) tambah(el, arguments[i]);
    if (nilaiAwal !== undefined) el.value = nilaiAwal;
    return el;
  }
  function tambah(el, c) {
    if (c == null || c === false) return;
    if (Array.isArray(c)) { c.forEach(x => tambah(el, x)); return; }
    el.append(c.nodeType ? c : document.createTextNode(String(c)));
  }
  const pad = n => String(n).padStart(2, '0');
  const tglLokal = (d = new Date()) => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  const keTgl = s => { const [y, m, d] = String(s).split('-').map(Number); return new Date(y, m - 1, d); };
  const HARI = ['Ahad', 'Senin', 'Selasa', 'Rabu', 'Kamis', "Jum'at", 'Sabtu'];
  const HARI_KE = ['', 'Senin', 'Selasa', 'Rabu', 'Kamis', "Jum'at", 'Sabtu', 'Ahad']; // 1..7
  const BULAN = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
  const hariKe = d => d.getDay() === 0 ? 7 : d.getDay();
  const fmtTgl = s => { if (!s) return '-'; const d = keTgl(s); return HARI[d.getDay()] + ', ' + d.getDate() + ' ' + BULAN[d.getMonth()] + ' ' + d.getFullYear(); };
  const fmtTglP = s => { if (!s) return '-'; const d = keTgl(s); return d.getDate() + ' ' + BULAN[d.getMonth()].slice(0, 3) + ' ' + d.getFullYear(); };
  const fmtTglK = s => { if (!s) return '-'; const d = keTgl(s); return d.getDate() + '/' + (d.getMonth() + 1); };
  function hijriah(d) {
    try { return new Intl.DateTimeFormat('id-ID-u-ca-islamic-umalqura', { day: 'numeric', month: 'long', year: 'numeric' }).format(d); } catch (e) { return ''; }
  }
  const angka = (x, n = 2) => (Math.round(x * 10 ** n) / 10 ** n).toFixed(n).replace('.', ',');
  const bacaAngka = s => { const t = String(s == null ? '' : s).trim().replace(',', '.'); if (t === '') return null; const x = Number(t); return isFinite(x) ? x : NaN; };
  const uuid = () => (crypto.randomUUID ? crypto.randomUUID() : 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, c => {
    const r = Math.random() * 16 | 0; return (c === 'x' ? r : (r & 3 | 8)).toString(16);
  }));
  function inisial(nama) {
    const kata = String(nama || 'Guru').replace(/,.*$/, '').split(/\s+/).filter(w => w && !/^(ustadz|ustadzah|ust\.?|ustz\.?|dr\.?|drs\.?|h\.|hj\.|ir\.|prof\.?|kh\.?|bapak|ibu)$/i.test(w));
    return ((kata[0] || 'G').charAt(0)).toUpperCase();
  }
  // Tabel .stack di HP: setiap sel diberi label kolom
  new MutationObserver(() => {
    for (const c of document.querySelectorAll('.stack td:not([data-l])')) {
      let i = 0, p = c; while ((p = p.previousElementSibling)) i += p.colSpan;
      const th = c.closest('table').rows[0].cells[i]; c.dataset.l = th ? th.textContent : '';
    }
  }).observe(document.documentElement, { childList: true, subtree: true });
  const urutNama = (a, b) => (a.nama || '').localeCompare(b.nama || '', 'id');
  // Urutan kelas: urutan yang diatur Bidang Kurikulum per program (ag_pengaturan.data.urut_kelas),
  // selain itu menurut tingkat (VII, VIII, IX, X, XI, XII), lalu nama.
  const ROMAWI = { I: 1, II: 2, III: 3, IV: 4, V: 5, VI: 6, VII: 7, VIII: 8, IX: 9, X: 10, XI: 11, XII: 12 };
  const tingkatKelas = (nama) => {
    const m = String(nama || '').trim().replace(/^kelas\s*/i, '').match(/^(\d+|[IVX]+)(?![IVX])/);
    return !m ? 99 : /^\d/.test(m[1]) ? Number(m[1]) : (ROMAWI[m[1]] || 99);
  };
  const urutKelasBawaan = (a, b) => tingkatKelas(a.nama) - tingkatKelas(b.nama) || String(a.nama || '').localeCompare(String(b.nama || ''), 'id', { numeric: true });
  const baca = (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } };
  const tulis = (k, v) => { try { localStorage.setItem(k, v); return true; } catch (e) { return false; } };
  function toast(t) {
    const el = document.getElementById('toast'); el.textContent = t; el.classList.add('tampil');
    clearTimeout(toast.t); toast.t = setTimeout(() => el.classList.remove('tampil'), 2600);
  }
  function periodeBawaan(d = new Date()) {
    const y = d.getFullYear();
    return d.getMonth() >= 6 ? { ta: y + '/' + (y + 1), sem: 'Ganjil' } : { ta: (y - 1) + '/' + y, sem: 'Genap' };
  }
  function cetak() { try { window.print(); } catch (e) { toast('Cetak tidak tersedia di sini. Buka di browser.'); } }
  async function salinTeks(t) {
    try { await navigator.clipboard.writeText(t); toast('Tersalin. Tempel di Excel / WhatsApp.'); }
    catch (e) { toast('Gagal menyalin di perangkat ini.'); }
  }
  function unduh(nama, isi, tipe) {
    try {
      const url = URL.createObjectURL(new Blob([isi], { type: tipe }));
      const a = h('a', { href: url, download: nama }); document.body.append(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 4000);
    } catch (e) { toast('Unduhan tidak tersedia di sini. Pakai tombol Salin.'); }
  }
  // Tabel → CSV (pemisah ; agar langsung rapi di Excel berbahasa Indonesia) / TSV (untuk salin)
  const keCSV = rows => '﻿' + rows.map(r => r.map(c => { const s = String(c == null ? '' : c); return /[;"\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; }).join(';')).join('\r\n');
  const keTSV = rows => rows.map(r => r.map(c => String(c == null ? '' : c).replace(/[\t\n]/g, ' ')).join('\t')).join('\n');
  const amanFile = s => String(s).replace(/[^\w\- ]+/g, '').replace(/\s+/g, '-');

  /* ================= Status & data ================= */
  const S = {
    mode: 'demo', sb: null, uid: 'demo-guru', nama: 'Guru Contoh', email: '', peran: 'Guru',
    admin: false, kurikulum: false, bisaPanel: false, galat: null, online: navigator.onLine, sinkronJalan: false, terakhir: null, guru: {}, pasang: null,
    pref: { periode: periodeBawaan() }
  };
  const TABEL = ['kelas', 'siswa', 'ajar', 'pertemuan', 'nilai', 'tugas', 'soal', 'dokumen'];
  const MILIK = ['ajar', 'pertemuan', 'nilai', 'tugas', 'soal', 'dokumen'];
  const DGN_KELAS = ['ajar', 'pertemuan', 'nilai'];
  const PANTAU = ['ajar', 'pertemuan']; // admin & Bidang Kurikulum ikut mengambil milik semua guru (hanya dilihat)
  const bolehPantau = () => S.mode === 'online' && (S.admin || S.kurikulum);
  const KOLOM = {
    kelas: ['id', 'nama', 'jenjang', 'tahun_ajaran', 'wali', 'dibuat_oleh', 'dihapus'],
    siswa: ['id', 'kelas_id', 'nama', 'nis', 'jk', 'dihapus'],
    ajar: ['id', 'guru_id', 'kelas_id', 'mapel', 'kode', 'tahun_ajaran', 'semester', 'target', 'kkm', 'jadwal', 'komponen', 'rencana', 'jp', 'blok', 'dihapus'],
    pertemuan: ['id', 'guru_id', 'ajar_id', 'kelas_id', 'ke', 'tanggal', 'materi', 'kegiatan', 'catatan', 'hadir', 'tautan', 'dihapus'],
    nilai: ['id', 'guru_id', 'ajar_id', 'kelas_id', 'data', 'terbit', 'dihapus'],
    tugas: ['id', 'guru_id', 'ajar_id', 'kelas_id', 'judul', 'jenis', 'tanggal', 'tenggat', 'isi', 'tautan', 'dihapus'],
    soal: ['id', 'guru_id', 'mapel', 'tingkat', 'bab', 'jenis', 'pertanyaan', 'opsi', 'kunci', 'pembahasan', 'dihapus'],
    dokumen: ['id', 'guru_id', 'ajar_id', 'judul', 'jenis', 'tautan', 'dihapus']
  };
  let DB = kosongDB();
  let KUNCI = 'dmguru:demo';
  function kosongDB() { const d = { data: {}, antre: {}, sinkron: {}, waliSig: '', atur: {} }; TABEL.forEach(t => { d.data[t] = {}; }); return d; }
  function muatLokal() {
    DB = kosongDB();
    try {
      const o = JSON.parse(baca(KUNCI) || 'null');
      if (o && o.data) { TABEL.forEach(t => { DB.data[t] = o.data[t] || {}; }); DB.antre = o.antre || {}; DB.sinkron = o.sinkron || {}; DB.waliSig = o.waliSig || ''; DB.atur = o.atur || {}; S.terakhir = o.terakhir || null; }
    } catch (e) { /* data rusak: mulai kosong */ }
    try { const p = JSON.parse(baca(KUNCI + ':pref') || 'null'); if (p) Object.assign(S.pref, p); } catch (e) { /* abaikan */ }
  }
  let tSimpan;
  function simpanLokal() {
    clearTimeout(tSimpan);
    tSimpan = setTimeout(() => {
      if (!tulis(KUNCI, JSON.stringify({ data: DB.data, antre: DB.antre, sinkron: DB.sinkron, waliSig: DB.waliSig, atur: DB.atur, terakhir: S.terakhir })))
        toast('Memori perangkat penuh. Data belum tersimpan di perangkat.');
    }, 120);
  }
  const simpanPref = () => tulis(KUNCI + ':pref', JSON.stringify(S.pref));
  const daftar = (t, f) => Object.values(DB.data[t]).filter(r => !r.dihapus && (!f || f(r)));
  const ambil = (t, id) => { const r = DB.data[t][id]; return r && !r.dihapus ? r : null; };
  function simpan(t, row) {
    row = Object.assign({}, row);
    if (!row.id) row.id = uuid();
    if (MILIK.includes(t) && !row.guru_id) row.guru_id = S.uid;
    if (t === 'kelas' && !row.dibuat_oleh) row.dibuat_oleh = S.uid;
    row.dihapus = !!row.dihapus;
    row.diubah = new Date().toISOString();
    DB.data[t][row.id] = row;
    if (S.mode === 'online') DB.antre[t + ':' + row.id] = { t, id: row.id };
    simpanLokal(); jadwalkanSinkron(); statusSinkron();
    return row;
  }
  function hapus(t, id) { const r = DB.data[t][id]; if (r) simpan(t, Object.assign({}, r, { dihapus: true })); }

  /* ================= Sinkron ================= */
  let tSinkron;
  function jadwalkanSinkron(ms = 1200) { if (S.mode !== 'online') return; clearTimeout(tSinkron); tSinkron = setTimeout(sinkron, ms); }
  const jmlAntre = () => Object.keys(DB.antre).length;
  function jenisGalat(e) {
    const m = ((e && (e.message || e.details || e.hint)) || String(e)) + ' ' + (e && e.code || '');
    if (/PGRST205|42P01|does not exist|schema cache/i.test(m)) return 'belum-siap';
    if (/42501|row-level security|permission denied/i.test(m)) return 'akses';
    if (/23514|23P01|RPS belum lengkap|Jadwal bentrok/i.test(m)) return 'ditolak';
    if (/failed to fetch|network|load failed|timeout/i.test(m)) return 'jaringan';
    if (/JWT|token|401|refresh/i.test(m)) return 'sesi';
    return 'lain';
  }
  // Janji yang gagal bila terlalu lama (mis. kuota habis: sinyal ada tetapi internet tidak jalan).
  function batasWaktu(janji, ms) { return Promise.race([janji, new Promise((_, tolak) => setTimeout(() => tolak(new Error('timeout: jaringan lambat')), ms))]); }
  // fetch untuk Supabase dengan batas waktu agar sinkron tidak "menggantung" saat internet putus-putus.
  function fetchBatas(url, opsi) {
    const ctl = new AbortController(); const t = setTimeout(() => ctl.abort(), 25000);
    const o = Object.assign({}, opsi || {});
    if (o.signal) { if (o.signal.aborted) ctl.abort(); else o.signal.addEventListener('abort', () => ctl.abort()); }
    o.signal = ctl.signal;
    return fetch(url, o).catch(e => { throw (e && e.name === 'AbortError' ? new TypeError('Failed to fetch (timeout)') : e); }).finally(() => clearTimeout(t));
  }
  const tanpaInternet = () => !navigator.onLine || S.galat === 'jaringan';
  async function sinkron() {
    if (S.mode !== 'online' || !S.sb) return;
    if (S.sinkronJalan) { sinkron.lagi = true; return; }
    if (!navigator.onLine) { S.online = false; statusSinkron(); return; }
    S.sinkronJalan = true; statusSinkron();
    let berubah = false; const galatLama = S.galat;
    try {
      // Pastikan sesi login masih berlaku sebelum mengirim. Tanpa sesi, server menolak data (dianggap tamu)
      // dan perubahan bisa terbuang — jadi lebih baik ditahan di perangkat sampai sesi pulih.
      const ses = await batasWaktu(S.sb.auth.getSession(), 10000);
      if (!ses.data || !ses.data.session) {
        const eSes = ses.error;
        if (eSes && (eSes.name === 'AuthRetryableFetchError' || jenisGalat(eSes) === 'jaringan' || eSes.status === 0)) throw new Error('network: ' + (eSes.message || 'offline'));
        throw new Error(eSes ? 'JWT ' + (eSes.message || '') : 'JWT sesi tidak ada');
      }
      // 1. Kirim perubahan dari perangkat (urutan tabel menjaga relasi)
      for (const t of TABEL) {
        const kunci = Object.keys(DB.antre).filter(k => DB.antre[k].t === t);
        if (!kunci.length) continue;
        const potret = kunci.map(k => [k, DB.data[t][DB.antre[k].id]]);
        const baris = potret.filter(x => x[1]).map(([, r]) => { const o = {}; KOLOM[t].forEach(c => { if (r[c] !== undefined) o[c] = r[c] === '' && /_id$|^wali$|^tenggat$/.test(c) ? null : r[c]; }); if (t === 'pertemuan' && (S.tanpaTautan || !(o.tautan && o.tautan.length))) delete o.tautan; return o; });
        const buang = (id, pesan) => { delete DB.antre[t + ':' + id]; delete DB.data[t][id]; delete DB.sinkron[t]; berubah = true; if (pesan) toast(pesan); };
        if (t === 'ajar' && !bolehKelas()) {
          // Guru hanya mengirim RPS; pembagian, jadwal & bobot nilai diatur Bidang Kurikulum.
          for (const r of baris) {
            const { error } = await S.sb.from('ag_ajar').update({ rencana: r.rencana }).eq('id', r.id);
            if (error && jenisGalat(error) === 'akses') { buang(r.id); continue; }
            if (error) throw error;
          }
        } else {
          for (let i = 0; i < baris.length; i += 200) {
            const potong = baris.slice(i, i + 200);
            let { error } = await S.sb.from('ag_' + t).upsert(potong);
            if (error && t === 'pertemuan' && /tautan/i.test(error.message || '')) {
              // Kolom "tautan" (link materi) belum dipasang di database: kirim tanpa link.
              S.tanpaTautan = true; potong.forEach(r => { delete r.tautan; });
              ({ error } = await S.sb.from('ag_' + t).upsert(potong));
            }
            if (!error) continue;
            const jenis = jenisGalat(error);
            if (jenis !== 'akses' && jenis !== 'ditolak') throw error;
            // Ada baris yang ditolak server (izin / RPS belum lengkap): kirim satu per satu, buang yang ditolak.
            for (const r of potong) {
              const { error: e1 } = await S.sb.from('ag_' + t).upsert(r);
              if (!e1) continue;
              const j1 = jenisGalat(e1);
              if (j1 === 'akses') buang(r.id, t === 'kelas' || t === 'siswa' ? 'Perubahan kelas/santri hanya bisa oleh admin, Bidang Kurikulum, atau wali kelas.' : 'Sebagian perubahan tidak diizinkan dan dibatalkan.');
              else if (j1 === 'ditolak') buang(r.id, (e1.message || '').replace(/^.*?(RPS|Jadwal)/, '$1') || 'Perubahan ditolak server.');
              else throw e1;
            }
          }
        }
        potret.forEach(([k, r]) => { const now = DB.antre[k] && DB.data[t][DB.antre[k].id]; if (!r || (now && now.diubah === r.diubah)) delete DB.antre[k]; });
      }
      // 2. Ambil perubahan dari server
      // Kelas yang datanya ikut diambil: kelas yang diwalikan + kelas santri bimbingan Guru Wali (untuk rekap kehadirannya)
      const wali = [...new Set(daftar('kelas', k => k.wali === S.uid).map(k => k.id).concat(daftar('siswa', x => x.guru_wali === S.uid).map(x => x.kelas_id)))].sort();
      const sig = wali.join(',') + (bolehPantau() ? '|pantau' : '');
      if (sig !== DB.waliSig) { DGN_KELAS.forEach(t => { delete DB.sinkron[t]; }); DB.waliSig = sig; }
      for (const t of TABEL) {
        let dari = 0;
        for (;;) {
          let q = S.sb.from('ag_' + t).select('*').order('diubah', { ascending: true }).range(dari, dari + 999);
          if (DB.sinkron[t]) q = q.gte('diubah', DB.sinkron[t]);
          if (MILIK.includes(t) && !(bolehPantau() && PANTAU.includes(t))) q = DGN_KELAS.includes(t) && wali.length ? q.or('guru_id.eq.' + S.uid + ',kelas_id.in.(' + wali.join(',') + ')') : q.eq('guru_id', S.uid);
          const { data, error } = await q;
          if (error) throw error;
          for (const r of data) {
            if (DB.antre[t + ':' + r.id]) continue;
            const lama = DB.data[t][r.id];
            if (!lama || lama.diubah !== r.diubah) { DB.data[t][r.id] = r; berubah = true; }
          }
          if (data.length) DB.sinkron[t] = data[data.length - 1].diubah;
          if (data.length < 1000) break;
          dari += 1000;
        }
      }
      // 3. Bobot kehadiran per program (diatur admin / Bidang Kurikulum). Abaikan bila tabel belum ada.
      const { data: atur, error: eAtur } = await S.sb.from('ag_pengaturan').select('program, data');
      if (!eAtur && atur) {
        const baru = {}; atur.forEach(r => { const x = r.data || {}, o = {}; if (x.bobot_hadir) o.bobot_hadir = x.bobot_hadir; const hm = {}; if (!x.bobot_seragam) Object.entries(x.bobot || {}).forEach(([k, v]) => { if (v && v.hadir) hm[k] = v.hadir; }); if (Object.keys(hm).length) o.hadir_mapel = hm; if (Array.isArray(x.urut_kelas)) o.urut_kelas = x.urut_kelas; if (Array.isArray(x.jam)) o.jam = x.jam.filter(q => q && q.mulai && q.selesai).map(q => ({ mulai: q.mulai, selesai: q.selesai })); if (Number(x.lama_jp) > 0) o.lama_jp = Number(x.lama_jp); if (x.mulai_hari && typeof x.mulai_hari === 'object') o.mulai_hari = x.mulai_hari; if (x.jam_jenjang && typeof x.jam_jenjang === 'object') { const jj = {}; ['SMP', 'SMA'].forEach(j => { const t = x.jam_jenjang[j]; if (t && Array.isArray(t.jam) && t.jam.length) jj[j] = { jam: t.jam.filter(q => q && q.mulai && q.selesai).map(q => ({ mulai: q.mulai, selesai: q.selesai })), lama_jp: Number(t.lama_jp) > 0 ? Number(t.lama_jp) : undefined, mulai_hari: t.mulai_hari && typeof t.mulai_hari === 'object' ? t.mulai_hari : undefined }; }); if (Object.keys(jj).length) o.jam_jenjang = jj; } if (Array.isArray(x.predikat) && x.predikat.length) o.predikat = x.predikat; if (x.format_nilai && typeof x.format_nilai === 'object') o.format_nilai = x.format_nilai; if (Object.keys(o).length) baru[r.program || ''] = o; });
        if (JSON.stringify(baru) !== JSON.stringify(DB.atur || {})) { DB.atur = baru; berubah = true; }
      }
      S.galat = null; S.terakhir = new Date().toISOString();
    } catch (e) {
      S.galat = jenisGalat(e);
      if (S.galat === 'lain') console.warn('Sinkron gagal', e);
    } finally {
      S.sinkronJalan = false; simpanLokal(); statusSinkron();
      // Data baru, atau status online/offline berubah (banner di beranda ikut diperbarui).
      if ((berubah || (galatLama === 'jaringan') !== (S.galat === 'jaringan')) && !aktifMengetik()) rute(true);
      if (sinkron.lagi) { sinkron.lagi = false; jadwalkanSinkron(300); }
      else if (S.galat === 'jaringan' && jmlAntre()) jadwalkanSinkron(20000); // coba lagi tiap 20 detik selama ada data menunggu
    }
  }
  const aktifMengetik = () => { const a = document.activeElement; return a && /INPUT|TEXTAREA|SELECT/.test(a.tagName) || !!document.querySelector('.lapis'); };
  async function muatGuru() {
    if (S.mode !== 'online') return;
    try { const { data } = await S.sb.rpc('ag_daftar_guru'); if (data) { S.guru = {}; data.forEach(g => { S.guru[g.id] = g.nama; }); tulis(KUNCI + ':guru', JSON.stringify(S.guru)); } } catch (e) { /* abaikan */ }
  }
  const namaGuru = id => id === S.uid ? S.nama : (S.guru[id] || 'Guru lain');

  /* ================= Kerangka ================= */
  let elPil, elMain, elLaci;
  function statusSinkron() {
    if (!elPil) return;
    const n = jmlAntre();
    let t, k = '';
    if (S.mode === 'demo') t = 'Mode coba';
    else if (S.sinkronJalan) t = 'Menyimpan…';
    else if (tanpaInternet()) { t = n ? 'Offline · ' + n + ' belum terkirim' : 'Offline · tersimpan di HP'; k = 'tunggu'; }
    else if (S.galat && S.galat !== 'jaringan') { t = 'Belum tersinkron'; k = 'galat'; }
    else if (n) { t = n + ' belum terkirim'; k = 'tunggu'; }
    else t = 'Tersimpan';
    // Di HP teks panjang disembunyikan; tetap tampilkan tanda singkat (Offline / jumlah belum terkirim).
    const pendek = S.mode === 'demo' || S.sinkronJalan ? '' : tanpaInternet() ? 'Offline' + (n ? ' · ' + n : '') : k === 'galat' ? '!' : n ? String(n) : '';
    elPil.className = 'pil sinkron ' + k; elPil.replaceChildren(ik(S.sinkronJalan ? 'sinkron' : 'cek'), h('span', { class: 'sembunyi-hp' }, t), ...(pendek ? [h('span', { class: 'hanya-hp' }, pendek)] : []));
    elPil.title = t; elPil.setAttribute('aria-label', 'Status data: ' + t);
  }
  const MENU = [
    ['PEMBELAJARAN', [['jadwal', 'kalender', 'Jadwal Mengajar'], ['hadir', 'hadir', 'Daftar Hadir & Jurnal'], ['rencana', 'buku', 'RPS / Rencana Pembelajaran'], ['dokumen', 'dokumen', 'Dokumen Elektronik']]],
    ['PENILAIAN', [['nilai', 'nilai', 'Input Nilai'], ['tugas', 'tugas', 'Tugas & Ujian'], ['ujian', 'web', 'Ujian Online'], ['soal', 'soal', 'Bank Soal']]],
    ['DATA', [['ajar', 'lapis', 'Kelas Ajar Saya'], ['kelas', 'santri', 'Kelas & Santri'], ['wali', 'grafik', 'Rekap Wali Kelas'], ['bimbingan', 'orang', 'Bimbingan Guru Wali']]],
    ['AKUN', [['akun', 'akun', 'Akun']]]
  ];
  function kerangka() {
    const per = S.pref.periode;
    elPil = h('button', { class: 'pil sinkron', type: 'button', onclick: () => { location.hash = '#akun'; } });
    const pilPeriode = h('button', { class: 'pil', type: 'button', onclick: pilihPeriode, title: 'Ganti tahun ajaran / semester' }, ik('kalender'), h('span', null, h('span', { class: 'panjang' }, per.ta + ' '), per.sem));
    const kepala = h('header', { class: 'kepala' },
      h('button', { class: 'tbl-ikon', type: 'button', 'aria-label': 'Buka menu', onclick: () => document.body.classList.add('laci-buka') }, ik('menu')),
      h('a', { class: 'merek', href: '#beranda' }, h('img', { src: '../assets/logo.png', alt: '', onerror: 'this.style.display="none"' }),
        h('div', null, h('b', null, 'Portal Guru'), h('small', null, 'SMP & SMA IT Darul Marhamah ABS'))),
      elPil, pilPeriode,
      h('button', { class: 'avatar', type: 'button', 'aria-label': 'Akun', onclick: () => { location.hash = '#akun'; } }, inisial(S.nama)));
    const nav = h('nav');
    nav.append(h('a', { href: '#beranda', 'data-r': 'beranda' }, ik('home'), 'Beranda'));
    MENU.forEach(([judul, isi]) => { nav.append(h('h4', null, judul)); isi.forEach(([r, i, t]) => nav.append(h('a', { href: '#' + r, 'data-r': r }, ik(i), t))); });
    nav.append(h('h4', null, 'LAINNYA'));
    if (bolehPantau()) { nav.insertBefore(h('a', { href: '#pantau', 'data-r': 'pantau' }, ik('grafik'), 'Pantau Kehadiran Guru'), nav.querySelector('a[data-r=ajar]')); }
    if (S.mode === 'online' && S.bisaPanel) nav.append(h('a', { href: '../admin/' }, ik('panel'), 'Panel Admin Website'));
    nav.append(h('a', { href: '../', target: '_blank', rel: 'noopener' }, ik('web'), 'Website Sekolah'));
    if (S.mode === 'online') nav.append(h('a', { href: '#', onclick: (e) => { e.preventDefault(); keluar(); } }, ik('keluar'), 'Keluar'));
    const tutup = () => document.body.classList.remove('laci-buka');
    elLaci = h('aside', { class: 'laci', 'aria-label': 'Menu' },
      h('div', { class: 'laci-atas' }, h('span', null, 'Menu'), h('button', { class: 'tbl-ikon', type: 'button', 'aria-label': 'Tutup menu', onclick: tutup }, ik('x'))), nav);
    nav.addEventListener('click', (e) => { if (e.target.closest('a')) tutup(); });
    elMain = h('main', { id: 'isi' });
    app.replaceChildren(kepala, h('div', { class: 'laci-lapis', onclick: tutup }), elLaci, elMain);
    statusSinkron();
  }
  function pilihPeriode() {
    const p = S.pref.periode;
    const semuaTA = new Set(daftar('ajar').map(a => a.tahun_ajaran));
    const y = new Date().getFullYear();
    [y - 1, y, y + 1].forEach(t => semuaTA.add(t + '/' + (t + 1)));
    const ta = h('select', { value: p.ta }, [...semuaTA].sort().map(t => h('option', { value: t }, t)));
    const sem = h('select', { value: p.sem }, ['Ganjil', 'Genap'].map(s => h('option', { value: s }, s)));
    ta.value = p.ta; sem.value = p.sem;
    const tutup = lembar('Tahun ajaran & semester', [medan('Tahun ajaran', ta), medan('Semester', sem),
      h('p', { class: 'contoh' }, 'Kelas ajar, daftar hadir, dan nilai yang tampil mengikuti pilihan ini.')],
    [h('button', { class: 'btn', onclick: () => { S.pref.periode = { ta: ta.value, sem: sem.value }; simpanPref(); tutup(); kerangka(); rute(); } }, 'Terapkan')]);
  }

  /* ================= Komponen UI ================= */
  function lembar(judul, isi, aksi) {
    const kembali = document.activeElement;
    const lapis = h('div', { class: 'lapis', onclick: (e) => { if (e.target === lapis) tutup(); } },
      h('div', { class: 'sheet', role: 'dialog', 'aria-modal': 'true', 'aria-label': judul },
        h('div', { class: 'sheet-kepala' }, h('b', null, judul), h('button', { class: 'tbl-ikon', type: 'button', 'aria-label': 'Tutup', onclick: () => tutup() }, ik('x'))),
        h('div', { class: 'sheet-isi' }, isi),
        aksi ? h('div', { class: 'sheet-aksi' }, aksi) : null));
    const esc = (e) => { if (e.key === 'Escape') tutup(); };
    function tutup() { lapis.remove(); document.removeEventListener('keydown', esc); if (kembali && kembali.focus) kembali.focus({ preventScroll: true }); }
    document.addEventListener('keydown', esc);
    document.body.append(lapis);
    requestAnimationFrame(() => lapis.classList.add('buka'));
    if (!matchMedia('(pointer:coarse)').matches) setTimeout(() => { const f = lapis.querySelector('.sheet-isi input:not([type=checkbox]),.sheet-isi textarea,.sheet-isi select'); if (f) f.focus(); }, 60);
    return tutup;
  }
  function tanya(pesan, ya = 'Ya, hapus', bahaya = true) {
    return new Promise(res => {
      let jawab = false;
      const tutup = lembar('Konfirmasi', h('p', { style: 'margin:0' }, pesan), [
        h('button', { class: 'btn garis', onclick: () => tutup() }, 'Batal'),
        h('button', { class: 'btn' + (bahaya ? ' bahaya' : ''), onclick: () => { jawab = true; tutup(); } }, ya)]);
      const obs = new MutationObserver(() => { if (!document.querySelector('.lapis')) { obs.disconnect(); res(jawab); } });
      obs.observe(document.body, { childList: true });
    });
  }
  const medan = (label, input, bantu) => h('div', { class: 'medan' }, h('label', { class: 'f' }, label), input, bantu ? h('div', { class: 'bantu' }, bantu) : null);
  function kepalaHalaman(judul, sub, kembali, ...kanan) {
    return h('div', { class: 'halaman-kepala' },
      kembali ? h('a', { class: 'tbl-ikon no-print', href: kembali, 'aria-label': 'Kembali' }, ik('kembali')) : null,
      h('h1', null, judul, sub ? h('span', { class: 'sub' }, sub) : null), ...kanan);
  }
  const kosong = (judul, teks, tombol) => h('div', { class: 'kartu kosong' }, h('b', null, judul), teks, tombol ? h('div', null, tombol) : null);
  function bilah(n, total, satuan = '') {
    const p = total ? Math.round(n / total * 100) : 0;
    return h('div', { class: 'bilah' }, h('div', { class: 'jalur', role: 'progressbar', 'aria-valuenow': p, 'aria-valuemin': 0, 'aria-valuemax': 100 },
      h('div', { class: 'isi' + (p < 50 ? ' rendah' : ''), style: 'width:' + Math.min(100, p) + '%' })), h('div', { class: 'teks' + (p < 50 ? ' rendah' : '') }, n + '/' + total + satuan + ' · ' + p + '%'));
  }
  function kop(judul) {
    return h('div', { class: 'kop' }, h('img', { src: '../assets/logo.png', alt: '' }),
      h('div', null, h('b', null, "SMP & SMA Islam Terpadu Darul Marhamah Al-Qur'an Boarding School"), h('small', null, judul)));
  }
  const ttd = (kota = 'Makassar') => h('div', { class: 'ttd' }, h('div', null, kota + ', ' + fmtTglP(tglLokal()), h('br'), 'Guru Mata Pelajaran', h('div', { class: 'ruang' }), h('b', null, S.nama)));

  /* ================= Data turunan ================= */
  const per = () => S.pref.periode;
  const ajarSaya = () => daftar('ajar', a => a.guru_id === S.uid && a.tahun_ajaran === per().ta && a.semester === per().sem)
    .sort((a, b) => String(a.mapel || '').localeCompare(String(b.mapel || ''), 'id') || urutKelasId(a.kelas_id, b.kelas_id));
  const namaKelas = id => { const k = DB.data.kelas[id]; return k ? k.nama : '(kelas terhapus)'; };
  // Pembanding kelas: dalam satu program memakai urutan tersimpan; kelas di luar urutan disisipkan menurut tingkat.
  const posKelas = k => { const u = k && ((DB.atur || {})[k.program || ''] || {}).urut_kelas; const i = Array.isArray(u) ? u.indexOf(k.id) : -1; return i; };
  const urutKelas = (a, b) => {
    const pa = posKelas(a), pb = posKelas(b);
    if ((a.program || '') === (b.program || '') && pa >= 0 && pb >= 0) return pa - pb;
    return urutKelasBawaan(a, b) || String(a.program || '').localeCompare(String(b.program || ''));
  };
  const urutKelasId = (x, y) => { const a = DB.data.kelas[x], b = DB.data.kelas[y]; return a && b ? urutKelas(a, b) : namaKelas(x).localeCompare(namaKelas(y), 'id', { numeric: true }); };
  const siswaKelas = id => daftar('siswa', s => s.kelas_id === id).sort(urutNama);
  const pertemuanAjar = id => daftar('pertemuan', p => p.ajar_id === id).sort((a, b) => a.ke - b.ke || String(a.tanggal).localeCompare(b.tanggal));
  // Satu kelas ajar seharusnya satu baris nilai. Bila terlanjur ada dua (diisi dari dua perangkat
  // sebelum sempat sinkron), gabungkan isinya supaya tidak ada nilai yang "hilang".
  function nilaiAjar(id) {
    const rs = daftar('nilai', n => n.ajar_id === id).sort((x, y) => String(x.diubah || '').localeCompare(String(y.diubah || '')));
    if (rs.length < 2) return rs[0] || null;
    const g = Object.assign({}, rs[rs.length - 1], { data: {} });
    rs.forEach(r => Object.entries(r.data || {}).forEach(([sid, v]) => { g.data[sid] = Object.assign({}, g.data[sid], v); }));
    g.terbit = rs.some(r => r.terbit); g._ganda = rs.slice(0, -1).filter(r => r.guru_id === S.uid).map(r => r.id);
    return g;
  }
  const labelAjar = a => a.mapel + ' · ' + namaKelas(a.kelas_id);
  const jamTeks = j => HARI_KE[j.hari].toUpperCase() + ' ' + (j.mulai || '') + (j.selesai ? '-' + j.selesai : '') + (j.ruang ? ' · ' + j.ruang : '');
  // Jumlah kolom isian satu komponen (mis. Tugas/PH = 6 kolom yang dirata-rata). Diatur Bidang Kurikulum (komponen.kolom).
  const kolomK = k => { const n = Math.round(Number(k && k.kolom)); return Math.max(1, Math.min(20, n >= 1 ? n : /tugas|harian/i.test((k && k.nama) || '') ? 6 : 1)); };
  // Format penilaian per kelas (ag_pengaturan.data.format_nilai {kelas_id: 'k13'}); bawaan Kurikulum Merdeka.
  const formatKelas = kid => { const k = DB.data.kelas[kid]; const f = ((DB.atur || {})[(k && k.program) || ''] || {}).format_nilai; return f && f[kid] === 'k13' ? 'k13' : 'merdeka'; };
  function hitungRanah(ks, d) {
    let t = 0, lengkap = ks.length > 0, ada = false;
    ks.forEach(k => { const v = d[k.id]; if (v == null || v === '') lengkap = false; else { ada = true; t += Number(v) * Number(k.bobot || 0) / 100; } });
    return { total: t, lengkap, ada };
  }
  // Merdeka: satu nilai akhir dari komponen berbobot. K13: total = NR pengetahuan (lihat vNilaiK13).
  function nilaiTotal(a, n, sid) {
    const d = (n && n.data && n.data[sid]) || {};
    if (formatKelas(a.kelas_id) === 'k13') { const x = nilaiK13(d, jmlKd(n)); return { total: x.p.total, lengkap: x.p.lengkap && x.k.lengkap, p: x.p, k: x.k, k13: true }; }
    const p = hitungRanah(a.komponen || [], d);
    return { total: p.total, lengkap: p.lengkap, p };
  }
  // Ada nilai = ada angka (deskripsi "_desk" dan kolom rincian "k3_2" tidak dihitung sendiri).
  const adaNilai = (n, sid) => !!(n && n.data && n.data[sid] && Object.keys(n.data[sid]).some(x => x[0] !== '_'));
  // Predikat huruf per program diatur admin / Bidang Kurikulum (ag_pengaturan.data.predikat); bawaan A–E.
  const PREDIKAT_BAWAAN = [{ huruf: 'A', min: 90 }, { huruf: 'B', min: 80 }, { huruf: 'C', min: 70 }, { huruf: 'D', min: 60 }, { huruf: 'E', min: 0 }];
  const predikatAjar = a => {
    const k = a && DB.data.kelas[a.kelas_id]; const p = ((DB.atur || {})[(k && k.program) || ''] || {}).predikat;
    const v = Array.isArray(p) ? p.filter(x => x && String(x.huruf || '').trim() && Number(x.min) >= 0).map(x => ({ huruf: String(x.huruf).trim(), min: Number(x.min), ket: x.ket || '' })).sort((x, y) => y.min - x.min) : [];
    return v.length ? v : PREDIKAT_BAWAAN;
  };
  const predikatNilai = (x, ps) => ps.find(p => x >= p.min - 1e-9) || ps[ps.length - 1];
  const huruf = (x, ps) => predikatNilai(x, ps || PREDIKAT_BAWAAN).huruf;
  const teksPredikat = ps => 'Huruf: ' + ps.map((p, i) => (i === ps.length - 1 && ps.length > 1 ? p.huruf + ' < ' + String(ps[i - 1].min).replace('.', ',') : p.huruf + ' ≥ ' + String(p.min).replace('.', ',')) + (p.ket ? ' (' + p.ket + ')' : '')).join(' · ');
  const KOMPONEN_BAWAAN = () => [
    { id: 'k1', nama: 'Keaktifan & Sikap', bobot: 15, ket: 'Partisipasi, adab, dan kedisiplinan di kelas' },
    { id: 'k2', nama: 'Praktik / Proyek', bobot: 15, ket: 'Hasil praktik, proyek, atau portofolio' },
    { id: 'k3', nama: 'Tugas', bobot: 20, kolom: 6, ket: 'Rata-rata tugas / penilaian harian (6 kolom)' },
    { id: 'k4', nama: 'Penilaian Tengah Semester', bobot: 20, ket: 'PTS' },
    { id: 'k5', nama: 'Penilaian Akhir Semester', bobot: 30, ket: 'PAS / PAT' }];
  /* ===== Absen per jam pelajaran (JP) =====
   * Satu pertemuan = satu pekan; jumlah jam = JP per pekan kelas ajar (3, 4, …).
   * hadir = {"<id santri>": "HHS-" (satu huruf per jam, "-" = belum diisi), "_tgl": ["2026-12-08", …] (tanggal tiap jam)}
   * Data lama (satu huruf untuk seluruh pertemuan) tetap terbaca; "T" (terlambat, sudah dihapus) dihitung Hadir. */
  const KODE = ['H', 'S', 'I', 'A'];
  const LBL_HADIR = { H: 'Hadir', S: 'Sakit', I: 'Izin', A: 'Alpa' };
  const menitJam = t => { const m = /^(\d{1,2}):(\d{2})/.exec(String(t || '')); return m ? Number(m[1]) * 60 + Number(m[2]) : NaN; };
  const teksMenit = m => String(Math.floor(m / 60) % 24).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0');
  // Pengaturan jam pelajaran program kelas ajar (Kurikulum > Jam Pelajaran): daftar JP & lama 1 JP
  // SMP dan SMA bisa punya jam sendiri (jam_jenjang); bila belum, memakai jam bersama program.
  // Bila hari diberikan dan jam mulai hari itu diatur beda (mulai_hari, misalnya Sabtu 09:00), semua JP ikut bergeser.
  const aturAjar = (a, hari) => {
    const k = DB.data.kelas[a.kelas_id], p0 = (DB.atur || {})[(k && k.program) || ''] || {};
    const t = (p0.jam_jenjang || {})[/SMA/i.test((k && k.jenjang) || '') ? 'SMA' : 'SMP'];
    const p = t && (t.jam || []).length ? Object.assign({}, p0, { jam: t.jam, lama_jp: t.lama_jp, mulai_hari: t.mulai_hari }) : p0;
    const m = hari && p.mulai_hari && p.mulai_hari[hari], jam = (p.jam || []).slice().sort((x, y) => menitJam(x.mulai) - menitJam(y.mulai));
    const g = m && jam.length ? menitJam(m) - menitJam(jam[0].mulai) : 0;
    return g > 0 || g < 0 ? Object.assign({}, p, { jam: jam.map(q => ({ mulai: teksMenit(menitJam(q.mulai) + g), selesai: teksMenit(menitJam(q.selesai) + g) })) }) : p;
  };
  const lamaJp = a => { const p = aturAjar(a); if (Number(p.lama_jp) > 0) return Number(p.lama_jp); const q = (p.jam || [])[0]; const d = q ? menitJam(q.selesai) - menitJam(q.mulai) : NaN; return d > 0 ? d : 40; };
  function jpSlot(a, j) {
    if (Number(j.jp) > 0) return Number(j.jp);
    const d = menitJam(j.selesai) - menitJam(j.mulai);
    return d > 0 ? Math.max(1, Math.round(d / lamaJp(a))) : Math.max(1, Number(a.blok) || 2);
  }
  // Pecah satu blok jadwal (mis. 07:30-08:50, 2 JP) menjadi jam per JP: pakai JP dari pengaturan jam
  // pelajaran yang ada di dalam blok (istirahat ikut terlewati); bila tidak cocok, bagi rata per lama 1 JP.
  function pecahBlok(a, j, n) {
    const m1 = menitJam(j.mulai), m2 = menitJam(j.selesai);
    if (!(m1 >= 0)) return Array(n).fill(null);
    const at = aturAjar(a, Number(j.hari));
    const dalam = (at.jam || []).map(q => [menitJam(q.mulai), menitJam(q.selesai)])
      .filter(([x, y]) => x >= m1 && y > x && (!(m2 > m1) || y <= m2)).sort((x, y) => x[0] - y[0]);
    if (dalam.length >= n) return dalam.slice(0, n).map(([x, y]) => ({ mulai: teksMenit(x), selesai: teksMenit(y) }));
    const L = m2 > m1 && !at.lama_jp && !(at.jam || []).length ? (m2 - m1) / n : lamaJp(a);
    return Array.from({ length: n }, (_, i) => ({ mulai: teksMenit(Math.round(m1 + i * L)), selesai: teksMenit(Math.round(m1 + (i + 1) * L)) }));
  }
  // Daftar jam dalam satu pertemuan: [{hari, j (entri jadwal), mulai, selesai (waktu JP itu sendiri)}]
  function jamAjar(a) {
    const slots = (a.jadwal || []).slice().sort((x, y) => (Number(x.hari) - Number(y.hari)) || String(x.mulai).localeCompare(String(y.mulai)));
    const jp = Math.min(12, Math.max(1, Number(a.jp) || slots.reduce((n, j) => n + jpSlot(a, j), 0) || 2));
    const r = [];
    slots.forEach(j => { const n = jpSlot(a, j); const w = pecahBlok(a, j, n); for (let i = 0; i < n && r.length < jp; i++) r.push({ hari: Number(j.hari), j, mulai: w[i] ? w[i].mulai : j.mulai, selesai: w[i] ? w[i].selesai : '' }); });
    while (r.length < jp) r.push({ hari: 0, j: null });
    return r;
  }
  const jpAjar = a => jamAjar(a).length;
  function tglJam(p, n) {
    const t = p && p.hadir && Array.isArray(p.hadir._tgl) ? p.hadir._tgl : null;
    return Array.from({ length: n }, (_, i) => t ? (t[i] || '') : ((p && p.tanggal) || ''));
  }
  function kodeJam(p, sid, n) {
    const v = p && p.hadir ? p.hadir[sid] : null;
    if (typeof v !== 'string' || !v) return Array(n).fill('');
    const s = v.replace(/T/g, 'H');
    return Array.from({ length: n }, (_, i) => { const c = s.length === 1 ? s : (s[i] || ''); return KODE.includes(c) ? c : ''; });
  }
  const jamTerisi = (a, p) => tglJam(p, jpAjar(a)).filter(Boolean).length;
  const pertemuanLengkap = (a, p) => jamTerisi(a, p) >= jpAjar(a);
  const tglUnik = (a, p) => [...new Set(tglJam(p, jpAjar(a)).filter(Boolean))].sort();
  // Jumlah H/S/I/A seorang santri (atau semua santri bila sid kosong) di jam yang sudah diisi
  // Bobot tiap status (persen dari 1 jam hadir): pengaturan khusus mapel bila ada, selain itu pengaturan
  // semua mapel program kelas itu. Bawaan: hanya Hadir yang dihitung.
  function bobotHadir(a) {
    const k = DB.data.kelas[a.kelas_id]; const p = (DB.atur || {})[(k && k.program) || ''] || {};
    const b = (p.hadir_mapel || {})[String(a.mapel || '').trim().toLowerCase()] || p.bobot_hadir;
    const o = { H: 100, S: 0, I: 0, A: 0 };
    if (b) KODE.forEach(x => { const v = Number(b[x]); if (v >= 0 && v <= 100) o[x] = v; });
    return o;
  }
  // nilai = jumlah jam hadir setelah dibobot (JML); % = nilai / jam terisi
  function hitungHadir(a, pts, sids) {
    const n = jpAjar(a); const b = bobotHadir(a); const c = { H: 0, S: 0, I: 0, A: 0, jam: 0, nilai: 0 };
    pts.forEach(p => { const t = tglJam(p, n); sids.forEach(sid => kodeJam(p, sid, n).forEach((k, i) => { if (t[i] && k) { c[k]++; c.jam++; c.nilai += b[k] / 100; } })); });
    return c;
  }
  const fmtJml = x => (Math.round(x * 100) / 100).toLocaleString('id-ID', { maximumFractionDigits: 2 });
  function keBerikut(a) {
    const pts = pertemuanAjar(a.id); const bl = pts.find(p => !pertemuanLengkap(a, p));
    return bl ? bl.ke : (pts.length ? Math.max(...pts.map(p => p.ke)) + 1 : 1);
  }
  const kelasPilihan = () => daftar('kelas').sort(urutKelas);
  // Kelas hanya diubah admin; daftar santri oleh admin atau wali kelasnya (dijaga juga oleh RLS).
  const bolehKelas = () => S.admin;
  // Program tempat guru mengajar (dari pembagian mengajar): "Program Takhassus", "Program Tahfizh", atau keduanya.
  const NAMA_PROGRAM = { takhassus: 'Takhassus', tahfizh: 'Tahfizh' };
  const namaProgram = p => NAMA_PROGRAM[p] || (p ? p.charAt(0).toUpperCase() + p.slice(1) : '');
  const programGuru = () => {
    const ps = [...new Set(daftar('ajar', a => a.guru_id === S.uid).map(a => { const k = DB.data.kelas[a.kelas_id]; return k && !k.dihapus ? k.program || '' : ''; }).filter(Boolean))]
      .sort((a, b) => (a === 'takhassus' ? 0 : 1) - (b === 'takhassus' ? 0 : 1) || a.localeCompare(b));
    return ps.length ? 'Guru Program ' + ps.map(namaProgram).join(' & ') : '';
  };
  // Kelas yang tampil di "Kelas & Santri": admin & Bidang Kurikulum melihat semua kelas; guru hanya kelas
  // yang ia ajar (pembagian mengajar, program apa pun), kelas yang ia walikan, dan kelas santri bimbingannya.
  const kelasTampil = () => {
    if (S.admin || S.kurikulum) return kelasPilihan();
    const id = new Set(daftar('ajar', a => a.guru_id === S.uid).map(a => a.kelas_id).concat(daftar('siswa', x => x.guru_wali === S.uid).map(x => x.kelas_id)));
    return kelasPilihan().filter(k => k.wali === S.uid || id.has(k.id));
  };
  const bolehSantri = (kelasId) => { const k = DB.data.kelas[kelasId]; return bolehKelas() || S.kurikulum || !!(k && k.wali === S.uid); };
  // RPS lengkap = materi semua pertemuan (1..target) terisi. Daftar hadir baru bisa diisi setelah itu (dijaga juga di database).
  const rpsTerisi = a => ((a.rencana && a.rencana.materi) || []).slice(0, a.target || 16).filter(x => x && String(x).trim()).length;
  const rpsLengkap = a => rpsTerisi(a) >= (a.target || 16);
  const DIATUR = 'Diatur Bidang Kurikulum';
  const tombolHadir = (a, ke, kelasBtn = 'btn ungu', label = 'Isi Kehadiran') => rpsLengkap(a)
    ? h('a', { class: kelasBtn, href: '#pertemuan-' + a.id + '-' + ke }, ik('hadir'), label)
    : h('a', { class: kelasBtn.replace('ungu', 'garis') + ' rps-dulu', href: '#rencana-' + a.id, title: 'Daftar hadir terbuka setelah RPS lengkap' }, ik('buku'), 'Isi RPS dulu');

  /* ================= Halaman: Beranda ================= */
  function vBeranda() {
    const sekarang = new Date(), jamNow = sekarang.getHours();
    const ajar = ajarSaya();
    const kelasUnik = new Set(ajar.map(a => a.kelas_id));
    const santri = [...kelasUnik].reduce((n, k) => n + siswaKelas(k).length, 0);
    const hk = hariKe(sekarang), hariIni = tglLokal();
    const slotHariIni = [];
    ajar.forEach(a => (a.jadwal || []).filter(j => Number(j.hari) === hk).forEach(j => slotHariIni.push({ a, j })));
    slotHariIni.sort((x, y) => String(x.j.mulai).localeCompare(String(y.j.mulai)));
    const sudahHariIni = a => pertemuanAjar(a.id).some(p => tglJam(p, jpAjar(a)).includes(hariIni));
    const jmlSudah = slotHariIni.filter(x => sudahHariIni(x.a)).length;
    let selesai = 0, target = 0, nTerisi = 0, nSantriNilai = 0;
    ajar.forEach(a => {
      const cp = capaian(a); selesai += cp.n; target += cp.t;
      const n = nilaiAjar(a.id); const ss = siswaKelas(a.kelas_id);
      nSantriNilai += ss.length; nTerisi += ss.filter(s => nilaiTotal(a, n, s.id).lengkap).length;
    });
    const sapaArab = jamNow < 11 ? 'صباح الخير' : 'مساء الخير';
    const hij = hijriah(sekarang);
    const isi = [];
    if (S.mode === 'demo') isi.push(h('div', { class: 'pesan peringatan' }, h('b', null, 'Mode coba. '), 'Data di bawah adalah contoh dan hanya tersimpan di perangkat ini. Untuk memakai akun sekolah, buka ', h('b', null, 'darulmarhamahabs.my.id/guru/'), '.'));
    isi.push(...bannerGalat());
    isi.push(h('section', { class: 'sapa' }, h('div', { class: 'bulat', 'aria-hidden': 'true' }, inisial(S.nama)),
      h('div', null, h('div', { class: 'arab', lang: 'ar', dir: 'rtl' }, sapaArab), h('h2', null, S.nama || 'Bapak/Ibu Guru'),
        programGuru() ? h('span', { class: 'prog' }, ik('topi'), programGuru()) : null,
        h('p', null, fmtTgl(hariIni) + (hij ? ' · ' + hij : '')))));
    const kotak = (warna, ikon, n, label, href) => h('a', { class: 'kartu', href, style: 'text-decoration:none;color:inherit' }, h('div', { class: 'kotak-ik ' + warna }, ik(ikon)), h('div', null, h('b', null, n), h('small', null, label)));
    isi.push(h('div', { class: 'angka' },
      kotak('t-ungu', 'papan', ajar.length, 'KELAS DIAJAR', '#ajar'),
      kotak('t-tosca', 'santri', santri, 'SANTRI', '#kelas'),
      kotak('t-sian', 'jam', jmlSudah + '/' + slotHariIni.length, 'JADWAL HARI INI', '#jadwal'),
      kotak('t-sian', 'orang', bimbinganSaya().length, 'BIMBINGAN GURU WALI', '#bimbingan'),
      kotak('t-abu', 'nilai', (nSantriNilai ? Math.round(nTerisi / nSantriNilai * 100) : 0) + '%', 'NILAI TERISI', '#nilai')));
    isi.push(h('div', { class: 'kartu' }, h('div', { class: 'label-kecil' }, ik('kalender'), 'KETERCAPAIAN ABSENSI SEMESTER'), bilah(selesai, target, ' jam')));
    // Jadwal hari ini
    isi.push(h('h3', { class: 'judul' }, 'Jadwal Hari Ini'));
    if (!ajar.length) isi.push(tidakAdaAjar());
    const belumRps = ajar.filter(a => !rpsLengkap(a));
    if (belumRps.length) isi.splice(isi.length - 1, 0, h('div', { class: 'pesan peringatan' }, h('b', null, 'RPS belum lengkap: '), belumRps.map(a => a.mapel + ' ' + namaKelas(a.kelas_id)).join(', ') + '. Daftar hadir kelas itu terbuka setelah materi semua pertemuan diisi. ', h('a', { href: belumRps.length === 1 ? '#rencana-' + belumRps[0].id : '#rencana' }, 'Isi RPS')));
    if (!ajar.length) { /* sudah ditampilkan di atas */ }
    else if (!slotHariIni.length) isi.push(h('div', { class: 'kartu', style: 'color:var(--abu)' }, 'Tidak ada jadwal mengajar hari ' + HARI[sekarang.getDay()] + '. ', h('a', { href: '#jadwal' }, 'Lihat jadwal sepekan')));
    else isi.push(h('div', null, slotHariIni.map(({ a, j }) => slotJadwal(a, j, sudahHariIni(a)))));
    // Menu cepat
    isi.push(h('h3', { class: 'judul' }, 'Menu Cepat'));
    const ubin = (href, warna, ikon, label) => h('a', { class: 'ubin', href }, h('span', { class: 'ik-ubin ' + warna }, ik(ikon)), label);
    isi.push(h('div', { class: 'ubin-grid' },
      ubin('#jadwal', 'w-biru', 'kalender', 'Jadwal Mengajar'), ubin('#hadir', 'w-kuning', 'hadir', 'Daftar Hadir'),
      ubin('#nilai', 'w-hijau', 'nilai', 'Input Nilai'), ubin('#tugas', 'w-ungu', 'tugas', 'Tugas & Ujian'),
      ubin('#soal', 'w-merah', 'soal', 'Bank Soal'), ubin('#rencana', 'w-sian', 'buku', 'RPS / Rencana'),
      ubin('#dokumen', 'w-pink', 'dokumen', 'Dokumen Elektronik'), ubin('#ajar', 'w-oranye', 'lapis', 'Kelas Ajar Saya'),
      ubin('#kelas', 'w-tosca', 'santri', 'Kelas & Santri'), ubin('#ujian', 'w-nila', 'web', 'Ujian Online'), ubin('#akun', 'w-abu', 'akun', 'Akun')));
    return isi;
  }
  function bannerGalat() {
    if (S.mode !== 'online') return [];
    if (tanpaInternet()) {
      const n = jmlAntre();
      return [h('div', { class: 'pesan peringatan' }, h('b', null, 'Sedang offline. '), n
        ? n + ' perubahan (absen/nilai) tersimpan di HP ini dan akan terkirim otomatis begitu internet tersambung. Jangan keluar akun atau menghapus data aplikasi sebelum terkirim.'
        : 'Absen dan nilai tetap bisa diisi; semuanya tersimpan di HP ini dan terkirim otomatis begitu internet tersambung.')];
    }
    if (!S.galat) return [];
    const m = {
      'belum-siap': ['Database Portal Guru belum dipasang. ', 'Data Bapak/Ibu tetap aman tersimpan di perangkat ini. Admin: jalankan file supabase/aplikasi-guru.sql di Supabase → SQL Editor.'],
      akses: ['Akun belum diberi akses Portal Guru. ', 'Minta admin mencentang "Portal Guru" untuk peran Anda di Panel Admin → Peran & Hak Akses. Data tetap tersimpan di perangkat ini.'],
      sesi: ['Sesi login berakhir. ', 'Data Bapak/Ibu tetap aman tersimpan di perangkat ini. Silakan keluar lalu masuk lagi dengan akun yang sama (saat ada internet) agar data terkirim.'],
      lain: ['Data belum terkirim ke server. ', 'Akan dicoba lagi otomatis.']
    }[S.galat];
    return m ? [h('div', { class: 'pesan galat' }, h('b', null, m[0]), m[1])] : [];
  }
  function slotJadwal(a, j, sudah) {
    const ke = keBerikut(a);
    return h('div', { class: 'slot' },
      h('div', { class: 'wkt' }, j.mulai || '--:--', h('small', null, j.selesai ? 's.d. ' + j.selesai : '')),
      h('div', { class: 'ut' }, h('b', null, a.mapel), h('small', null, namaKelas(a.kelas_id) + (j.ruang ? ' · ' + j.ruang : '') + ' · ' + siswaKelas(a.kelas_id).length + ' santri')),
      sudah ? h('a', { class: 'btn garis kecil', href: '#hadir-' + a.id }, ik('cek'), 'Sudah diisi')
        : tombolHadir(a, ke, 'btn ungu kecil'));
  }

  /* ================= Jadwal Mengajar ================= */
  function vJadwal() {
    const ajar = ajarSaya(); const hk = hariKe(new Date()); const hariIni = tglLokal();
    const isi = [kepalaHalaman('Jadwal Mengajar', per().ta + ' ' + per().sem + (bolehKelas() ? '' : ' · ' + DIATUR), '#beranda', bolehKelas() ? h('a', { class: 'btn kecil no-print', href: '#ajar' }, ik('plus'), 'Atur') : null)];
    if (!ajar.length) return isi.concat(tidakAdaAjar());
    const mode = S.pref.tampilJadwal === 'hari' ? 'hari' : 'kelas';
    const ganti = m => () => { S.pref.tampilJadwal = m; simpanPref(); rute(true); };
    isi.push(h('div', { class: 'tab-ajar no-print', role: 'tablist' },
      h('button', { type: 'button', role: 'tab', 'aria-selected': String(mode === 'kelas'), onclick: ganti('kelas') }, ik('papan'), 'Per kelas'),
      h('button', { type: 'button', role: 'tab', 'aria-selected': String(mode === 'hari'), onclick: ganti('hari') }, ik('kalender'), 'Per hari')));
    if (mode === 'kelas') return isi.concat(daftarKartuJadwal(ajar));
    const urut = [hk, ...[1, 2, 3, 4, 5, 6, 7].filter(x => x !== hk)].sort((a, b) => ((a - hk + 7) % 7) - ((b - hk + 7) % 7));
    let ada = false;
    urut.forEach(hr => {
      const slot = [];
      ajar.forEach(a => (a.jadwal || []).filter(j => Number(j.hari) === hr).forEach(j => slot.push({ a, j })));
      if (!slot.length) return; ada = true;
      slot.sort((x, y) => String(x.j.mulai).localeCompare(String(y.j.mulai)));
      isi.push(h('div', { class: 'hari' }, h('h4', null, HARI_KE[hr], hr === hk ? h('span', { class: 'lencana-hari' }, 'Hari ini') : null),
        slot.map(({ a, j }) => slotJadwal(a, j, hr === hk && pertemuanAjar(a.id).some(p => tglJam(p, jpAjar(a)).includes(hariIni))))));
    });
    if (!ada) isi.push(bolehKelas() ? kosong('Jam mengajar belum diatur', 'Buka Kelas Ajar Saya lalu isi hari & jam pada setiap kelas.', h('a', { class: 'btn', href: '#ajar' }, 'Atur jadwal'))
      : kosong('Jam mengajar belum diatur', 'Jadwal disusun oleh Bidang Kurikulum dan akan muncul di sini otomatis.'));
    return isi;
  }

  /* ================= Kartu kelas ajar (gaya portal) ================= */
  function kartuAjar(a, bawah, tombol) {
    const k = DB.data.kelas[a.kelas_id];
    return h('div', { class: 'kartu ajar' },
      h('span', { class: 'lencana' }, ik('topi'), (k ? k.jenjang : '') + ' IT Darul Marhamah' + (k && k.program ? ' · Program ' + namaProgram(k.program) : '')),
      h('h3', null, (a.kode ? a.kode + ' — ' : '') + a.mapel),
      h('div', { class: 'ket' }, 'Kelas ' + namaKelas(a.kelas_id) + ' · ' + siswaKelas(a.kelas_id).length + ' santri'),
      h('div', { class: 'pengajar' }, ik('orang'), h('span', null, h('b', null, 'Pengajar: '), namaGuru(a.guru_id))),
      (a.jadwal || []).length ? h('div', { class: 'jam-chips' }, a.jadwal.map(j => h('span', { class: 'jam-chip' }, jamTeks(j)))) : null,
      bawah, h('div', { class: 'aksi' }, tombol));
  }
  const tidakAdaAjar = () => bolehKelas() ? kosong('Belum ada kelas ajar di ' + per().ta + ' ' + per().sem, 'Tambahkan dulu mata pelajaran & kelas yang Bapak/Ibu ajar.', h('a', { class: 'btn', href: '#ajar' }, ik('plus'), 'Tambah kelas ajar'))
    : kosong('Belum ada kelas ajar di ' + per().ta + ' ' + per().sem, 'Mata pelajaran, kelas, dan jadwal mengajar dibagikan oleh Bidang Kurikulum. Hubungi Bidang Kurikulum bila belum muncul, atau ganti tahun ajaran/semester di menu samping.');

  /* ================= Daftar Hadir ================= */
  function vHadirDaftar() {
    const ajar = ajarSaya();
    const isi = [kepalaHalaman('Daftar Hadir · ' + per().ta + ' ' + per().sem, null, '#beranda')];
    if (!ajar.length) return isi.concat(tidakAdaAjar());
    isi.push(h('div', { class: 'daftar-ajar' }, ajar.map(a => {
      const cp = capaian(a);
      return kartuAjar(a, h('div', { style: 'margin-top:14px' }, h('div', { class: 'label-kecil' }, ik('cek'), 'Ketercapaian Absensi'), bilah(cp.n, cp.t, ' jam')), [
        rpsLengkap(a) ? h('a', { class: 'btn garis', href: '#rencana-' + a.id }, ik('buku'), 'RPS') : null,
        h('a', { class: 'btn garis', href: '#rekap-' + a.id }, ik('grafik'), 'Rekap'),
        h('a', { class: 'btn garis', href: '#hadir-' + a.id }, ik('kalender'), 'Pertemuan'),
        tombolHadir(a, keBerikut(a))]);
    })));
    return isi;
  }
  function vHadirAjar(id) {
    const a = ambil('ajar', id); if (!a) return tidakDitemukan();
    const pts = pertemuanAjar(id); const ss = siswaKelas(a.kelas_id);
    const target = Math.max(a.target || 16, pts.length ? pts[pts.length - 1].ke : 0);
    if (a.guru_id !== S.uid) { location.replace('#rekap-' + id); return []; }
    const isi = [kepalaHalaman(a.mapel, 'Kelas ' + namaKelas(a.kelas_id) + ' · ' + ss.length + ' santri', '#hadir'), tabAjar(a, 'hadir'),
      h('div', { class: 'kartu no-print' }, h('div', { class: 'label-kecil' }, ik('cek'), 'Ketercapaian absensi'), (() => { const cp = capaian(a); return bilah(cp.n, cp.t, ' jam'); })(),
        rpsLengkap(a) ? null : h('div', { class: 'pesan peringatan', style: 'margin-top:12px' }, h('b', null, 'RPS belum lengkap (' + rpsTerisi(a) + '/' + (a.target || 16) + '). '), 'Isi materi semua pertemuan di RPS dulu agar daftar hadir bisa diisi.'),
        h('div', { class: 'aksi' }, tombolHadir(a, keBerikut(a), 'btn ungu', 'Isi pertemuan berikutnya'),
          h('button', { class: 'btn garis', onclick: () => rekapHadir(a) }, ik('cetak'), 'Rekap & cetak daftar hadir')))];
    const byKe = {}; pts.forEach(p => { (byKe[p.ke] = byKe[p.ke] || []).push(p); });
    const materiRencana = (a.rencana && a.rencana.materi) || [];
    const list = h('div', { class: 'pertemuan-list' });
    for (let ke = 1; ke <= target; ke++) {
      const p = (byKe[ke] || [])[0];
      if (p) {
        const c = hitungHadir(a, [p], ss.map(s => s.id)); const nj = jpAjar(a), tj = jamTerisi(a, p);
        list.append(h('a', { class: 'pt' + (tj >= nj ? ' selesai' : ' sebagian'), href: '#pertemuan-' + id + '-' + ke, style: 'text-decoration:none;color:inherit' }, h('span', { class: 'ke' }, ke),
          h('span', { class: 'ut' }, h('b', { dir: 'auto' }, p.materi || 'Pertemuan ke-' + ke), h('small', null, tglUnik(a, p).map(fmtTglP).join(', ') + ' · ' + tj + '/' + nj + ' jam terisi' + (tj < nj ? ' (lanjutkan)' : '') + ' · Hadir ' + c.H + '/' + c.jam + [['Sakit', c.S], ['Izin', c.I], ['Alpa', c.A]].filter(x => x[1]).map(x => ' · ' + x[0] + ' ' + x[1]).join('') + ' jam'))));
      } else {
        list.append(h('a', { class: 'pt', href: rpsLengkap(a) ? '#pertemuan-' + id + '-' + ke : '#rencana-' + id, style: 'text-decoration:none;color:inherit' }, h('span', { class: 'ke' }, ke),
          h('span', { class: 'ut' }, h('b', { dir: 'auto', style: 'font-weight:600' }, materiRencana[ke - 1] || 'Pertemuan ke-' + ke), h('small', null, 'Belum diisi'))));
      }
    }
    isi.push(h('h3', { class: 'judul' }, 'Pertemuan'), list);
    return isi;
  }
  function vPertemuan(id, ke) {
    const a = ambil('ajar', id); if (!a) return tidakDitemukan();
    ke = Number(ke) || 1;
    const ada = pertemuanAjar(id).find(p => p.ke === ke);
    if (!ada && !rpsLengkap(a)) return [kepalaHalaman('Pertemuan ke-' + ke, a.mapel + ' · Kelas ' + namaKelas(a.kelas_id), '#hadir-' + id),
      h('div', { class: 'kartu kosong kunci-rps' }, h('div', { class: 'gembok', 'aria-hidden': 'true' }, ik('buku')), h('b', null, 'Isi RPS dulu'),
        'Daftar hadir baru bisa diisi setelah RPS / Rencana Pembelajaran lengkap: materi pertemuan 1 sampai ' + (a.target || 16) + '. Sekarang baru terisi ' + rpsTerisi(a) + '.',
        h('div', null, h('a', { class: 'btn', href: '#rencana-' + id }, ik('buku'), 'Lengkapi RPS')))];
    if (a.guru_id !== S.uid) { location.replace('#rekap-' + id); return []; }
    const ss = siswaKelas(a.kelas_id);
    const jamA = jamAjar(a), n = jamA.length;
    const rencana = ((a.rencana && a.rencana.materi) || []).slice(0, Math.max(a.target || 16, ke));
    const d = ada ? JSON.parse(JSON.stringify(ada)) : { ajar_id: id, kelas_id: a.kelas_id, ke, tanggal: tglLokal(), materi: '', kegiatan: '', catatan: '', hadir: {}, tautan: [] };
    if (!d.hadir || typeof d.hadir !== 'object') d.hadir = {};
    if (!Array.isArray(d.tautan)) d.tautan = [];
    let kotor = false;
    const tg = ada ? tglJam(d, n) : Array(n).fill('');            // tanggal jam yang SUDAH tersimpan
    const kode = {}; ss.forEach(s => { kode[s.id] = ada ? kodeJam(d, s.id, n) : Array(n).fill(''); });
    const ubahJam = new Set();                                     // jam yang ikut disimpan
    // Tanggal kerja tiap jam: yang tersimpan, atau tanggal jam lain di hari yang sama, atau hari ini / hari jadwal pekan ini.
    const tebakTgl = i => {
      for (let k = 0; k < n; k++) if (tg[k] && jamA[k].hari && jamA[k].hari === jamA[i].hari) return tg[k];
      const dasar = tg.find(Boolean);
      if (dasar && jamA[i].hari) { const x = keTgl(dasar); x.setDate(x.getDate() + (jamA[i].hari - hariKe(x))); return tglLokal(x); }
      return tglLokal();
    };
    const tgK = tg.map((t, i) => t || tebakTgl(i));
    const hk = hariKe(new Date());
    let jam = (() => { const kos = []; for (let i = 0; i < n; i++) if (!tg[i]) kos.push(i); const hrIni = kos.filter(i => jamA[i].hari === hk); return hrIni.length ? hrIni[0] : kos.length ? kos[0] : 0; })();
    let urut = S.pref.urutHadir === 'nis' ? 'nis' : 'nama';
    // Tidak ada pilihan bawaan: guru wajib memilih H/S/I/A untuk setiap santri.
    const belumIsi = i => ss.filter(s => !kode[s.id][i]);
    const infoJam = i => { const x = jamA[i]; return x.j ? HARI_KE[x.hari] + ' ' + (x.mulai || '') + (x.selesai ? '-' + x.selesai : '') : 'Belum terjadwal'; };

    // ---- Kehadiran santri (per jam) ----
    const tabJam = h('div', { class: 'tab-ajar tab-jam', role: 'tablist', 'aria-label': 'Jam pelajaran' });
    const judulJam = h('b', { class: 'lebar', style: 'font-size:18px' });
    const ringkas = h('div', { class: 'ringkas', 'aria-live': 'polite', style: 'margin:0' });
    const daftarEl = h('div');
    function perbaruiRingkas() {
      const c = { H: 0, S: 0, I: 0, A: 0 }; ss.forEach(s => { const k = kode[s.id][jam]; if (c[k] != null) c[k]++; });
      const blm = belumIsi(jam).length;
      ringkas.replaceChildren(...KODE.map(k => h('span', { class: 's-' + k }, LBL_HADIR[k] + ' ' + c[k])), blm ? h('span', { class: 's-belum' }, 'Belum diisi ' + blm) : null);
    }
    function gambarTab() {
      tabJam.replaceChildren(...jamA.map((x, i) => h('button', { type: 'button', role: 'tab', 'aria-selected': String(i === jam), title: infoJam(i), onclick: () => pilihJam(i) },
        'Jam ' + (i + 1), h('small', null, x.hari ? HARI_KE[x.hari].slice(0, 3) : ''), tg[i] || ubahJam.has(i) ? h('span', { class: 'cek-jam', 'aria-label': 'terisi' }, '✓') : null)));
      judulJam.textContent = 'Kehadiran santri · Jam ke-' + (jam + 1);
    }
    function gambarDaftar() {
      const urutan = ss.slice().sort(urut === 'nis' ? (x, y) => String(x.nis || '').localeCompare(String(y.nis || ''), 'id', { numeric: true }) : urutNama);
      daftarEl.replaceChildren(...urutan.map((s, i) => {
        const seg = h('div', { class: 'seg', role: 'group', 'aria-label': 'Kehadiran ' + s.nama });
        KODE.forEach(k => seg.append(h('button', { type: 'button', class: k, title: LBL_HADIR[k], 'aria-label': LBL_HADIR[k], 'aria-pressed': String(kode[s.id][jam] === k),
          onclick: () => { kode[s.id][jam] = k; ubahJam.add(jam); kotor = true; seg.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(b.classList.contains(k)))); seg.parentNode.classList.remove('belum'); perbaruiRingkas(); } }, k)));
        return h('div', { class: 'hadir-baris', 'data-sid': s.id }, h('span', { class: 'no' }, i + 1), h('span', { class: 'nm' }, s.nama, s.nis ? h('small', null, s.nis) : null), seg);
      }));
      perbaruiRingkas();
    }
    const semua = k => () => { ss.forEach(s => { kode[s.id][jam] = k; }); ubahJam.add(jam); kotor = true; gambarDaftar(); };
    const btnUrut = h('button', { class: 'btn garis kecil', type: 'button', onclick: () => { urut = urut === 'nama' ? 'nis' : 'nama'; S.pref.urutHadir = urut; simpanPref(); btnUrut.lastChild.textContent = urut === 'nama' ? 'Urut NIS' : 'Urut nama'; gambarDaftar(); } }, ik('lapis'), h('span', null, urut === 'nama' ? 'Urut NIS' : 'Urut nama'));

    // ---- Realisasi pengajaran ----
    const tglIn = h('input', { type: 'date', oninput: e => { tgK[jam] = e.target.value; ubahJam.add(jam); kotor = true; } });
    const pilJam = h('select', { 'aria-label': 'Jam ke', onchange: e => pilihJam(Number(e.target.value)) }, jamA.map((x, i) => h('option', { value: i }, 'Jam ke-' + (i + 1) + ' · ' + infoJam(i))));
    const btnSalin = h('button', { class: 'btn garis', type: 'button', onclick: salinKeJam, disabled: n < 2 }, ik('salin'), 'Salin ke jam');
    // Materi: guru cukup mengetuk salah satu materi RPS. Bawaan = materi RPS pertama yang belum diajarkan.
    const LAIN = '__lain';
    const sudahAjar = {};
    pertemuanAjar(id).forEach(p => { if (p.ke !== ke && p.materi) { const i = rencana.findIndex(x => x && String(x).trim() === String(p.materi).trim()); if (i >= 0 && !(i in sudahAjar)) sudahAjar[i] = p.ke; } });
    const iMateri = rencana.findIndex(x => x && String(x).trim() === String(d.materi || '').trim());
    let pilihan = iMateri >= 0 ? String(iMateri) : d.materi ? LAIN : (() => { for (let i = 0; i < rencana.length; i++) if (rencana[i] && String(rencana[i]).trim() && !(i in sudahAjar)) return String(i); return rencana[ke - 1] ? String(ke - 1) : LAIN; })();
    const materiLain = h('textarea', { dir: 'auto', rows: 2, placeholder: 'Tulis materi yang diajarkan', oninput: () => { kotor = true; } });
    if (pilihan === LAIN) materiLain.value = d.materi || '';
    const daftarMateri = h('div', { class: 'pilih-materi', role: 'radiogroup', 'aria-label': 'Materi dari RPS' });
    function gambarMateri() {
      daftarMateri.replaceChildren(...rencana.map((x, i) => x && String(x).trim() ? h('button', { type: 'button', role: 'radio', class: 'opsi-materi' + (i in sudahAjar ? ' sudah' : ''), 'aria-checked': String(pilihan === String(i)),
        onclick: () => { pilihan = String(i); kotor = true; gambarMateri(); } },
        h('span', { class: 'no-materi' }, i + 1), h('span', { class: 'teks-materi', dir: 'auto' }, x),
        i in sudahAjar ? h('small', { class: 'tanda-sudah' }, '✓ diajarkan di pertemuan ' + sudahAjar[i]) : null) : null),
        h('button', { type: 'button', role: 'radio', class: 'opsi-materi lain', 'aria-checked': String(pilihan === LAIN), onclick: () => { pilihan = LAIN; kotor = true; gambarMateri(); materiLain.focus(); } },
          h('span', { class: 'no-materi' }, '+'), h('span', { class: 'teks-materi' }, 'Lainnya (materi di luar RPS)')));
      materiLain.hidden = pilihan !== LAIN;
      const aktif = daftarMateri.querySelector('[aria-checked=true]'); if (aktif && aktif.scrollIntoView && daftarMateri.scrollHeight > daftarMateri.clientHeight) daftarMateri.scrollTop = aktif.offsetTop - daftarMateri.offsetTop - 40;
    }
    gambarMateri();
    const keg = h('textarea', { dir: 'auto', rows: 2, placeholder: 'Contoh: Diskusi kelompok, latihan soal hal. 45', oninput: () => { kotor = true; } }); keg.value = d.kegiatan || '';
    const cat = h('textarea', { dir: 'auto', rows: 2, placeholder: 'Kejadian penting / tindak lanjut (opsional)', oninput: () => { kotor = true; } }); cat.value = d.catatan || '';
    const linkWadah = h('div', { class: 'link-isian' });
    const barisLink = (v = '') => {
      const inp = h('input', { type: 'url', inputmode: 'url', placeholder: 'https://drive.google.com/…', value: v, oninput: () => { kotor = true; } });
      const r = h('div', { class: 'link-baris' }, h('span', { class: 'link-ik', 'aria-hidden': 'true' }, ik('tautan')), inp,
        h('button', { type: 'button', class: 'link-hapus', 'aria-label': 'Hapus link', onclick: () => { r.remove(); kotor = true; if (!linkWadah.children.length) linkWadah.append(barisLink()); } }, ik('x')));
      return r;
    };
    (d.tautan.length ? d.tautan : ['']).forEach(u => linkWadah.append(barisLink(u)));
    const btnLink = h('button', { class: 'btn garis kecil', type: 'button', onclick: () => { const r = barisLink(); linkWadah.append(r); r.querySelector('input').focus(); } }, ik('plus'), 'Tambah Link');

    function pilihJam(i) {
      jam = i; pilJam.value = String(i); tglIn.value = tgK[i] || '';
      gambarTab(); gambarDaftar();
    }
    function salinKeJam() {
      const lain = jamA.map((x, i) => i).filter(i => i !== jam);
      const kotak = lain.map(i => h('input', { type: 'checkbox', value: i, checked: (jamA[i].hari && jamA[i].hari === jamA[jam].hari) || (!tg[i] && !ubahJam.has(i) && i === jam + 1) }));
      const samaTgl = h('input', { type: 'checkbox', checked: true });
      const tutup = lembar('Salin kehadiran Jam ke-' + (jam + 1), [
        h('p', { class: 'contoh', style: 'margin-top:0' }, 'Kehadiran santri di Jam ke-' + (jam + 1) + ' disalin ke jam yang dicentang. Setelah disalin, tiap jam tetap bisa diubah.'),
        h('div', { class: 'pilih-jam' }, lain.map((i, k) => h('label', { class: 'cek-baris' }, kotak[k], h('span', null, h('b', null, 'Jam ke-' + (i + 1)), ' · ' + infoJam(i) + (tg[i] ? ' · sudah diisi' : ''))))),
        h('label', { class: 'cek-baris' }, samaTgl, h('span', null, 'Pakai tanggal yang sama untuk jam di hari yang sama'))],
      [h('button', { class: 'btn', onclick: () => {
        const tuju = kotak.filter(x => x.checked).map(x => Number(x.value));
        if (!tuju.length) { toast('Centang jam tujuan dulu.'); return; }
        tuju.forEach(i => { ss.forEach(s => { kode[s.id][i] = kode[s.id][jam]; }); ubahJam.add(i); if (samaTgl.checked && jamA[i].hari === jamA[jam].hari) tgK[i] = tgK[jam]; });
        ubahJam.add(jam); kotor = true; tutup(); gambarTab();
        toast('Disalin ke ' + tuju.map(i => 'jam ' + (i + 1)).join(', ') + '. Tekan Simpan.');
      } }, ik('salin'), 'Salin')]);
    }

    const btnSimpan = h('button', { class: 'btn penuh', onclick: () => {
      // Jam yang sedang dibuka ikut disimpan bila sudah tersimpan sebelumnya, ada isian, atau tidak ada jam lain yang diubah.
      const ikutJam = tg[jam] || ss.some(s => kode[s.id][jam]) || !ubahJam.size;
      for (const i of [...new Set([...ubahJam, ...(ikutJam ? [jam] : [])])].sort((x, y) => x - y)) {
        const blm = belumIsi(i);
        if (blm.length) {
          pilihJam(i);
          const ids = new Set(blm.map(s => s.id));
          daftarEl.querySelectorAll('.hadir-baris').forEach(b => b.classList.toggle('belum', ids.has(b.dataset.sid)));
          const pertama = daftarEl.querySelector('.hadir-baris.belum'); if (pertama) pertama.scrollIntoView({ behavior: 'smooth', block: 'center' });
          toast(blm.length + ' santri belum dipilih kehadirannya di Jam ke-' + (i + 1) + '. Pilih H/S/I/A untuk setiap santri.');
          return;
        }
      }
      if (ikutJam) ubahJam.add(jam);
      for (const i of ubahJam) if (!tgK[i]) { pilihJam(i); toast('Isi tanggal Jam ke-' + (i + 1) + '.'); tglIn.focus(); return; }
      const mat = pilihan === LAIN ? materiLain.value.trim() : String(rencana[Number(pilihan)] || '').trim();
      if (!mat) { toast(pilihan === LAIN ? 'Tulis materi yang diajarkan.' : 'Pilih materi dari RPS.'); (pilihan === LAIN ? materiLain : daftarMateri).focus(); return; }
      const links = [...linkWadah.querySelectorAll('input')].map(x => x.value.trim()).filter(Boolean);
      const salah = links.find(x => !/^https?:\/\/\S+$/i.test(x));
      if (salah) { toast('Link materi harus diawali https://'); return; }
      ubahJam.forEach(i => { tg[i] = tgK[i]; });
      const hadir = { _tgl: tg.slice() };
      ss.forEach(s => { hadir[s.id] = kode[s.id].map((k, i) => tg[i] && k ? k : '-').join(''); });
      d.hadir = hadir; d.tanggal = tg.filter(Boolean).sort()[0] || tglLokal();
      d.materi = mat; d.kegiatan = keg.value.trim(); d.catatan = cat.value.trim(); d.tautan = links;
      simpan('pertemuan', d); kotor = false; window.__kotor = null;
      const sisa = tg.filter(x => !x).length;
      toast('Pertemuan ke-' + ke + ' tersimpan' + (sisa ? ' (' + (n - sisa) + '/' + n + ' jam terisi)' : ''));
      if (sisa) rute(true); else location.hash = '#hadir-' + id;
    } }, ik('cek'), 'Simpan kehadiran');
    window.__kotor = () => kotor;

    tglIn.value = tgK[jam]; pilJam.value = String(jam);
    gambarTab(); gambarDaftar();
    const k = DB.data.kelas[a.kelas_id];
    const jmlHari = new Set(jamA.map(x => x.hari).filter(Boolean)).size;
    return [kepalaHalaman('Pertemuan ke-' + ke + ' (pekan ke-' + ke + ')', a.mapel + ' · Kelas ' + namaKelas(a.kelas_id) + ' · ' + n + ' JP' + (jmlHari ? ' dalam ' + jmlHari + ' hari' : ''), '#hadir-' + id),
      h('div', { class: 'kartu info-pt' },
        h('b', { class: 'judul-mapel' }, (a.kode ? a.kode + ' - ' : '') + n + ' JP/pekan - ' + a.mapel),
        h('div', { class: 'ket' }, ik('papan'), ' Kelas ' + namaKelas(a.kelas_id) + (k && k.jenjang ? ' (' + k.jenjang + ')' : '') + ((a.jadwal || []).length ? ' · ' + a.jadwal.map(jamTeks).join(' · ') : '')),
        h('div', { class: 'pesan info', style: 'margin:10px 0 0' }, ik('orang'), h('b', null, ' Pertemuan ini diisi oleh: '), S.nama + ' (Anda)')),
      h('div', { class: 'kartu' },
        tabJam,
        h('div', { class: 'baris-alat', style: 'margin-bottom:8px' }, judulJam),
        h('div', { class: 'baris-alat alat-hadir' },
          h('div', { class: 'grup-tombol' },
            h('button', { class: 'btn garis kecil hijau-teks', type: 'button', onclick: semua('H') }, ik('cek'), 'Hadir semua'),
            h('button', { class: 'btn garis kecil merah-teks', type: 'button', onclick: semua('A') }, ik('x'), 'Alpa semua'), btnUrut),
          ringkas),
        ss.length ? daftarEl : h('div', { class: 'kosong' }, h('b', null, 'Kelas ini belum punya santri'), bolehSantri(a.kelas_id) ? h('a', { class: 'btn', href: '#kelas-' + a.kelas_id }, 'Tambah santri') : h('div', null, 'Minta admin atau wali kelas mengisi daftar santri.'))),
      h('div', { class: 'kartu' },
        h('h3', { class: 'judul', style: 'margin-top:0' }, 'Realisasi Pengajaran'),
        medan('Tanggal pertemuan (jam ini) *', tglIn),
        medan('Jam ke (' + n + ' JP per pekan)', h('div', { class: 'dua jam-salin' }, pilJam, btnSalin), n > 1 ? 'Salin kehadiran jam ini ke jam lain, misalnya Jam 1 ke Jam 2, atau Jam 3 ke Jam 4 bila di hari yang berbeda.' : null),
        medan('Materi yang diajarkan (pilih dari RPS) *', h('div', null, daftarMateri, materiLain), 'Ketuk satu materi dari RPS Bapak/Ibu. Materi ini otomatis menjadi realisasi pertemuan ke-' + ke + ' dan dibandingkan dengan rencananya.'),
        medan('Link materi (Google Drive, dll) (opsional)', h('div', null, linkWadah, btnLink), S.tanpaTautan ? 'Link belum bisa tersimpan ke server: admin perlu menjalankan file SQL absensi-guru.sql.' : null),
        medan('Kegiatan pembelajaran', keg),
        medan('Catatan', cat),
        h('div', { class: 'lengket-bawah' }, btnSimpan,
          ada ? h('button', { class: 'btn bahaya', 'aria-label': 'Hapus pertemuan', onclick: async () => { if (await tanya('Hapus pertemuan ke-' + ke + ' beserta daftar hadir semua jamnya?')) { hapus('pertemuan', ada.id); kotor = false; toast('Pertemuan dihapus'); location.hash = '#hadir-' + id; } } }, ik('sampah')) : null))];
  }
  function rekapHadir(a) {
    const ss = siswaKelas(a.kelas_id); const pts = pertemuanAjar(a.id); const n = jpAjar(a);
    const kol = []; pts.forEach(p => tglJam(p, n).forEach((t, i) => { if (t) kol.push({ p, i, t }); }));
    const head = ['No', 'NIS', 'Nama', ...kol.map(x => 'P' + x.p.ke + '.' + (x.i + 1) + ' (' + fmtTglK(x.t) + ')'), 'H', 'S', 'I', 'A', 'JML', '% Hadir'];
    const rows = ss.map((s, i) => {
      const c = hitungHadir(a, pts, [s.id]);
      const sel = kol.map(x => kodeJam(x.p, s.id, n)[x.i]);
      return [i + 1, s.nis || '', s.nama, ...sel, c.H, c.S, c.I, c.A, fmtJml(c.nilai), c.jam ? angka(c.nilai / c.jam * 100, 1) + '%' : '-'];
    });
    tampilCetak('Daftar Hadir', [['Mata pelajaran', a.mapel], ['Kelas', namaKelas(a.kelas_id)], ['Tahun ajaran', a.tahun_ajaran + ' ' + a.semester], ['Guru', namaGuru(a.guru_id)], ['JP per pekan', String(n)], ['Bobot', (() => { const b = bobotHadir(a); return KODE.map(k => LBL_HADIR[k] + ' ' + b[k] + '%').join(' · '); })()], ['Jam terisi', kol.length + ' dari ' + (a.target || 16) * n + ' jam (' + (a.target || 16) + ' pertemuan)']],
      head, rows, 'daftar-hadir-' + a.mapel + '-' + namaKelas(a.kelas_id), '#rekap-' + a.id, 3);
  }

  /* ================= Jadwal per kelas, Rekap kehadiran (grid), Rencana & Realisasi ================= */
  // Ketercapaian absensi kelas ajar: pertemuan terisi dari target
  const capaian = a => { const n = jpAjar(a), t = (a.target || 16) * n; return { n: Math.min(t, pertemuanAjar(a.id).reduce((x, p) => x + (p.ke <= (a.target || 16) ? jamTerisi(a, p) : 0), 0)), t }; };
  function tabAjar(a, aktif) {
    const milik = a.guru_id === S.uid;
    const t = (r, ikon, label) => h('a', { href: '#' + r + '-' + a.id, role: 'tab', 'aria-selected': String(aktif === r) }, ik(ikon), label);
    return h('div', { class: 'tab-ajar no-print', role: 'tablist' },
      milik ? t('hadir', 'hadir', 'Isi Kehadiran') : null, t('rekap', 'grafik', 'Rekap Kehadiran'), t('realisasi', 'buku', 'Rencana & Realisasi'));
  }
  function daftarKartuJadwal(ajar, pantau) {
    const wadah = h('div', { class: 'daftar-ajar' });
    const cari = h('input', { type: 'search', placeholder: 'Cari mapel / kelas' + (pantau ? ' / guru' : '') + '…', 'aria-label': 'Cari', value: S.cariJadwal || '' });
    const gambar = () => {
      const q = cari.value.trim().toLowerCase(); S.cariJadwal = cari.value;
      const cocok = ajar.filter(a => !q || (a.mapel + ' ' + (a.kode || '') + ' ' + namaKelas(a.kelas_id) + ' ' + namaGuru(a.guru_id)).toLowerCase().includes(q));
      wadah.replaceChildren(...(cocok.length ? cocok.map(a => {
        const c = capaian(a); const milik = a.guru_id === S.uid;
        return kartuAjar(a, h('div', { style: 'margin-top:14px' }, h('div', { class: 'label-kecil' }, ik('cek'), 'Ketercapaian Absensi'), bilah(c.n, c.t, ' jam')),
          milik ? [h('a', { class: 'btn garis', href: '#hadir-' + a.id }, ik('hadir'), 'Hadir'),
            h('a', { class: 'btn garis', href: '#nilai-' + a.id }, ik('nilai'), 'Nilai'),
            h('a', { class: 'btn garis', href: '#rencana-' + a.id }, ik('buku'), 'RPS'),
            h('a', { class: 'btn garis', href: '#komponen-' + a.id }, ik('tugas'), 'Komponen Penilaian')]
            : [h('a', { class: 'btn garis', href: '#rekap-' + a.id }, ik('grafik'), 'Rekap Kehadiran'),
              h('a', { class: 'btn garis', href: '#realisasi-' + a.id }, ik('buku'), 'Rencana & Realisasi'),
              rpsLengkap(a) ? null : h('span', { class: 'ringkas', style: 'margin:0' }, h('span', { class: 's-A' }, 'RPS ' + rpsTerisi(a) + '/' + (a.target || 16)))]);
      }) : [h('div', { class: 'kartu kosong' }, 'Tidak ada yang cocok dengan "' + cari.value + '".')]));
    };
    cari.addEventListener('input', gambar); gambar();
    return [h('div', { class: 'baris-alat no-print' }, h('div', { class: 'lebar' }, cari),
      h('button', { class: 'btn garis', type: 'button', onclick: cetak, 'aria-label': 'Cetak' }, ik('cetak'))), wadah];
  }

  function vRekapGrid(id) {
    const a = ambil('ajar', id); if (!a) return tidakDitemukan();
    const milik = a.guru_id === S.uid;
    const ss = siswaKelas(a.kelas_id); const pts = pertemuanAjar(id); const n = jpAjar(a);
    const byKe = {}; pts.forEach(p => { if (!byKe[p.ke]) byKe[p.ke] = p; });
    const target = Math.max(a.target || 16, pts.length ? pts[pts.length - 1].ke : 0);
    const kol = []; for (let ke = 1; ke <= target; ke++) kol.push({ ke, p: byKe[ke] || null, t: tglJam(byKe[ke] || null, n) });
    const kembali = milik ? '#hadir' : '#pantau';
    const isi = [kepalaHalaman('Daftar Hadir · ' + (a.kode ? a.kode + ' ' : '') + a.mapel, 'Kelas ' + namaKelas(a.kelas_id) + ' · ' + namaGuru(a.guru_id) + ' · ' + n + ' JP/pekan', kembali), tabAjar(a, 'rekap')];
    isi.push(h('div', { class: 'baris-alat no-print' },
      h('div', { class: 'ringkas lebar', style: 'margin:0' }, (() => { const b = bobotHadir(a); return KODE.map(k => h('span', { class: 's-' + k, title: 'Bobot ' + b[k] + '% dari 1 jam hadir' }, k + ' = ' + LBL_HADIR[k] + ' (' + b[k] + '%)')); })()),
      h('button', { class: 'btn garis', onclick: () => rekapHadir(a) }, ik('cetak'), 'Cetak / Excel')));
    if (!ss.length) return isi.concat(kosong('Kelas ini belum punya santri', 'Daftar santri diisi admin atau wali kelas.'));
    const kepalaKe = kol.map(({ ke, p }) => {
      const href = milik && (p || rpsLengkap(a)) ? '#pertemuan-' + id + '-' + ke : null;
      return h('th', { class: 'c ke' + (p ? '' : ' kosong'), colspan: n }, href ? h('a', { href, title: p ? 'Buka pertemuan ke-' + ke : 'Isi pertemuan ke-' + ke }, ke) : ke);
    });
    const tglSel = t => { if (!t) return ''; const d = keTgl(t); return [pad(d.getDate()), h('br'), pad(d.getMonth() + 1), h('br'), String(d.getFullYear()).slice(2)]; };
    const kepalaTgl = [], kepalaJam = [];
    kol.forEach(({ t }) => t.forEach((x, i) => { kepalaTgl.push(h('th', { class: 'c tgl' + (i === 0 ? ' awal' : '') }, tglSel(x))); kepalaJam.push(h('th', { class: 'c jam' + (i === 0 ? ' awal' : '') }, i + 1)); }));
    const baris = ss.map((s, i) => {
      const sel = [];
      kol.forEach(({ p, t }) => { const kd = kodeJam(p, s.id, n); t.forEach((x, j) => { const v = x ? kd[j] : ''; sel.push(h('td', { class: 'c sel' + (v ? ' k-' + v : '') + (j === 0 ? ' awal' : '') }, v)); }); });
      const c = hitungHadir(a, pts, [s.id]); const pr = c.jam ? c.nilai / c.jam * 100 : null;
      return h('tr', { class: pr != null && pr < 75 ? 'rendah' : null }, h('td', { class: 'n no' }, i + 1), h('td', { class: 'kol-nis nis' }, s.nis || '-'), h('td', { class: 'nm-kunci' }, s.nama), sel,
        h('td', { class: 'n' }, c.S || ''), h('td', { class: 'n' }, c.I || ''), h('td', { class: 'n' }, c.A || ''),
        h('td', { class: 'n jml' }, fmtJml(c.nilai)), h('td', { class: 'n pr' }, pr == null ? '-' : angka(pr, pr === 100 ? 0 : 2)));
    });
    const tot = hitungHadir(a, pts, ss.map(s => s.id)); const rataH = tot.jam ? Math.round(tot.nilai / tot.jam * 100) : 0;
    const cp = capaian(a);
    isi.push(h('div', { class: 'kartu' },
      h('div', { class: 'baris-alat', style: 'margin-bottom:10px' }, h('div', { class: 'lebar' }, h('div', { class: 'label-kecil' }, ik('cek'), 'Ketercapaian Absensi'), bilah(cp.n, cp.t, ' jam')),
        h('div', { class: 'rata-hadir' }, h('b', null, rataH + '%'), h('small', null, 'rata-rata kehadiran'))),
      h('div', { class: 'scroll grid-hadir-wadah' }, h('table', { class: 'grid-hadir' },
        h('thead', null,
          h('tr', null, h('th', { class: 'n no', rowspan: 3 }, 'No'), h('th', { class: 'kol-nis', rowspan: 3 }, 'NIS'), h('th', { class: 'nm-kunci', rowspan: 3 }, 'Nama Santri'), kepalaKe,
            h('th', { class: 'c', rowspan: 3, title: 'Sakit (jam)' }, 'S'), h('th', { class: 'c', rowspan: 3, title: 'Izin (jam)' }, 'I'), h('th', { class: 'c', rowspan: 3, title: 'Alpa (jam)' }, 'A'),
            h('th', { class: 'c', rowspan: 3, title: 'Jumlah jam hadir' }, 'JML'), h('th', { class: 'c', rowspan: 3 }, '%')),
          h('tr', { class: 'r-tgl' }, kepalaTgl), h('tr', { class: 'r-jam' }, kepalaJam)),
        h('tbody', null, baris))),
      h('p', { class: 'contoh', style: 'margin:10px 0 0' }, 'Baris atas: pertemuan ke-, tanggal, lalu jam ke-1 sampai ' + n + '. JML = jumlah jam hadir setelah dibobot (bobot diatur admin / Bidang Kurikulum). % = JML dibagi jam yang sudah diisi. Baris merah: kehadiran di bawah 75%.' + (milik ? ' Ketuk nomor pertemuan untuk membuka atau mengisinya.' : ''))));
    return isi;
  }

  function vRealisasi(id) {
    const a = ambil('ajar', id); if (!a) return tidakDitemukan();
    const milik = a.guru_id === S.uid;
    const pts = pertemuanAjar(id); const byKe = {}; pts.forEach(p => { if (!byKe[p.ke]) byKe[p.ke] = p; });
    const rencana = (a.rencana && a.rencana.materi) || [];
    const target = Math.max(a.target || 16, pts.length ? pts[pts.length - 1].ke : 0);
    const isi = [kepalaHalaman('Rencana & Realisasi', (a.kode ? a.kode + ' - ' : '') + a.mapel + ' · Kelas ' + namaKelas(a.kelas_id) + ' · ' + namaGuru(a.guru_id), milik ? '#hadir' : '#pantau'), tabAjar(a, 'realisasi')];
    isi.push(h('div', { class: 'kartu baris-rps' }, h('div', { class: 'lebar' }, ik('buku'), h('b', null, ' Link RPS: '),
      a.rencana && a.rencana.link ? h('a', { href: a.rencana.link, target: '_blank', rel: 'noopener', class: 'putus' }, a.rencana.link) : h('span', { style: 'color:var(--abu)' }, 'belum diisi')),
      milik ? h('a', { class: 'btn garis kecil no-print', href: '#rencana-' + id }, ik('nilai'), 'Edit RPS') : null));
    const baris = [];
    for (let ke = 1; ke <= target; ke++) {
      const p = byKe[ke]; const r = rencana[ke - 1] || '';
      const links = (p && Array.isArray(p.tautan)) ? p.tautan : [];
      baris.push(h('tr', null, h('td', { class: 'c ke' }, ke),
        h('td', { dir: 'auto', class: 'teks-rr', 'data-l': 'Rencana' }, r || h('span', { class: 'kosong-rr' }, '—')),
        h('td', { class: 'teks-rr', 'data-l': 'Realisasi' }, p ? [
          h('div', { dir: 'auto' }, p.materi || ''),
          p.materi && r && String(p.materi).trim() !== String(r).trim() ? h('span', { class: 'beda-rencana' }, (() => { const i = rencana.findIndex(x => x && String(x).trim() === String(p.materi).trim()); return i >= 0 ? 'Materi RPS pertemuan ' + (i + 1) : 'Di luar RPS'; })()) : null,
          p.kegiatan ? h('div', { dir: 'auto', class: 'keg' }, p.kegiatan) : null,
          links.length ? h('ul', { class: 'link-materi' }, links.map((u, i) => h('li', null, h('a', { href: u, target: '_blank', rel: 'noopener' }, ik('tautan'), 'Link materi ' + (i + 1))))) : null,
          h('small', { class: 'tgl-rr' }, tglUnik(a, p).map(fmtTgl).join(' · '))]
          : milik && rpsLengkap(a) ? h('a', { class: 'no-print', href: '#pertemuan-' + id + '-' + ke }, 'Isi pertemuan ini') : h('span', { class: 'kosong-rr' }, 'Belum terlaksana'))));
    }
    isi.push(h('div', { class: 'kartu' }, h('div', { class: 'scroll' }, h('table', { class: 'tabel-rr' },
      h('thead', null, h('tr', null, h('th', { class: 'c' }, 'Pertemuan'), h('th', null, 'Rencana Pembelajaran'), h('th', null, 'Realisasi Pembelajaran'))),
      h('tbody', null, baris)))));
    return isi;
  }

  function vPantau() {
    if (!bolehPantau()) return tidakDitemukan();
    const semua = daftar('ajar', a => a.tahun_ajaran === per().ta && a.semester === per().sem)
      .sort((a, b) => (namaGuru(a.guru_id) + a.mapel + namaKelas(a.kelas_id)).localeCompare(namaGuru(b.guru_id) + b.mapel + namaKelas(b.kelas_id), 'id'));
    const isi = [kepalaHalaman('Pantau Kehadiran Guru', per().ta + ' ' + per().sem + ' · hanya lihat', '#beranda'),
      h('div', { class: 'pesan info' }, 'Daftar hadir dan RPS semua guru. Data mengikuti yang sudah dikirim guru ke server.')];
    if (!semua.length) return isi.concat(kosong('Belum ada pembagian mengajar', 'Pembagian mengajar diatur Bidang Kurikulum di Panel Admin.'));
    const c = semua.reduce((o, a) => { const x = capaian(a); o.n += x.n; o.t += x.t; if (!rpsLengkap(a)) o.rps++; return o; }, { n: 0, t: 0, rps: 0 });
    isi.push(h('div', { class: 'kartu' }, h('div', { class: 'label-kecil' }, ik('kalender'), 'KETERCAPAIAN ABSENSI SEMUA KELAS'), bilah(c.n, c.t),
      c.rps ? h('p', { class: 'contoh', style: 'margin:8px 0 0' }, c.rps + ' kelas ajar belum melengkapi RPS (daftar hadirnya masih terkunci).') : null));
    return isi.concat(daftarKartuJadwal(semua, true));
  }

  /* Tampilan rekap siap cetak/salin/unduh (dipakai banyak menu) */
  let CETAK = null;
  function tampilCetak(judul, info, head, rows, namaFile, kembali, kolomTeks = 3) { CETAK = { judul, info, head, rows, namaFile, kembali, kolomTeks }; location.hash = '#cetak'; }
  function vCetak() {
    if (!CETAK) return [kepalaHalaman('Rekap', null, '#beranda'), kosong('Tidak ada rekap', 'Buka rekap dari menu lain.')];
    const c = CETAK;
    const kls = (i, td) => i >= c.kolomTeks ? 'c' : i === 0 && td ? 'n' : i === 1 && c.head[1] === 'NIS' ? 'kol-nis' : null;
    const tabel = h('table', null, h('thead', null, h('tr', null, c.head.map((x, i) => h('th', { class: kls(i) }, x)))),
      h('tbody', null, c.rows.map(r => h('tr', null, r.map((x, i) => h('td', { class: kls(i, true) }, x))))));
    return [kepalaHalaman(c.judul, null, c.kembali),
      h('div', { class: 'baris-alat no-print' },
        h('button', { class: 'btn', onclick: cetak }, ik('cetak'), 'Cetak / PDF'),
        h('button', { class: 'btn garis', onclick: () => salinTeks(keTSV([c.head, ...c.rows])) }, ik('salin'), 'Salin ke Excel'),
        h('button', { class: 'btn garis', onclick: () => unduh(amanFile(c.namaFile) + '.csv', keCSV([c.head, ...c.rows]), 'text/csv;charset=utf-8') }, ik('unduh'), 'Unduh CSV')),
      h('div', { class: 'kartu lembar-cetak' + (c.head.length > 8 ? ' cetak-lanskap' : '') }, kop(c.judul.toUpperCase()),
        h('dl', { class: 'info-tabel' }, c.info.map(([k, v]) => [h('dt', null, k), h('dd', null, v)])),
        c.rows.length ? h('div', { class: 'scroll' }, tabel) : h('p', { class: 'kosong' }, 'Belum ada data.'), ttd())];
  }

  /* ================= Rencana Pembelajaran ================= */
  function vRencanaDaftar() {
    const ajar = ajarSaya();
    const isi = [kepalaHalaman('RPS / Rencana Pembelajaran', per().ta + ' ' + per().sem, '#beranda'),
      h('div', { class: 'pesan info' }, 'Isi materi untuk setiap pertemuan. Daftar hadir sebuah kelas baru bisa diisi setelah RPS-nya lengkap.')];
    if (!ajar.length) return isi.concat(tidakAdaAjar());
    isi.push(h('div', { class: 'daftar-ajar' }, ajar.map(a => {
      const m = rpsTerisi(a), ok = rpsLengkap(a);
      return kartuAjar(a, h('div', { style: 'margin-top:14px' }, h('div', { class: 'baris-alat', style: 'margin:0' }, h('div', { class: 'label-kecil lebar' }, ik('buku'), 'Materi terisi'),
          h('span', { class: 'ringkas', style: 'margin:0' }, h('span', { class: ok ? 's-H' : 's-A' }, ok ? 'Lengkap · hadir terbuka' : 'Belum lengkap'))), bilah(Math.min(m, a.target || 16), a.target || 16)),
        [a.rencana && a.rencana.link ? h('a', { class: 'btn garis', href: a.rencana.link, target: '_blank', rel: 'noopener' }, ik('tautan'), 'Buka dokumen') : null,
          h('a', { class: 'btn ungu', href: '#rencana-' + a.id }, ik('nilai'), ok ? 'Lihat / Ubah RPS' : 'Isi RPS')]);
    })));
    return isi;
  }
  function vRencana(id) {
    const a = ambil('ajar', id); if (!a) return tidakDitemukan();
    const r = Object.assign({ link: '', materi: [] }, a.rencana || {});
    const link = h('input', { type: 'url', inputmode: 'url', placeholder: 'https://docs.google.com/…', value: r.link || '' });
    const target = a.target || 16;
    const isian = [];
    for (let i = 0; i < target; i++) {
      const t = h('textarea', { dir: 'auto', rows: 2, placeholder: 'Materi pekan ' + (i + 1), 'aria-label': 'Materi pekan ' + (i + 1) }); t.value = r.materi[i] || '';
      isian.push(t);
    }
    const status = h('div', { class: 'pesan', 'aria-live': 'polite' });
    const segar = () => { const n = isian.filter(t => t.value.trim()).length; status.className = 'pesan ' + (n >= target ? 'info' : 'peringatan'); status.textContent = n >= target ? 'RPS lengkap: ' + n + '/' + target + ' pekan ✓ Daftar hadir terbuka setelah disimpan.' : 'Terisi ' + n + '/' + target + ' pekan. Isi semua ' + target + ' baris materi agar daftar hadir terbuka.';
      isian.forEach(t => t.classList.toggle('kosong-rps', !t.value.trim())); };
    isian.forEach(t => t.addEventListener('input', segar)); segar();
    const tempel = h('textarea', { rows: 4, placeholder: 'Tempel daftar materi dari Word/Excel, satu baris per pertemuan…' });
    const btnTempel = h('button', { class: 'btn garis kecil', type: 'button', onclick: () => {
      const baris = tempel.value.split(/\r?\n/).map(x => x.replace(/^\s*(\d+[.)]|pertemuan\s*\d+\s*[:.-])\s*/i, '').trim()).filter(Boolean);
      if (!baris.length) { toast('Tempel daftar materi dulu.'); tempel.focus(); return; }
      baris.slice(0, target).forEach((x, i) => { isian[i].value = x; });
      tempel.value = ''; segar(); toast(Math.min(baris.length, target) + ' materi dimasukkan' + (baris.length > target ? ' (sisanya melebihi ' + target + ' pertemuan)' : '') + '. Periksa lalu simpan.');
    } }, ik('salin'), 'Masukkan ke pertemuan 1, 2, 3…');
    const btn = h('button', { class: 'btn penuh', onclick: () => {
      const l = link.value.trim();
      if (l && !/^https?:\/\//i.test(l)) { toast('Tautan harus diawali https://'); link.focus(); return; }
      simpan('ajar', Object.assign({}, a, { rencana: { link: l, materi: isian.map(t => t.value.trim()) } }));
      const lengkap = isian.every(t => t.value.trim());
      if (!lengkap) { const k = isian.find(t => !t.value.trim()); if (!confirm('Masih ada ' + isian.filter(t => !t.value.trim()).length + ' pekan yang materinya kosong. Daftar hadir tetap terkunci sampai semua terisi. Simpan dulu sebagai draf?')) { k.focus(); return; } }
      toast(lengkap ? 'RPS lengkap tersimpan. Daftar hadir sudah bisa diisi.' : 'RPS tersimpan (belum lengkap).'); location.hash = lengkap ? '#hadir-' + id : '#rencana';
    } }, ik('cek'), 'Simpan RPS');
    return [kepalaHalaman('RPS / Rencana Pembelajaran', (a.kode ? a.kode + ' - ' : '') + a.mapel + ' · Kelas ' + namaKelas(a.kelas_id), '#rencana'),
      status,
      h('div', { class: 'kartu' }, medan('Tautan Modul Ajar / RPP (opsional)', link, 'Tempel tautan dokumen dari Google Drive atau situs lain.'),
        h('p', { class: 'contoh', style: 'margin:8px 0 12px' }, 'Semester ini ' + target + ' pekan (ditetapkan Bidang Kurikulum), jadi ada ' + target + ' baris materi. Semua baris wajib diisi sebelum daftar hadir terbuka. Saat mengabsen, Bapak/Ibu cukup memilih materi dari daftar ini.'),
        h('div', { class: 'daftar-rps' }, isian.map((t, i) => h('label', { class: 'baris-rps-isi' }, h('span', { class: 'no-rps' }, (i + 1) + '. Materi pekan ' + (i + 1) + ' *'), t))),
        h('details', { class: 'tempel-rps' }, h('summary', null, 'Tempel semua materi sekaligus (dari Word/Excel)'), tempel, h('div', { style: 'margin-top:8px' }, btnTempel)),
        h('div', { class: 'lengket-bawah' }, btn))];
  }

  /* ================= Input Nilai ================= */
  function vNilaiDaftar() {
    const ajar = ajarSaya();
    const isi = [kepalaHalaman('Daftar Nilai · ' + per().ta + ' ' + per().sem, null, '#beranda')];
    if (!ajar.length) return isi.concat(tidakAdaAjar());
    isi.push(h('div', { class: 'daftar-ajar' }, ajar.map(a => {
      const n = nilaiAjar(a.id); const ss = siswaKelas(a.kelas_id);
      const terisi = ss.filter(s => nilaiTotal(a, n, s.id).lengkap).length;
      const p = ss.length ? Math.round(terisi / ss.length * 100) : 0;
      const status = n && n.terbit ? h('span', { class: 'ringkas', style: 'margin:0' }, h('span', { class: 's-H' }, 'Terbit')) : h('span', { class: 'ringkas', style: 'margin:0' }, h('span', { class: 's-I' }, 'Draf'));
      return kartuAjar(a, h('div', { style: 'margin-top:14px' }, h('div', { class: 'baris-alat', style: 'margin:0' }, h('div', { class: 'label-kecil lebar' }, ik('cek'), 'Nilai terisi'), status),
        h('div', { class: 'bilah' }, h('div', { class: 'jalur' }, h('div', { class: 'isi' + (p < 50 ? ' rendah' : ''), style: 'width:' + p + '%' })), h('div', { class: 'teks', style: p < 50 ? 'color:var(--merah)' : '' }, terisi + '/' + ss.length + ' · ' + p + '%'))),
      [h('a', { class: 'btn garis', href: '#komponen-' + a.id }, ik('tugas'), 'Komponen Penilaian'), h('a', { class: 'btn ungu', href: '#nilai-' + a.id }, ik('nilai'), 'Input Nilai')]);
    })));
    return isi;
  }
  function vKomponen(id) {
    const a = ambil('ajar', id); if (!a) return tidakDitemukan();
    const k13 = formatKelas(a.kelas_id) === 'k13';
    const tabelK = ks => h('table', { class: 'tabel-bobot' }, h('thead', null, h('tr', null, h('th', null, 'Komponen'), h('th', { class: 'c' }, 'Kolom'), h('th', { class: 'c' }, 'Bobot'))),
      h('tbody', null, ks.map(k => h('tr', null, h('td', null, h('b', null, k.nama), k.ket ? h('small', { style: 'display:block;color:var(--abu)' }, k.ket) : null), h('td', { class: 'c' }, kolomK(k) + ' kolom'), h('td', { class: 'c' }, angka(Number(k.bobot) || 0, 0) + '%')))));
    if (k13) return [kepalaHalaman('Komponen Penilaian', (a.kode ? a.kode + ' - ' : '') + a.mapel + ' · Kelas ' + namaKelas(a.kelas_id), '#nilai'),
      h('div', { class: 'pesan info' }, h('b', null, 'Kelas ini memakai format Kurikulum 2013. '), 'Format diatur Bidang Kurikulum.'),
      h('div', { class: 'kartu' }, h('table', { class: 'tabel-bobot' }, h('tbody', null,
        [['NH (nilai harian)', 'Per KD berpasangan: 3.1 (C3, pengetahuan) dan 4.1 (C4, keterampilan), dst. Bawaan 6 KD; jumlah KD bisa diubah di halaman nilai.'],
          ['PTS & PAS', 'Penilaian Tengah dan Akhir Semester.'],
          ['NR Pengetahuan', 'Rata-rata nilai 3.x + PTS + PAS yang terisi, dengan predikat dan deskripsi.'],
          ['NR Keterampilan', 'Rata-rata nilai 4.x yang terisi, dengan predikat dan deskripsi.'],
          ['Sikap', 'Diisi predikat sikap, mis. A atau B.'],
          ['KKM', String(a.kkm != null ? a.kkm : 75)]].map(([k, v]) => h('tr', null, h('td', null, h('b', null, k)), h('td', null, v))))),
        h('p', { class: 'contoh', style: 'margin:10px 0 0' }, teksPredikatK13(Number(a.kkm != null ? a.kkm : 75)))),
      h('a', { class: 'btn penuh', href: '#nilai-' + id }, ik('nilai'), 'Input Nilai')];
    if (!bolehKelas()) {
      const ks = a.komponen && a.komponen.length ? a.komponen : KOMPONEN_BAWAAN();
      return [kepalaHalaman('Komponen Penilaian', (a.kode ? a.kode + ' - ' : '') + a.mapel + ' · Kelas ' + namaKelas(a.kelas_id), '#nilai'),
        h('div', { class: 'pesan info' }, h('b', null, DIATUR + '. '), 'Bobot persen tiap komponen dan KKM ditetapkan untuk semua guru ' + a.mapel + '. Bapak/Ibu cukup mengisi nilainya.'),
        h('div', { class: 'kartu' }, tabelK(ks),
          h('table', { class: 'tabel-bobot', style: 'margin-top:8px' }, h('tfoot', null, h('tr', null, h('th', null, 'KKM (batas tuntas)'), h('th', { class: 'c' }, String(a.kkm != null ? a.kkm : 75))))),
          h('p', { class: 'contoh', style: 'margin:10px 0 0' }, teksPredikat(predikatAjar(a)))),
        h('a', { class: 'btn penuh', href: '#nilai-' + id }, ik('nilai'), 'Input Nilai')];
    }
    let ks = JSON.parse(JSON.stringify(a.komponen && a.komponen.length ? a.komponen : KOMPONEN_BAWAAN()));
    const wadah = h('div'); const jumlah = h('div', { class: 'pesan info', 'aria-live': 'polite' });
    const kkm = h('input', { type: 'number', inputmode: 'decimal', min: 0, max: 100, value: a.kkm != null ? a.kkm : 75 });
    function hitung() {
      const t = ks.reduce((n, k) => n + (Number(k.bobot) || 0), 0);
      jumlah.className = 'pesan ' + (Math.abs(t - 100) < 0.001 ? 'info' : 'peringatan');
      jumlah.textContent = 'Total bobot: ' + angka(t, 0) + '%' + (Math.abs(t - 100) < 0.001 ? ' ✓' : ' (harus 100%)');
    }
    function gambar() {
      wadah.replaceChildren(...ks.map((k, i) => h('div', { class: 'kartu', style: 'margin-bottom:12px' },
        h('div', { class: 'baris-alat', style: 'margin-bottom:8px' }, h('b', { class: 'lebar', style: 'color:var(--ungu)' }, (i + 1) + '. ' + (k.nama || 'Komponen baru')),
          h('button', { class: 'tbl-ikon', type: 'button', 'aria-label': 'Hapus komponen', onclick: async () => { if (await tanya('Hapus komponen "' + (k.nama || '') + '"? Nilai yang sudah diisi untuk komponen ini ikut tidak dipakai.')) { ks.splice(i, 1); gambar(); hitung(); } } }, ik('sampah'))),
        h('div', { class: 'dua' },
          medan('Nama komponen', h('input', { value: k.nama, oninput: e => { k.nama = e.target.value; } })),
          medan('Bobot %', h('input', { type: 'number', inputmode: 'decimal', min: 0, max: 100, value: k.bobot, oninput: e => { k.bobot = Number(e.target.value) || 0; hitung(); } }))),
        medan('Jumlah kolom nilai', h('input', { type: 'number', inputmode: 'numeric', min: 1, max: 20, value: kolomK(k), oninput: e => { k.kolom = Math.max(1, Math.min(20, Math.round(Number(e.target.value)) || 1)); } }), 'Mis. Tugas / penilaian harian 6 kolom; nilai komponen = rata-rata kolom yang terisi.'),
        medan('Deskripsi', h('textarea', { rows: 2, value: k.ket || '', oninput: e => { k.ket = e.target.value; } })))));
    }
    gambar(); hitung();
    return [kepalaHalaman('Komponen Penilaian', (a.kode ? a.kode + ' - ' : '') + a.mapel + ' · Kelas ' + namaKelas(a.kelas_id), '#nilai'),
      h('div', { class: 'kartu', style: 'margin-bottom:14px' }, medan('KKM (batas tuntas)', kkm, 'Total nilai di bawah KKM ditandai merah.'),
        h('p', { class: 'contoh', style: 'margin:0' }, teksPredikat(predikatAjar(a)))),
      jumlah, wadah,
      h('button', { class: 'btn garis', onclick: () => { ks.push({ id: 'k' + uuid().slice(0, 8), nama: '', bobot: 0, ket: '' }); gambar(); hitung(); } }, ik('plus'), 'Tambah komponen'),
      h('div', { class: 'lengket-bawah' }, h('button', { class: 'btn penuh', onclick: () => {
        const t = ks.reduce((n, k) => n + (Number(k.bobot) || 0), 0);
        if (ks.some(k => !k.nama.trim())) { toast('Setiap komponen harus diberi nama.'); return; }
        if (Math.abs(t - 100) > 0.001) { toast('Total bobot harus 100%. Sekarang ' + angka(t, 0) + '%.'); return; }
        simpan('ajar', Object.assign({}, a, { komponen: ks.map(k => ({ id: k.id, nama: k.nama.trim(), bobot: Number(k.bobot), kolom: kolomK(k), ket: k.ket || '' })), kkm: Number(kkm.value) || 0 }));
        toast('Komponen penilaian tersimpan'); location.hash = '#nilai-' + id;
      } }, ik('cek'), 'Simpan komponen'))];
  }
  // Deskripsi capaian otomatis dari predikat dan materi RPS (guru tetap bisa mengubahnya).
  const FRASA_P = ['menunjukkan penguasaan yang sangat baik dalam', 'menunjukkan penguasaan yang baik dalam', 'cukup menguasai', 'perlu bimbingan dalam memahami', 'perlu bimbingan intensif dalam memahami'];
  const FRASA_K = ['sangat terampil dalam mempraktikkan', 'terampil dalam mempraktikkan', 'cukup terampil dalam mempraktikkan', 'perlu bimbingan dalam mempraktikkan', 'perlu bimbingan intensif dalam mempraktikkan'];
  function ringkasMateri(a) {
    const diajar = pertemuanAjar(a.id).map(p => String(p.materi || '').trim()).filter(Boolean);
    const m = [...new Set((diajar.length ? diajar : ((a.rencana && a.rencana.materi) || []).slice(0, a.target || 16)).map(x => String(x || '').trim()).filter(Boolean))];
    if (!m.length) return 'pelajaran ' + a.mapel;
    if (m.length === 1) return 'materi ' + m[0];
    const t = m.slice(0, 3);
    return 'materi ' + (m.length > 3 ? t.join(', ') + ', dan materi lainnya' : t.slice(0, -1).join(', ') + ' dan ' + t[t.length - 1]);
  }
  function tingkatNilai(x, ps, kkm) {
    const i = ps.indexOf(predikatNilai(x, ps));
    const t = ps.length > 1 ? Math.round(i * 4 / (ps.length - 1)) : 0;
    return x >= kkm ? Math.min(2, t) : Math.max(3, t);
  }
  const deskripsiOtomatis = (a, x, ps, kkm, ranah) => 'Ananda ' + (ranah === 'k' ? FRASA_K : FRASA_P)[tingkatNilai(x, ps, kkm)] + ' ' + ringkasMateri(a) + '.';
  const tabNilai = {};
  function vNilai(id) {
    let a = ambil('ajar', id); if (!a) return tidakDitemukan();
    if (formatKelas(a.kelas_id) === 'k13') return vNilaiK13(a);
    if (!a.komponen || !a.komponen.length) { if (bolehKelas()) { simpan('ajar', Object.assign({}, a, { komponen: KOMPONEN_BAWAAN() })); return vNilai(id); } a = Object.assign({}, a, { komponen: KOMPONEN_BAWAAN() }); }
    const ss = siswaKelas(a.kelas_id); const ks = a.komponen;
    // Satu ranah (nilai akhir); struktur ranah tetap umum agar mudah diperluas
    const RANAH = [{ kode: 'p', judul: '', ks, desk: '_desk', nilai: 'TOTAL', huruf: 'HURUF' }];
    let n = nilaiAjar(id);
    const kerja = n ? JSON.parse(JSON.stringify(n)) : { ajar_id: id, kelas_id: a.kelas_id, data: {}, terbit: false };
    const terkunci = !!kerja.terbit;
    const kkm = Number(a.kkm != null ? a.kkm : 75);
    const ps = predikatAjar(a);
    let tAuto;
    const ganda = kerja._ganda || []; delete kerja._ganda;
    const tulisNilai = () => {
      clearTimeout(tAuto); tAuto = null; n = simpan('nilai', kerja); kerja.id = n.id;
      ganda.splice(0).forEach(gid => { if (gid !== kerja.id) hapus('nilai', gid); });
    };
    const simpanNilai = () => { clearTimeout(tAuto); tAuto = setTimeout(tulisNilai, 500); };
    // Nilai yang baru diketik jangan hilang saat pindah halaman, sinkron, cetak, atau aplikasi ditutup.
    window.__tunda = () => { if (tAuto) tulisNilai(); };
    const fmt = v => v == null || v === '' ? '' : String(v).replace('.', ',');
    const subKey = (k, j) => k.id + '_' + j;
    // Rata-rata kolom rincian (mis. Tugas 1–6) = nilai komponen; kolom kosong tidak dihitung.
    const rataSub = (d, k) => { const v = []; for (let j = 1; j <= kolomK(k); j++) { const x = d[subKey(k, j)]; if (x != null && x !== '') v.push(Number(x)); } return v.length ? Math.round(v.reduce((p, q) => p + q, 0) / v.length * 100) / 100 : null; };
    const adaSub = (d, k) => Object.keys(d).some(x => x.startsWith(k.id + '_'));
    // Nilai lama (satu kolom) dipindah ke kolom 1 saat komponen kini punya beberapa kolom.
    ss.forEach(s => { const d = kerja.data[s.id]; if (!d) return; RANAH.forEach(r => r.ks.forEach(k => { if (kolomK(k) > 1) { if (!adaSub(d, k) && d[k.id] != null && d[k.id] !== '') d[subKey(k, 1)] = d[k.id]; else if (adaSub(d, k)) { const x = rataSub(d, k); if (x == null) delete d[k.id]; else d[k.id] = x; } } })); });
    const adaRincian = RANAH.some(r => r.ks.some(k => kolomK(k) > 1));
    const tbody = h('tbody');
    ss.forEach((s, i) => {
      const tr = h('tr', null, h('td', { class: 'n' }, i + 1), h('td', { class: 'kol-nis' }, s.nis || '-'), h('td', { class: 'nm-kunci' }, s.nama));
      let c = 0; const segarR = [];
      const segar = () => { let bawah = false; segarR.forEach(f => { if (f()) bawah = true; }); tr.classList.toggle('bawah-kkm', bawah); };
      const isian = (key, label, ubah, cls) => {
        const v = (kerja.data[s.id] || {})[key];
        const cetakV = h('span', { class: 'nilai-cetak' }, fmt(v));
        const j = c++;
        const inp = h('input', { type: 'text', inputmode: 'decimal', class: cls || null, placeholder: cls ? '' : 'Input', 'aria-label': label + ' ' + s.nama, value: fmt(v), disabled: terkunci,
          'data-r': i, 'data-c': j,
          oninput: () => {
            const x = bacaAngka(inp.value);
            if (x !== null && (isNaN(x) || x < 0 || x > 100)) { inp.style.borderColor = 'var(--merah)'; return; }
            inp.style.borderColor = '';
            const d = kerja.data[s.id] = kerja.data[s.id] || {};
            if (x === null) delete d[key]; else d[key] = x;
            cetakV.textContent = fmt(x);
            if (ubah) ubah(d);
            segar(); statistik(); simpanNilai();
          },
          onkeydown: (e) => { if (e.key === 'Enter') { e.preventDefault(); const nx = tbody.querySelector('input[data-r="' + (i + (e.shiftKey ? -1 : 1)) + '"][data-c="' + j + '"]'); if (nx) { nx.focus(); nx.select(); } } } });
        return h('td', null, inp, cetakV);
      };
      RANAH.forEach(r => {
        r.ks.forEach(k => {
          const N = kolomK(k);
          if (N <= 1) { tr.append(isian(k.id, k.nama)); return; }
          const rt = h('td', { class: 'rt' });
          const tampilRt = () => { rt.textContent = fmt((kerja.data[s.id] || {})[k.id]); };
          for (let j = 1; j <= N; j++) tr.append(isian(subKey(k, j), k.nama + ' ' + j, d => { const x = rataSub(d, k); if (x == null) delete d[k.id]; else d[k.id] = x; tampilRt(); }, 'sub'));
          tampilRt(); tr.append(rt);
        });
        const tot = h('td', { class: 'n total' }), hr = h('td', { class: 'huruf' });
        segarR.push(() => {
          const t = hitungRanah(r.ks, kerja.data[s.id] || {});
          tot.textContent = t.ada ? angka(t.total) : '-';
          const pr = t.ada ? predikatNilai(t.total, ps) : null; hr.textContent = pr ? pr.huruf : '-'; hr.title = pr && pr.ket ? pr.ket : '';
          return t.lengkap && t.total < kkm;
        });
        tr.append(tot, hr);
      });
      tbody.append(tr); segar();
    });
    const stat = h('div', { class: 'ringkas', 'aria-live': 'polite' });
    function hitungStat() {
      const tot = ss.map(s => nilaiTotal(a, kerja, s.id)); const lk = tot.filter(t => t.lengkap).map(t => t.total);
      const dist = {}; ps.forEach(p => { dist[p.huruf] = 0; }); lk.forEach(t => dist[huruf(t, ps)]++);
      const ada = ss.filter(s => adaNilai(kerja, s.id)).map(s => nilaiTotal(a, kerja, s.id).total);
      return { tot, lk, dist, rata: ada.length ? ada.reduce((x, y) => x + y, 0) / ada.length : 0, maks: lk.length ? Math.max(...lk) : 0, min: lk.length ? Math.min(...lk) : 0, tuntas: lk.filter(t => t >= kkm).length };
    }
    function statistik() {
      const st = hitungStat();
      stat.replaceChildren(...[h('span', { class: 's-H' }, 'Lengkap ' + st.lk.length + '/' + ss.length), h('span', { class: 's-S' }, 'Rata-rata ' + angka(st.rata)), h('span', { class: 's-T' }, 'Tuntas ' + st.tuntas), h('span', { class: 's-A' }, 'Di bawah KKM ' + (st.lk.length - st.tuntas))].filter(Boolean));
    }
    statistik();
    // Kepala tabel: komponen (bobot) → kolom rincian 1..N + RT
    const tinggi = 1 + (adaRincian ? 1 : 0);
    const bTop = h('tr', null, h('th', { class: 'n', rowspan: tinggi }, 'NO'), h('th', { class: 'kol-nis', rowspan: tinggi }, 'NIS'), h('th', { class: 'nm-kunci', rowspan: tinggi }, 'NAMA'));
    const bKomp = bTop, bSub = adaRincian ? h('tr') : null;
    RANAH.forEach(r => {
      const lebar = r.ks.reduce((t, k) => t + (kolomK(k) > 1 ? kolomK(k) + 1 : 1), 0) + 2;
      const sisa = adaRincian ? 2 : 1;
      r.ks.forEach(k => {
        const N = kolomK(k);
        bKomp.append(h('th', { class: 'c', title: k.ket || '', colspan: N > 1 ? N + 1 : 1, rowspan: N > 1 ? 1 : sisa }, k.nama, h('span', { class: 'bobot' }, angka(k.bobot, 0) + '%')));
        if (N > 1) { for (let j = 1; j <= N; j++) bSub.append(h('th', { class: 'c sub' }, String(j))); bSub.append(h('th', { class: 'c sub', title: 'Rata-rata' }, 'RT')); }
      });
      bKomp.append(h('th', { class: 'n', rowspan: sisa }, r.nilai), h('th', { class: 'c', rowspan: sisa }, r.huruf));
    });
    const tabel = h('table', { class: 'nilai' + (adaRincian ? ' ada-rincian' : '') }, h('thead', null, [bTop, bSub].filter(Boolean)), tbody);
    function dataEkspor() {
      const head = ['No', 'NIS', 'Nama'];
      RANAH.forEach(r => {
        r.ks.forEach(k => { const N = kolomK(k); if (N > 1) for (let j = 1; j <= N; j++) head.push(k.nama + ' ' + j); head.push(k.nama + ' (' + k.bobot + '%)'); });
        head.push('Total', 'Huruf', 'Deskripsi');
      });
      const rows = ss.map((s, i) => {
        const d = kerja.data[s.id] || {}; const row = [i + 1, s.nis || '', s.nama];
        RANAH.forEach(r => {
          r.ks.forEach(k => { const N = kolomK(k); if (N > 1) for (let j = 1; j <= N; j++) row.push(fmt(d[subKey(k, j)])); row.push(fmt(d[k.id])); });
          const t = hitungRanah(r.ks, d); row.push(t.ada ? angka(t.total) : '', t.ada ? huruf(t.total, ps) : '', d[r.desk] || '');
        });
        return row;
      });
      return [head, ...rows];
    }
    function beritaAcara() {
      const st = hitungStat();
      const belum = ss.length - st.lk.length;
      const tutup = lembar('Berita Acara Nilai', [
        h('dl', { class: 'info-tabel' }, [['Mata pelajaran', a.mapel], ['Kelas', namaKelas(a.kelas_id)], ['Format', 'Kurikulum Merdeka'], ['Jumlah santri', ss.length], ['Nilai lengkap', st.lk.length], ['Rata-rata', angka(st.rata)], ['Tertinggi / terendah', angka(st.maks) + ' / ' + angka(st.min)], ['Tuntas (≥ ' + kkm + ')', st.tuntas + ' santri'], ['Sebaran huruf', Object.entries(st.dist).map(([k, v]) => k + ': ' + v).join(' · ')]].filter(Boolean).map(([k, v]) => [h('dt', null, k), h('dd', null, String(v))])),
        belum && !kerja.terbit ? h('div', { class: 'pesan peringatan' }, belum + ' santri belum lengkap nilainya. Nilai kosong dihitung 0.') : null,
        h('p', { class: 'contoh' }, kerja.terbit ? 'Nilai sudah diterbitkan dan dikunci. Buka kunci bila perlu koreksi.' : 'Terbitkan untuk mengunci nilai agar tidak berubah tidak sengaja.')
      ], [
        h('button', { class: 'btn garis kiri', onclick: () => { tutup(); cetak(); } }, ik('cetak'), 'Cetak'),
        h('button', { class: 'btn garis', onclick: () => salinTeks(keTSV(dataEkspor())) }, ik('salin'), 'Salin ke Excel'),
        h('button', { class: 'btn garis', onclick: () => unduh(amanFile('nilai-' + a.mapel + '-' + namaKelas(a.kelas_id)) + '.csv', keCSV(dataEkspor()), 'text/csv;charset=utf-8') }, ik('unduh'), 'CSV'),
        kerja.terbit ? h('button', { class: 'btn emas', onclick: () => { clearTimeout(tAuto); kerja.terbit = false; simpan('nilai', kerja); tutup(); toast('Kunci dibuka. Nilai bisa diubah.'); rute(true); } }, 'Buka kunci')
          : h('button', { class: 'btn', onclick: () => { clearTimeout(tAuto); kerja.terbit = true; simpan('nilai', kerja); tutup(); toast('Nilai diterbitkan & dikunci'); rute(true); } }, ik('cek'), 'Terbitkan')]);
    }
    /* ----- Deskripsi capaian per santri (rapor) ----- */
    const tbDesk = h('tbody');
    const isiDesk = [];
    ss.forEach((s, i) => {
      RANAH.forEach((r, ri) => {
        const d0 = kerja.data[s.id] || {};
        const t = () => hitungRanah(r.ks, kerja.data[s.id] || {});
        const cetakV = h('span', { class: 'nilai-cetak' }, d0[r.desk] || '');
        const nil = h('td', { class: 'n' }), prd = h('td', { class: 'huruf' });
        const segarN = () => { const x = t(); nil.textContent = x.ada ? angka(x.total) : '-'; prd.textContent = x.ada ? huruf(x.total, ps) : '-'; };
        const ta = h('textarea', { rows: 2, disabled: terkunci, 'aria-label': 'Deskripsi ' + s.nama, placeholder: 'Tulis deskripsi capaian, atau klik "Isi otomatis"', value: d0[r.desk] || '',
          oninput: () => { const d = kerja.data[s.id] = kerja.data[s.id] || {}; const v = ta.value; if (v.trim()) d[r.desk] = v; else delete d[r.desk]; cetakV.textContent = v; simpanNilai(); } });
        isiDesk.push({ s, r, ta, cetakV, t, segarN });
        segarN();
        tbDesk.append(h('tr', null,
          ri === 0 ? [h('td', { class: 'n', rowspan: RANAH.length }, i + 1), h('td', { class: 'nm-kunci', rowspan: RANAH.length }, s.nama)] : null,
          nil, prd, h('td', { class: 'desk' }, ta, cetakV)));
      });
    });
    function isiOtomatis(semua) {
      let jml = 0;
      isiDesk.forEach(x => {
        const v = x.t(); if (!v.ada) return;
        if (!semua && x.ta.value.trim()) return;
        const teks = deskripsiOtomatis(a, v.total, ps, kkm, x.r.kode);
        x.ta.value = teks; x.cetakV.textContent = teks;
        const d = kerja.data[x.s.id] = kerja.data[x.s.id] || {}; d[x.r.desk] = teks; jml++;
      });
      if (jml) { simpanNilai(); toast(jml + ' deskripsi diisi otomatis. Periksa dan sesuaikan bila perlu.'); } else toast(semua ? 'Belum ada santri yang punya nilai.' : 'Tidak ada deskripsi kosong yang bisa diisi (santri perlu punya nilai dulu).');
    }
    const lembarDesk = h('div', { class: 'kartu lembar-cetak' }, kop('DESKRIPSI CAPAIAN KOMPETENSI'),
      h('h2', { class: 'judul-cetak', style: 'text-align:center;margin:0 0 12px;font-size:20px' }, 'DESKRIPSI CAPAIAN KOMPETENSI'),
      h('dl', { class: 'info-tabel' }, [['Mata pelajaran', (a.kode ? a.kode + ' - ' : '') + a.mapel], ['Tahun ajaran', a.tahun_ajaran + ' ' + a.semester], ['Kelas', namaKelas(a.kelas_id)], ['Guru', namaGuru(a.guru_id)], ['Format', 'Kurikulum Merdeka'], ['KKM', String(kkm)]].map(([k, v]) => [h('dt', null, k), h('dd', null, v)])),
      terkunci ? null : h('div', { class: 'baris-alat no-print', style: 'margin:0 0 10px' },
        h('button', { class: 'btn garis', type: 'button', onclick: () => isiOtomatis(false) }, ik('cek'), 'Isi otomatis yang kosong'),
        h('button', { class: 'btn garis', type: 'button', onclick: async () => { if (await tanya('Tulis ulang SEMUA deskripsi dari nilai dan materi RPS? Deskripsi yang sudah diketik akan diganti.', 'Ya, tulis ulang', false)) isiOtomatis(true); } }, 'Tulis ulang semua'),
        h('span', { class: 'contoh', style: 'margin:0' }, 'Kalimat otomatis disusun dari predikat nilai dan materi RPS; silakan disunting.')),
      ss.length ? h('div', { class: 'scroll' }, h('table', { class: 'tabel-desk' },
        h('thead', null, h('tr', null, h('th', { class: 'n' }, 'NO'), h('th', { class: 'nm-kunci' }, 'NAMA'), h('th', { class: 'n' }, 'NILAI'), h('th', { class: 'c' }, 'HURUF'), h('th', null, 'DESKRIPSI'))), tbDesk))
        : h('div', { class: 'kosong' }, h('b', null, 'Kelas ini belum punya santri')),
      ttd());
    const jadwalT = (a.jadwal || []).map(j => HARI_KE[j.hari].toUpperCase() + ' (' + (j.mulai || '') + (j.selesai ? '-' + j.selesai : '') + ')' + (j.ruang ? ' / ' + j.ruang : '')).join('; ') || '-';
    const lembarNilai = h('div', { class: 'kartu lembar-cetak cetak-lanskap' }, kop('DAFTAR NILAI'),
      h('h2', { class: 'judul-cetak', style: 'text-align:center;margin:0 0 12px;font-size:20px' }, 'DAFTAR NILAI'),
      h('dl', { class: 'info-tabel' }, [['Mata pelajaran', (a.kode ? a.kode + ' - ' : '') + a.mapel], ['Tahun ajaran', a.tahun_ajaran + ' ' + a.semester], ['Kelas', namaKelas(a.kelas_id)], ['Guru', namaGuru(a.guru_id)], ['Hari (jam) / ruang', jadwalT], ['KKM', String(kkm)]].map(([k, v]) => [h('dt', null, k), h('dd', null, v)])),
      h('div', { class: 'no-print' }, stat),
      adaRincian ? h('p', { class: 'contoh no-print', style: 'margin:0 0 8px' }, 'Kolom 1, 2, 3, … = nilai tiap tugas / penilaian harian. RT = rata-rata kolom yang terisi, dipakai sebagai nilai komponen.') : null,
      ss.length ? h('div', { class: 'scroll' }, tabel) : h('div', { class: 'kosong' }, h('b', null, 'Kelas ini belum punya santri'), bolehSantri(a.kelas_id) ? h('a', { class: 'btn', href: '#kelas-' + a.kelas_id }, 'Tambah santri') : h('div', null, 'Minta admin atau wali kelas mengisi daftar santri.')),
      ttd());
    // Tab: Nilai | Deskripsi (yang tampil = yang dicetak)
    const tombolTab = {};
    const pilihTab = t => {
      tabNilai[id] = t;
      lembarNilai.style.display = t === 'nilai' ? '' : 'none'; lembarDesk.style.display = t === 'deskripsi' ? '' : 'none';
      Object.entries(tombolTab).forEach(([k, b]) => { b.classList.toggle('aktif', k === t); b.setAttribute('aria-selected', String(k === t)); });
      if (t === 'deskripsi') isiDesk.forEach(x => x.segarN());
    };
    const tabs = h('div', { class: 'tab-ajar no-print', role: 'tablist', 'aria-label': 'Nilai atau deskripsi' },
      tombolTab.nilai = h('button', { type: 'button', role: 'tab', onclick: () => pilihTab('nilai') }, ik('nilai'), 'Nilai'),
      tombolTab.deskripsi = h('button', { type: 'button', role: 'tab', onclick: () => pilihTab('deskripsi') }, ik('tugas'), 'Deskripsi capaian'));
    pilihTab(tabNilai[id] || 'nilai');
    return [kepalaHalaman('Daftar Nilai · ' + a.mapel, 'Kelas ' + namaKelas(a.kelas_id) + ' · Kurikulum Merdeka', '#nilai'),
      h('div', { class: 'baris-alat no-print' }, h('button', { class: 'btn garis', onclick: beritaAcara, style: 'border-color:var(--ungu);color:var(--ungu)' }, ik('cetak'), 'Berita Acara / Terbitkan'),
        h('a', { class: 'btn garis', href: '#komponen-' + id }, ik('tugas'), 'Komponen'),
        terkunci ? h('span', { class: 'ringkas', style: 'margin:0' }, h('span', { class: 's-H' }, 'Terbit · terkunci')) : h('span', { class: 'contoh', style: 'margin:0' }, 'Tersimpan otomatis saat diketik. Enter = turun ke santri berikutnya.')),
      tabs, lembarNilai, lembarDesk];
  }

  /* ===== Nilai format Kurikulum 2013 (model rekap nilai sekolah) =====
   * NH per KD berpasangan: 3.1 (C3, pengetahuan) & 4.1 (C4, keterampilan) … 3.n & 4.n, lalu PTS, PAS, SIKAP.
   * NR pengetahuan = rata-rata 3.x + PTS + PAS yang terisi; NR keterampilan = rata-rata 4.x yang terisi.
   * Predikat dari KKM (interval (100-KKM)/3): A > KKM+2i-0,5 · B > KKM+i-1 · C ≥ KKM · D > 55 · E.
   * Deskripsi = template per predikat (data._tpl {p:{A..D}, k:{A..D}}) kecuali guru menulis khusus santri (_desk/_deskK).
   * ag_nilai.data: {sid: {c3_1..c3_n, c4_1..c4_n, c3_pts, c3_pas, sikap, _desk, _deskK}, _kd: n, _tpl: {...}}
   * (awalan c3_/c4_ agar tidak bertabrakan dengan id komponen Kurikulum Merdeka k1, k2, … bila format kelas diganti) */
  const K13_KD = 6;
  const jmlKd = n => { const x = Math.round(Number(n && n.data && n.data._kd)); return x >= 1 && x <= 12 ? x : K13_KD; };
  function nilaiK13(d, nKd) {
    const r = keys => { const v = keys.map(k => d[k]).filter(x => x != null && x !== '').map(Number); return { total: v.length ? v.reduce((p, q) => p + q, 0) / v.length : 0, ada: v.length > 0, lengkap: v.length === keys.length }; };
    const kd = Array.from({ length: nKd }, (_, i) => i + 1);
    return { p: r(kd.map(i => 'c3_' + i).concat('c3_pts', 'c3_pas')), k: r(kd.map(i => 'c4_' + i)) };
  }
  const predikatK13 = (x, kkm) => { const i = (100 - kkm) / 3; return x <= 55 ? 'E' : x < kkm ? 'D' : x <= kkm + i - 1 ? 'C' : x <= kkm + 2 * i - 0.5 ? 'B' : 'A'; };
  const teksPredikatK13 = kkm => { const i = (100 - kkm) / 3, f = x => angka(x, x % 1 ? 1 : 0); return 'Predikat K13 (KKM ' + kkm + '): A > ' + f(kkm + 2 * i - 0.5) + ' · B > ' + f(kkm + i - 1) + ' · C ≥ ' + kkm + ' · D > 55 · E ≤ 55'; };
  const AWAL_TPL = { p: { A: 'Murid memahami dengan sangat baik dalam', B: 'Murid memahami dengan baik dalam', C: 'Murid cukup memahami dalam', D: 'Murid kurang memahami dalam' },
    k: { A: 'Murid mampu dengan sangat baik dalam', B: 'Murid mampu dengan baik dalam', C: 'Murid cukup mampu dalam', D: 'Murid kurang mampu dalam' } };
  const tabNilaiK13 = {};
  // Judul NR menaungi 4 kolom di layar dan 6 saat dicetak (kolom deskripsi hanya tampil di kertas)
  const lebarNr = cetakan => document.querySelectorAll('table.nilai-k13 th.nr').forEach(th => { th.colSpan = cetakan ? 6 : 4; });
  window.addEventListener('beforeprint', () => lebarNr(true));
  window.addEventListener('afterprint', () => lebarNr(false));
  function vNilaiK13(a) {
    const id = a.id, ss = siswaKelas(a.kelas_id);
    let n = nilaiAjar(id);
    const kerja = n ? JSON.parse(JSON.stringify(n)) : { ajar_id: id, kelas_id: a.kelas_id, data: {}, terbit: false };
    const terkunci = !!kerja.terbit;
    const kkm = Number(a.kkm != null ? a.kkm : 75);
    const nKd = jmlKd(kerja);
    const tpl = kerja.data._tpl = Object.assign({ p: {}, k: {} }, kerja.data._tpl || {});
    let tAuto;
    const ganda = kerja._ganda || []; delete kerja._ganda;
    const tulisNilai = () => { clearTimeout(tAuto); tAuto = null; n = simpan('nilai', kerja); kerja.id = n.id; ganda.splice(0).forEach(gid => { if (gid !== kerja.id) hapus('nilai', gid); }); };
    const simpanNilai = () => { clearTimeout(tAuto); tAuto = setTimeout(tulisNilai, 500); };
    window.__tunda = () => { if (tAuto) tulisNilai(); };
    const fmt = v => v == null || v === '' ? '' : String(v).replace('.', ',');
    const ds = sid => kerja.data[sid] || {};
    const hasil = sid => nilaiK13(ds(sid), nKd);
    const huruf13 = r => r.ada ? predikatK13(r.total, kkm) : '';
    // Deskripsi tampil = tulisan khusus santri, atau template predikatnya (E memakai template D)
    const deskTpl = (ranah, pr) => pr ? (tpl[ranah][pr === 'E' ? 'D' : pr] || '') : '';
    const deskSantri = (sid, ranah) => { const d = ds(sid), r = hasil(sid)[ranah]; return d[ranah === 'p' ? '_desk' : '_deskK'] || deskTpl(ranah, huruf13(r)); };
    const segarSemua = [];
    const segarTotal = () => { segarSemua.forEach(f => f()); statistik(); };
    // ----- Tabel nilai -----
    const tbody = h('tbody');
    const kolomNilai = []; for (let i = 1; i <= nKd; i++) kolomNilai.push(['c3_' + i, '3.' + i], ['c4_' + i, '4.' + i]);
    kolomNilai.push(['c3_pts', 'PTS'], ['c3_pas', 'PAS']);
    ss.forEach((s, i) => {
      const tr = h('tr', null, h('td', { class: 'n' }, i + 1), h('td', { class: 'kol-nis' }, s.nis || '-'), h('td', { class: 'nm-kunci' }, s.nama));
      kolomNilai.forEach(([key, label], j) => {
        const v = ds(s.id)[key];
        const cetakV = h('span', { class: 'nilai-cetak' }, fmt(v));
        const inp = h('input', { type: 'text', inputmode: 'decimal', class: /pts|pas/.test(key) ? null : 'sub', 'aria-label': label + ' ' + s.nama, value: fmt(v), disabled: terkunci, 'data-r': i, 'data-c': j,
          oninput: () => {
            const x = bacaAngka(inp.value);
            if (x !== null && (isNaN(x) || x < 0 || x > 100)) { inp.style.borderColor = 'var(--merah)'; return; }
            inp.style.borderColor = '';
            const d = kerja.data[s.id] = kerja.data[s.id] || {};
            if (x === null) delete d[key]; else d[key] = x;
            cetakV.textContent = fmt(x); segar(); statistik(); simpanNilai();
          },
          onkeydown: e => { if (e.key === 'Enter') { e.preventDefault(); const nx = tbody.querySelector('input[data-r="' + (i + (e.shiftKey ? -1 : 1)) + '"][data-c="' + j + '"]'); if (nx) { nx.focus(); nx.select(); } } } });
        tr.append(h('td', { class: key.startsWith('c4_') ? 'c4' : null }, inp, cetakV));
      });
      const sel = {}; ['p', 'k'].forEach(r => { sel[r] = { n: h('td', { class: 'n total' }), h: h('td', { class: 'huruf' }), d: h('td', { class: 'desk-cetak hanya-cetak' }) }; tr.append(sel[r].n, sel[r].h, sel[r].d); });
      const vSikap = ds(s.id).sikap || '';
      const cetakS = h('span', { class: 'nilai-cetak' }, vSikap);
      const iSikap = h('input', { type: 'text', class: 'sikap', maxlength: 20, placeholder: 'A/B', 'aria-label': 'Sikap ' + s.nama, value: vSikap, disabled: terkunci,
        oninput: () => { const d = kerja.data[s.id] = kerja.data[s.id] || {}; const t = iSikap.value.trim(); if (t) d.sikap = t; else delete d.sikap; cetakS.textContent = t; simpanNilai(); } });
      tr.append(h('td', null, iSikap, cetakS));
      function segar() {
        const x = hasil(s.id); let bawah = false;
        ['p', 'k'].forEach(r => { const v = x[r]; sel[r].n.textContent = v.ada ? angka(v.total) : '-'; sel[r].h.textContent = v.ada ? huruf13(v) : '-'; sel[r].d.textContent = deskSantri(s.id, r); if (v.ada && v.total < kkm) bawah = true; });
        tr.classList.toggle('bawah-kkm', bawah);
      }
      segarSemua.push(segar); segar();
      tbody.append(tr);
    });
    const kepala1 = h('tr', null, h('th', { class: 'n', rowspan: 3 }, 'NO'), h('th', { class: 'kol-nis', rowspan: 3 }, 'NIS'), h('th', { class: 'nm-kunci', rowspan: 3 }, 'NAMA'),
      h('th', { class: 'c', colspan: nKd * 2 }, 'NH'), h('th', { class: 'c', rowspan: 3 }, 'PTS'), h('th', { class: 'c', rowspan: 3 }, 'PAS'),
      h('th', { class: 'c nr', colspan: 4 }, 'NR'), h('th', { class: 'c', rowspan: 3 }, 'SIKAP'));
    const kepala2 = h('tr'), kepala3 = h('tr');
    for (let i = 1; i <= nKd; i++) { kepala2.append(h('th', { class: 'c sub' }, '3.' + i), h('th', { class: 'c sub c4' }, '4.' + i)); kepala3.append(h('th', { class: 'c sub' }, 'C3'), h('th', { class: 'c sub c4' }, 'C4')); }
    ['p', 'k'].forEach(r => {
      kepala2.append(h('th', { class: 'c', colspan: 2 }, r === 'p' ? 'PENGETAHUAN (C3)' : 'KETERAMPILAN (C4)'), h('th', { class: 'c hanya-cetak', rowspan: 2 }, 'DESKRIPSI'));
      kepala3.append(h('th', { class: 'c sub' }, 'ANGKA'), h('th', { class: 'c sub' }, 'PREDIKAT'));
    });
    const tabel = h('table', { class: 'nilai nilai-k13' }, h('thead', null, kepala1, kepala2, kepala3), tbody);
    const stat = h('div', { class: 'ringkas', 'aria-live': 'polite' });
    function hitungStat() {
      const xs = ss.map(s => hasil(s.id));
      const p = xs.filter(x => x.p.ada).map(x => x.p.total), k = xs.filter(x => x.k.ada).map(x => x.k.total);
      const rata = v => v.length ? v.reduce((q, w) => q + w, 0) / v.length : 0;
      const lengkap = xs.filter(x => x.p.lengkap && x.k.lengkap).length;
      const tuntas = xs.filter(x => x.p.ada && x.k.ada && x.p.total >= kkm && x.k.total >= kkm).length;
      const bawah = xs.filter(x => (x.p.ada && x.p.total < kkm) || (x.k.ada && x.k.total < kkm)).length;
      const dist = { A: 0, B: 0, C: 0, D: 0, E: 0 }; p.forEach(t => dist[predikatK13(t, kkm)]++);
      return { lengkap, tuntas, bawah, rataP: rata(p), rataK: rata(k), maks: p.length ? Math.max(...p) : 0, min: p.length ? Math.min(...p) : 0, dist };
    }
    function statistik() {
      const st = hitungStat();
      stat.replaceChildren(h('span', { class: 's-H' }, 'Lengkap ' + st.lengkap + '/' + ss.length), h('span', { class: 's-S' }, 'Rata-rata pengetahuan ' + angka(st.rataP)), h('span', { class: 's-S' }, 'Rata-rata keterampilan ' + angka(st.rataK)), h('span', { class: 's-T' }, 'Tuntas ' + st.tuntas), h('span', { class: 's-A' }, 'Di bawah KKM ' + st.bawah));
    }
    statistik();
    function dataEkspor() {
      const head = ['No', 'NIS', 'Nama', ...kolomNilai.map(x => x[1]), 'NR Pengetahuan', 'Predikat Pengetahuan', 'Deskripsi Pengetahuan', 'NR Keterampilan', 'Predikat Keterampilan', 'Deskripsi Keterampilan', 'Sikap'];
      const rows = ss.map((s, i) => { const d = ds(s.id), x = hasil(s.id); return [i + 1, s.nis || '', s.nama, ...kolomNilai.map(([k]) => fmt(d[k])), x.p.ada ? angka(x.p.total) : '', huruf13(x.p), deskSantri(s.id, 'p'), x.k.ada ? angka(x.k.total) : '', huruf13(x.k), deskSantri(s.id, 'k'), d.sikap || '']; });
      return [head, ...rows];
    }
    function beritaAcara() {
      const st = hitungStat();
      const belum = ss.length - st.lengkap;
      const tutup = lembar('Berita Acara Nilai', [
        h('dl', { class: 'info-tabel' }, [['Mata pelajaran', a.mapel], ['Kelas', namaKelas(a.kelas_id)], ['Format', 'Kurikulum 2013'], ['Jumlah santri', ss.length], ['Nilai lengkap', st.lengkap], ['Rata-rata pengetahuan', angka(st.rataP)], ['Rata-rata keterampilan', angka(st.rataK)], ['Tertinggi / terendah (pengetahuan)', angka(st.maks) + ' / ' + angka(st.min)], ['Tuntas (≥ ' + kkm + ')', st.tuntas + ' santri'], ['Sebaran predikat pengetahuan', Object.entries(st.dist).map(([k, v]) => k + ': ' + v).join(' · ')]].map(([k, v]) => [h('dt', null, k), h('dd', null, String(v))])),
        belum && !kerja.terbit ? h('div', { class: 'pesan peringatan' }, belum + ' santri belum lengkap nilainya. NR dihitung dari kolom yang terisi.') : null,
        h('p', { class: 'contoh' }, kerja.terbit ? 'Nilai sudah diterbitkan dan dikunci. Buka kunci bila perlu koreksi.' : 'Terbitkan untuk mengunci nilai agar tidak berubah tidak sengaja.')
      ], [
        h('button', { class: 'btn garis kiri', onclick: () => { tutup(); cetak(); } }, ik('cetak'), 'Cetak'),
        h('button', { class: 'btn garis', onclick: () => salinTeks(keTSV(dataEkspor())) }, ik('salin'), 'Salin ke Excel'),
        h('button', { class: 'btn garis', onclick: () => unduh(amanFile('nilai-' + a.mapel + '-' + namaKelas(a.kelas_id)) + '.csv', keCSV(dataEkspor()), 'text/csv;charset=utf-8') }, ik('unduh'), 'CSV'),
        kerja.terbit ? h('button', { class: 'btn emas', onclick: () => { clearTimeout(tAuto); kerja.terbit = false; simpan('nilai', kerja); tutup(); toast('Kunci dibuka. Nilai bisa diubah.'); rute(true); } }, 'Buka kunci')
          : h('button', { class: 'btn', onclick: () => { clearTimeout(tAuto); kerja.terbit = true; simpan('nilai', kerja); tutup(); toast('Nilai diterbitkan & dikunci'); rute(true); } }, ik('cek'), 'Terbitkan')]);
    }
    const ubahKd = async d => {
      const baru = nKd + d; if (baru < 1 || baru > 12) return;
      if (d < 0 && ss.some(s => { const x = ds(s.id); return ['c3_' + nKd, 'c4_' + nKd].some(k => x[k] != null && x[k] !== ''); })
        && !(await tanya('KD 3.' + nKd + ' / 4.' + nKd + ' sudah berisi nilai. Kurangi KD? Nilainya tidak ikut dihitung (tetap tersimpan).', 'Ya, kurangi', false))) return;
      kerja.data._kd = baru; tulisNilai(); rute(true);
    };
    const smt = /genap/i.test(a.semester || '') ? 2 : 1;
    const info = [['Mata pelajaran', (a.kode ? a.kode + ' - ' : '') + a.mapel], ['Kelas / Smt', namaKelas(a.kelas_id) + ' / ' + smt], ['KKM', String(kkm)], ['Guru', namaGuru(a.guru_id)]];
    const judulRekap = [h('h2', { class: 'judul-cetak', style: 'text-align:center;margin:0;font-size:20px' }, 'REKAPITULASI NILAI SEMESTER ' + String(a.semester || '').toUpperCase()),
      h('p', { class: 'judul-cetak', style: 'text-align:center;margin:2px 0 12px;font-weight:700' }, 'TAHUN PELAJARAN ' + a.tahun_ajaran)];
    const lembarNilai = h('div', { class: 'kartu lembar-cetak cetak-lanskap' }, kop('REKAPITULASI NILAI'), judulRekap,
      h('dl', { class: 'info-tabel' }, info.map(([k, v]) => [h('dt', null, k), h('dd', null, v)])),
      h('div', { class: 'no-print' }, stat),
      h('div', { class: 'baris-alat no-print', style: 'margin:0 0 8px' },
        h('span', { class: 'contoh', style: 'margin:0' }, 'NH per KD: 3.x = pengetahuan (C3), 4.x = keterampilan (C4). NR pengetahuan = rata-rata 3.x + PTS + PAS; NR keterampilan = rata-rata 4.x (kolom kosong tidak dihitung).'),
        terkunci ? null : h('span', { class: 'kd-atur' }, 'Jumlah KD ', h('button', { class: 'tbl-ikon', type: 'button', 'aria-label': 'Kurangi KD', disabled: nKd <= 1, onclick: () => ubahKd(-1) }, '−'), h('b', null, String(nKd)), h('button', { class: 'tbl-ikon', type: 'button', 'aria-label': 'Tambah KD', disabled: nKd >= 12, onclick: () => ubahKd(1) }, '+'))),
      ss.length ? h('div', { class: 'scroll' }, tabel) : h('div', { class: 'kosong' }, h('b', null, 'Kelas ini belum punya santri'), bolehSantri(a.kelas_id) ? h('a', { class: 'btn', href: '#kelas-' + a.kelas_id }, 'Tambah santri') : h('div', null, 'Minta admin atau wali kelas mengisi daftar santri.')),
      h('p', { class: 'contoh', style: 'margin:8px 0 0' }, teksPredikatK13(kkm)),
      ttd());
    // ----- Tab deskripsi: template per predikat + tulisan khusus santri -----
    const isiTpl = (ranah, pr) => {
      const ta = h('textarea', { rows: 2, disabled: terkunci, 'aria-label': 'Template ' + (ranah === 'p' ? 'pengetahuan ' : 'keterampilan ') + pr, placeholder: AWAL_TPL[ranah][pr] + ' …', value: tpl[ranah][pr] || '',
        oninput: () => { const t = ta.value; if (t.trim()) tpl[ranah][pr] = t; else delete tpl[ranah][pr]; simpanNilai(); segarTotal(); segarDesk(); } });
      return ta;
    };
    const kotakTpl = {};
    const panelTpl = h('div', { class: 'kartu no-print', style: 'margin-bottom:14px' },
      h('div', { class: 'label-kecil' }, ik('tugas'), 'TEMPLATE DESKRIPSI PER PREDIKAT'),
      h('p', { class: 'contoh', style: 'margin:6px 0 10px' }, 'Tulis satu kalimat untuk tiap predikat. Deskripsi santri otomatis mengikuti predikatnya (E memakai kalimat D). Bila perlu kalimat khusus untuk satu santri, ketik di kolom santri itu di bawah.'),
      ['p', 'k'].map(r => h('div', { class: 'tpl-grup' }, h('b', null, r === 'p' ? 'Pengetahuan (C3)' : 'Keterampilan (C4)'),
        ['A', 'B', 'C', 'D'].map(pr => h('label', { class: 'tpl-baris' }, h('span', { class: 'huruf' }, pr), kotakTpl[r + pr] = isiTpl(r, pr))))),
      terkunci ? null : h('button', { class: 'btn garis', type: 'button', onclick: () => {
        const m = ringkasMateri(a); let jml = 0;
        ['p', 'k'].forEach(r => ['A', 'B', 'C', 'D'].forEach(pr => { if (!String(tpl[r][pr] || '').trim()) { tpl[r][pr] = AWAL_TPL[r][pr] + ' ' + m + '.'; kotakTpl[r + pr].value = tpl[r][pr]; jml++; } }));
        if (!jml) return toast('Semua template sudah terisi.');
        simpanNilai(); segarTotal(); segarDesk(); toast(jml + ' template diisi dari materi RPS. Sesuaikan kalimatnya bila perlu.');
      } }, ik('cek'), 'Isi template kosong dari materi RPS'));
    const tbDesk = h('tbody'); const segarD = [];
    ss.forEach((s, i) => ['p', 'k'].forEach((r, ri) => {
      const key = r === 'p' ? '_desk' : '_deskK';
      const nil = h('td', { class: 'n' }), prd = h('td', { class: 'huruf' });
      const cetakV = h('span', { class: 'nilai-cetak' });
      const ta = h('textarea', { rows: 2, disabled: terkunci, 'aria-label': 'Deskripsi ' + (r === 'p' ? 'pengetahuan ' : 'keterampilan ') + s.nama, value: ds(s.id)[key] || '',
        oninput: () => { const d = kerja.data[s.id] = kerja.data[s.id] || {}; if (ta.value.trim()) d[key] = ta.value; else delete d[key]; simpanNilai(); segar(); segarTotal(); } });
      function segar() { const x = hasil(s.id)[r], pr = huruf13(x); nil.textContent = x.ada ? angka(x.total) : '-'; prd.textContent = pr || '-'; ta.placeholder = deskTpl(r, pr) || (x.ada ? 'Isi template predikat ' + pr + ' di atas, atau tulis di sini' : 'Belum ada nilai'); cetakV.textContent = deskSantri(s.id, r); }
      segarD.push(segar); segar();
      tbDesk.append(h('tr', null, ri === 0 ? [h('td', { class: 'n', rowspan: 2 }, i + 1), h('td', { class: 'nm-kunci', rowspan: 2 }, s.nama)] : null,
        h('td', { class: 'ranah-desk' }, r === 'p' ? 'Pengetahuan' : 'Keterampilan'), nil, prd, h('td', { class: 'desk' }, ta, cetakV)));
    }));
    function segarDesk() { segarD.forEach(f => f()); }
    const lembarDesk = h('div', null, panelTpl, h('div', { class: 'kartu lembar-cetak' }, kop('DESKRIPSI CAPAIAN KOMPETENSI'),
      h('h2', { class: 'judul-cetak', style: 'text-align:center;margin:0 0 12px;font-size:20px' }, 'DESKRIPSI CAPAIAN KOMPETENSI'),
      h('dl', { class: 'info-tabel' }, info.map(([k, v]) => [h('dt', null, k), h('dd', null, v)])),
      ss.length ? h('div', { class: 'scroll' }, h('table', { class: 'tabel-desk' },
        h('thead', null, h('tr', null, h('th', { class: 'n' }, 'NO'), h('th', { class: 'nm-kunci' }, 'NAMA'), h('th', null, 'ASPEK'), h('th', { class: 'n' }, 'ANGKA'), h('th', { class: 'c' }, 'PREDIKAT'), h('th', null, 'DESKRIPSI (kosong = ikut template)'))), tbDesk))
        : h('div', { class: 'kosong' }, h('b', null, 'Kelas ini belum punya santri')),
      ttd()));
    const tombolTab = {};
    const pilihTab = t => {
      tabNilaiK13[id] = t;
      lembarNilai.style.display = t === 'nilai' ? '' : 'none'; lembarDesk.style.display = t === 'deskripsi' ? '' : 'none';
      Object.entries(tombolTab).forEach(([k, b]) => b.setAttribute('aria-selected', String(k === t)));
      if (t === 'deskripsi') segarDesk(); else segarTotal();
    };
    const tabs = h('div', { class: 'tab-ajar no-print', role: 'tablist', 'aria-label': 'Nilai atau deskripsi' },
      tombolTab.nilai = h('button', { type: 'button', role: 'tab', onclick: () => pilihTab('nilai') }, ik('nilai'), 'Rekap nilai'),
      tombolTab.deskripsi = h('button', { type: 'button', role: 'tab', onclick: () => pilihTab('deskripsi') }, ik('tugas'), 'Deskripsi'));
    pilihTab(tabNilaiK13[id] || 'nilai');
    return [kepalaHalaman('Daftar Nilai · ' + a.mapel, 'Kelas ' + namaKelas(a.kelas_id) + ' · Kurikulum 2013', '#nilai'),
      h('div', { class: 'baris-alat no-print' }, h('button', { class: 'btn garis', onclick: beritaAcara, style: 'border-color:var(--ungu);color:var(--ungu)' }, ik('cetak'), 'Berita Acara / Terbitkan'),
        terkunci ? h('span', { class: 'ringkas', style: 'margin:0' }, h('span', { class: 's-H' }, 'Terbit · terkunci')) : h('span', { class: 'contoh', style: 'margin:0' }, 'Tersimpan otomatis saat diketik. Enter = turun ke santri berikutnya.')),
      tabs, lembarNilai, lembarDesk];
  }

  /* ================= Ujian Online (masuk otomatis dengan akun Portal Guru) ================= */
  const UJIAN_URL = 'https://ujian-online-pg.netlify.app/admin';
  // Lapisan "Membuka Ujian Online…" di atas halaman yang sedang tampil (tanpa singgah di halaman lain)
  let elMembuka = null;
  function tandaMembuka(on) {
    if (!on) { if (elMembuka) elMembuka.remove(); elMembuka = null; return; }
    if (elMembuka) return;
    elMembuka = h('div', { class: 'membuka-ujian', role: 'status', 'aria-live': 'polite' }, h('div', { class: 'membuka-kotak' }, h('span', { class: 'membuka-putar' }), 'Membuka Ujian Online…'));
    document.body.append(elMembuka);
  }
  async function bukaUjian(tbl) {
    if (S.mode !== 'online' || !S.sb) { toast('Ujian Online hanya bisa dibuka dengan akun sekolah.'); return false; }
    if (tanpaInternet()) { toast('Tidak ada koneksi internet. Ujian Online perlu internet.'); return false; }
    if (tbl) tbl.disabled = true;
    try {
      let ses = null;
      try { const { data } = await batasWaktu(S.sb.auth.getSession(), 10000); ses = data && data.session; } catch (e) { /* abaikan */ }
      // Token hampir habis → perbarui dulu agar web ujian menerima sesi yang masih berlaku
      if (ses && ses.expires_at && ses.expires_at * 1000 - Date.now() < 120000) {
        try { const { data } = await batasWaktu(S.sb.auth.refreshSession(), 10000); ses = (data && data.session) || ses; } catch (e) { /* abaikan */ }
      }
      if (!ses || !ses.access_token) { toast('Sesi login berakhir. Keluar lalu masuk lagi, kemudian buka Ujian Online.'); return false; }
      // Tombol "kembali" di browser kembali ke Beranda, bukan ke halaman ini (agar tidak terbuka ulang otomatis)
      if (location.hash === '#ujian') { history.replaceState(null, '', '#beranda'); hashLalu = '#beranda'; }
      tandaMembuka(true);
      location.assign(UJIAN_URL + '#sso=' + encodeURIComponent(ses.access_token));
      return true;
    } finally { if (tbl) tbl.disabled = false; }
  }
  // Klik menu/ubin Ujian Online: tetap di halaman sekarang, tampilkan "Membuka…", lalu langsung pindah.
  // Halaman Ujian Online di Portal hanya muncul sebagai cadangan bila gagal.
  let ujianCadangan = false, ujianJalan = false;
  // Panaskan web ujian begitu jari/kursor menyentuh menu Ujian Online (dari PR #53, disesuaikan):
  // halaman ujian diunduh lebih dulu dan fungsi masuk (SSO) dibangunkan, jadi setelah diklik lebih cepat.
  // File JS/CSS web ujian berversi & tersimpan 1 tahun di browser, jadi cukup halaman utamanya.
  let ujianPanas = false;
  function panaskanUjian() {
    if (ujianPanas || S.mode !== 'online' || tanpaInternet()) return;
    ujianPanas = true;
    const asal = new URL(UJIAN_URL).origin;
    document.head.append(h('link', { rel: 'prefetch', href: UJIAN_URL, as: 'document' }));
    // Tanpa isi → dijawab cepat (400) tanpa menghubungi Supabase; cukup untuk membangunkan fungsi
    try { fetch(asal + '/sso', { method: 'POST', mode: 'no-cors', keepalive: true }).catch(() => {}); } catch (e) { /* abaikan */ }
  }
  ['pointerdown', 'touchstart', 'mouseover', 'focusin'].forEach(ev => document.addEventListener(ev, (e) => {
    if (e.target && e.target.closest && e.target.closest('a[href="#ujian"]')) panaskanUjian();
  }, { passive: true, capture: true }));
  async function bukaUjianLangsung() {
    if (ujianJalan) return; // cegah klik ganda
    ujianJalan = true; setTimeout(() => { ujianJalan = false; }, 5000);
    tandaMembuka(true);
    let ok = false;
    try { ok = await bukaUjian(null); } catch (e) { ok = false; }
    if (!ok) { ujianJalan = false; tandaMembuka(false); ujianCadangan = true; location.hash = '#ujian'; }
  }
  function vUjian(langsung) {
    const isi = [kepalaHalaman('Ujian Online', 'Buat & kelola ujian berbasis komputer/HP', '#beranda')];
    const tbl = h('button', { class: 'btn', type: 'button', onclick: () => bukaUjian(tbl) }, ik('web'), 'Buka Ujian Online');
    // Alamat #ujian dibuka langsung (mis. dari tautan/muat ulang) → langsung masuk; halaman ini hanya cadangan
    if (langsung) { tandaMembuka(true); setTimeout(async () => { if (!(await bukaUjian(tbl))) tandaMembuka(false); }, 0); }
    isi.push(h('div', { class: 'kartu' },
      h('p', { style: 'margin-top:0' }, 'Ujian Online dibuka langsung dengan akun Portal Guru ini, ', h('b', null, 'tanpa login lagi'), '. Ujian dan hasil yang sudah ada tetap tersimpan, dicocokkan lewat email akun.'),
      h('p', { class: 'contoh' }, 'Akun: ' + (S.email || '-')),
      tbl));
    return isi;
  }

  /* ================= Tugas & Ujian ================= */
  const JENIS_TUGAS = ['Tugas', 'Ulangan Harian', 'Praktik', 'Proyek', 'PTS', 'PAS / PAT', 'Remedial'];
  function vTugas() {
    const ajar = ajarSaya(); const idAjar = new Set(ajar.map(a => a.id));
    const f = S.pref.filterTugas && idAjar.has(S.pref.filterTugas) ? S.pref.filterTugas : '';
    const hariIni = tglLokal();
    const semua = daftar('tugas', t => idAjar.has(t.ajar_id) && (!f || t.ajar_id === f)).sort((x, y) => String(y.tanggal).localeCompare(x.tanggal));
    const isi = [kepalaHalaman('Tugas & Ujian', per().ta + ' ' + per().sem, '#beranda', ajar.length ? h('button', { class: 'btn kecil', onclick: () => formTugas(null, f) }, ik('plus'), 'Tambah') : null)];
    if (!ajar.length) return isi.concat(tidakAdaAjar());
    const pilih = h('select', { 'aria-label': 'Saring kelas ajar', onchange: e => { S.pref.filterTugas = e.target.value; simpanPref(); rute(true); } },
      h('option', { value: '' }, 'Semua kelas ajar'), ajar.map(a => h('option', { value: a.id }, labelAjar(a))));
    pilih.value = f;
    isi.push(h('div', { class: 'baris-alat' }, h('div', { class: 'lebar' }, pilih)));
    if (!semua.length) return isi.concat(kosong('Belum ada tugas atau ujian', 'Catat tugas, ulangan, PTS, dan PAS agar mudah dipantau.', h('button', { class: 'btn', onclick: () => formTugas(null, f) }, ik('plus'), 'Tambah tugas / ujian')));
    isi.push(h('div', { class: 'kartu' }, h('table', { class: 'stack' }, h('thead', null, h('tr', null, ['Judul', 'Jenis', 'Kelas ajar', 'Tanggal', 'Tenggat', 'Status', ''].map(x => h('th', null, x)))),
      h('tbody', null, semua.map(t => {
        const a = DB.data.ajar[t.ajar_id];
        const akhir = t.tenggat || t.tanggal;
        const st = t.tanggal > hariIni ? ['Akan datang', 's-S'] : akhir >= hariIni ? ['Berjalan', 's-I'] : ['Selesai', 's-H'];
        return h('tr', null, h('td', null, h('b', { dir: 'auto' }, t.judul), t.tautan ? h('div', null, h('a', { href: t.tautan, target: '_blank', rel: 'noopener' }, 'Buka tautan')) : null),
          h('td', null, h('span', { class: 'tag' }, t.jenis)), h('td', null, a ? labelAjar(a) : '-'), h('td', null, fmtTglP(t.tanggal)), h('td', null, t.tenggat ? fmtTglP(t.tenggat) : ''),
          h('td', null, h('span', { class: 'ringkas', style: 'margin:0' }, h('span', { class: st[1] }, st[0]))),
          h('td', null, h('button', { class: 'btn garis kecil', onclick: () => formTugas(t) }, 'Ubah')));
      })))));
    return isi;
  }
  function formTugas(t, ajarAwal) {
    const ajar = ajarSaya(); const baru = !t;
    t = t ? Object.assign({}, t) : { ajar_id: ajarAwal || (ajar[0] && ajar[0].id), judul: '', jenis: 'Tugas', tanggal: tglLokal(), tenggat: '', isi: '', tautan: '' };
    const pA = h('select', null, ajar.map(a => h('option', { value: a.id }, labelAjar(a)))); pA.value = t.ajar_id;
    const judul = h('input', { dir: 'auto', value: t.judul, placeholder: 'Contoh: Latihan soal Bab 2' });
    const jenis = h('select', null, JENIS_TUGAS.map(j => h('option', { value: j }, j))); jenis.value = t.jenis;
    const tgl = h('input', { type: 'date', value: t.tanggal }); const ten = h('input', { type: 'date', value: t.tenggat || '' });
    const isi = h('textarea', { dir: 'auto', rows: 3, placeholder: 'Petunjuk pengerjaan (opsional)', value: t.isi || '' });
    const tautan = h('input', { type: 'url', inputmode: 'url', placeholder: 'https://… (opsional)', value: t.tautan || '' });
    const tutup = lembar(baru ? 'Tambah tugas / ujian' : 'Ubah tugas / ujian', [medan('Kelas ajar', pA), medan('Judul', judul), medan('Jenis', jenis),
      h('div', { class: 'dua' }, medan('Tanggal diberikan', tgl), medan('Tenggat', ten)), medan('Keterangan', isi), medan('Tautan soal / materi', tautan)],
    [!baru ? h('button', { class: 'btn bahaya kiri', onclick: async () => { tutup(); if (await tanya('Hapus "' + t.judul + '"?')) { hapus('tugas', t.id); toast('Dihapus'); rute(true); } } }, ik('sampah'), 'Hapus') : null,
      h('button', { class: 'btn', onclick: () => {
        if (!judul.value.trim()) { toast('Isi judul.'); judul.focus(); return; }
        if (!tgl.value) { toast('Isi tanggal.'); return; }
        if (tautan.value.trim() && !/^https?:\/\//i.test(tautan.value.trim())) { toast('Tautan harus diawali https://'); return; }
        const a = DB.data.ajar[pA.value];
        simpan('tugas', Object.assign(t, { ajar_id: pA.value, kelas_id: a.kelas_id, judul: judul.value.trim(), jenis: jenis.value, tanggal: tgl.value, tenggat: ten.value || null, isi: isi.value.trim(), tautan: tautan.value.trim() }));
        tutup(); toast('Tersimpan'); rute(true);
      } }, ik('cek'), 'Simpan')]);
  }

  /* ================= Bank Soal ================= */
  const HURUF_OPSI = ['A', 'B', 'C', 'D', 'E'];
  const TINGKAT = ['VII', 'VIII', 'IX', 'X', 'XI', 'XII'];
  let PILIH_SOAL = new Set();
  function vSoal() {
    const semua = daftar('soal', s => s.guru_id === S.uid);
    const mapelAda = [...new Set(semua.map(s => s.mapel))].sort();
    const fm = S.pref.soalMapel && mapelAda.includes(S.pref.soalMapel) ? S.pref.soalMapel : '';
    const ft = S.pref.soalTingkat || '';
    const cari = (S.cariSoal || '').toLowerCase();
    const tampil = semua.filter(s => (!fm || s.mapel === fm) && (!ft || s.tingkat === ft) && (!cari || (s.pertanyaan + ' ' + (s.bab || '')).toLowerCase().includes(cari)))
      .sort((a, b) => (a.mapel + (a.bab || '')).localeCompare(b.mapel + (b.bab || ''), 'id') || String(a.diubah).localeCompare(b.diubah));
    PILIH_SOAL = new Set([...PILIH_SOAL].filter(id => ambil('soal', id)));
    const isi = [kepalaHalaman('Bank Soal', semua.length + ' soal tersimpan', '#beranda', h('button', { class: 'btn kecil', onclick: () => formSoal(null, fm, ft) }, ik('plus'), 'Soal baru'))];
    if (!semua.length) return isi.concat(kosong('Bank soal masih kosong', 'Simpan soal pilihan ganda & esai, lalu susun naskah ujian siap cetak dengan sekali klik.', h('button', { class: 'btn', onclick: () => formSoal(null) }, ik('plus'), 'Tulis soal pertama')));
    const sm = h('select', { 'aria-label': 'Mata pelajaran', onchange: e => { S.pref.soalMapel = e.target.value; simpanPref(); rute(true); } }, h('option', { value: '' }, 'Semua mapel'), mapelAda.map(m => h('option', { value: m }, m))); sm.value = fm;
    const st = h('select', { 'aria-label': 'Tingkat', onchange: e => { S.pref.soalTingkat = e.target.value; simpanPref(); rute(true); } }, h('option', { value: '' }, 'Semua tingkat'), TINGKAT.map(m => h('option', { value: m }, 'Kelas ' + m))); st.value = ft;
    const kc = h('input', { type: 'search', placeholder: 'Cari soal…', value: S.cariSoal || '', oninput: e => { S.cariSoal = e.target.value; clearTimeout(vSoal.t); vSoal.t = setTimeout(() => { rute(true); const el = document.querySelector('input[type=search]'); if (el) { el.focus(); el.setSelectionRange(el.value.length, el.value.length); } }, 250); } });
    const jml = h('b', { class: 'lebar' });
    const btnNaskah = h('button', { class: 'btn ungu', onclick: () => { location.hash = '#naskah'; } }, ik('cetak'), 'Susun naskah');
    const segarPilih = () => { jml.textContent = PILIH_SOAL.size ? PILIH_SOAL.size + ' soal dipilih' : 'Centang soal untuk menyusun naskah ujian'; btnNaskah.disabled = !PILIH_SOAL.size; };
    segarPilih();
    isi.push(h('div', { class: 'baris-alat' }, h('div', { class: 'lebar' }, kc), sm, st));
    isi.push(h('div', { class: 'kartu' },
      h('div', { class: 'baris-alat' }, jml, h('button', { class: 'btn garis kecil', onclick: () => { tampil.forEach(s => PILIH_SOAL.add(s.id)); rute(true); } }, 'Pilih semua yang tampil'), btnNaskah),
      tampil.length ? tampil.map((s, i) => h('div', { class: 'soal' },
        h('input', { type: 'checkbox', class: 'pilih-soal', 'aria-label': 'Pilih soal ' + (i + 1), checked: PILIH_SOAL.has(s.id), onchange: e => { if (e.target.checked) PILIH_SOAL.add(s.id); else PILIH_SOAL.delete(s.id); segarPilih(); } }),
        h('div', { class: 'tanya' },
          h('div', null, h('span', { class: 'tag' }, s.mapel), s.tingkat ? h('span', { class: 'tag' }, 'Kelas ' + s.tingkat) : null, s.bab ? h('span', { class: 'tag' }, s.bab) : null, h('span', { class: 'tag' }, s.jenis === 'PG' ? 'Pilihan ganda' : 'Esai')),
          h('div', { dir: 'auto', style: 'margin-top:6px' }, s.pertanyaan),
          s.jenis === 'PG' ? h('ol', { type: 'A' }, (s.opsi || []).map((o, j) => h('li', { class: HURUF_OPSI[j] === s.kunci ? 'kunci' : null, dir: 'auto' }, o))) : (s.kunci ? h('div', { class: 'contoh', style: 'margin:6px 0 0' }, 'Kunci: ' + s.kunci) : null)),
        h('button', { class: 'btn garis kecil', onclick: () => formSoal(s) }, 'Ubah'))) : h('p', { class: 'kosong' }, 'Tidak ada soal yang cocok.')));
    return isi;
  }
  function formSoal(s, mapelAwal, tingkatAwal) {
    const baru = !s;
    s = s ? JSON.parse(JSON.stringify(s)) : { mapel: mapelAwal || (ajarSaya()[0] || {}).mapel || '', tingkat: tingkatAwal || '', bab: '', jenis: 'PG', pertanyaan: '', opsi: ['', '', '', ''], kunci: 'A', pembahasan: '' };
    const listMapel = 'dl-mapel-soal';
    const mapel = h('input', { value: s.mapel, list: listMapel, placeholder: 'Contoh: Matematika' });
    const dl = h('datalist', { id: listMapel }, [...new Set([...ajarSaya().map(a => a.mapel), ...daftar('soal').map(x => x.mapel)])].map(m => h('option', { value: m })));
    const tingkat = h('select', null, h('option', { value: '' }, '-'), TINGKAT.map(t => h('option', { value: t }, t))); tingkat.value = s.tingkat || '';
    const bab = h('input', { dir: 'auto', value: s.bab || '', placeholder: 'Contoh: Bab 2 Aljabar' });
    const jenis = h('select', null, h('option', { value: 'PG' }, 'Pilihan ganda'), h('option', { value: 'Esai' }, 'Esai')); jenis.value = s.jenis;
    const tanyaT = h('textarea', { dir: 'auto', rows: 4, value: s.pertanyaan, placeholder: 'Tulis pertanyaan…' });
    const opsiW = h('div'); const opsiIn = [];
    const kunci = h('select');
    const kunciEsai = h('textarea', { dir: 'auto', rows: 2, placeholder: 'Jawaban / pedoman penskoran (opsional)' });
    const bahas = h('textarea', { dir: 'auto', rows: 2, value: s.pembahasan || '', placeholder: 'Pembahasan (opsional)' });
    const opsi = (s.opsi && s.opsi.length ? s.opsi : ['', '', '', '']).slice(0, 5); while (opsi.length < 5) opsi.push('');
    opsi.forEach((o, j) => { const i = h('input', { dir: 'auto', value: o, placeholder: j < 4 ? 'Wajib' : 'Opsional' }); opsiIn.push(i); opsiW.append(medan('Pilihan ' + HURUF_OPSI[j], i)); });
    HURUF_OPSI.forEach(x => kunci.append(h('option', { value: x }, x)));
    if (s.jenis === 'PG') kunci.value = s.kunci || 'A'; else kunciEsai.value = s.kunci || '';
    const blokPG = h('div', null, opsiW, medan('Kunci jawaban', kunci));
    const blokEsai = h('div', null, medan('Kunci / pedoman jawaban', kunciEsai));
    const ganti = () => { blokPG.style.display = jenis.value === 'PG' ? '' : 'none'; blokEsai.style.display = jenis.value === 'PG' ? 'none' : ''; };
    jenis.addEventListener('change', ganti); ganti();
    const tutup = lembar(baru ? 'Soal baru' : 'Ubah soal', [dl, h('div', { class: 'dua' }, medan('Mata pelajaran', mapel), medan('Tingkat', tingkat)), h('div', { class: 'dua' }, medan('Bab / materi', bab), medan('Jenis', jenis)), medan('Pertanyaan', tanyaT), blokPG, blokEsai, medan('Pembahasan', bahas)],
      [!baru ? h('button', { class: 'btn bahaya kiri', onclick: async () => { tutup(); if (await tanya('Hapus soal ini dari bank soal?')) { hapus('soal', s.id); PILIH_SOAL.delete(s.id); toast('Soal dihapus'); rute(true); } } }, ik('sampah'), 'Hapus') : null,
        baru ? h('button', { class: 'btn garis', onclick: () => kirim(true) }, 'Simpan & tulis lagi') : null,
        h('button', { class: 'btn', onclick: () => kirim(false) }, ik('cek'), 'Simpan')]);
    function kirim(lagi) {
      if (!mapel.value.trim()) { toast('Isi mata pelajaran.'); mapel.focus(); return; }
      if (!tanyaT.value.trim()) { toast('Tulis pertanyaannya.'); tanyaT.focus(); return; }
      const o = { mapel: mapel.value.trim(), tingkat: tingkat.value, bab: bab.value.trim(), jenis: jenis.value, pertanyaan: tanyaT.value.trim(), pembahasan: bahas.value.trim() };
      if (o.jenis === 'PG') {
        const isiO = opsiIn.map(i => i.value.trim());
        let akhir = 5; while (akhir > 0 && !isiO[akhir - 1]) akhir--;
        const op = isiO.slice(0, akhir);
        if (op.length < 2 || op.some(x => !x)) { toast('Isi pilihan jawaban berurutan, minimal A dan B.'); return; }
        if (HURUF_OPSI.indexOf(kunci.value) >= op.length) { toast('Kunci jawaban harus salah satu pilihan yang terisi.'); return; }
        o.opsi = op; o.kunci = kunci.value;
      } else { o.opsi = []; o.kunci = kunciEsai.value.trim(); }
      simpan('soal', Object.assign(s, o));
      S.pref.soalMapel = o.mapel; simpanPref();
      tutup(); toast('Soal tersimpan'); rute(true);
      if (lagi) formSoal(null, o.mapel, o.tingkat);
    }
  }
  function vNaskah() {
    const soal = [...PILIH_SOAL].map(id => ambil('soal', id)).filter(Boolean);
    if (!soal.length) return [kepalaHalaman('Naskah Ujian', null, '#soal'), kosong('Belum ada soal dipilih', 'Centang soal di Bank Soal terlebih dahulu.', h('a', { class: 'btn', href: '#soal' }, 'Ke Bank Soal'))];
    const pg = soal.filter(s => s.jenis === 'PG'), es = soal.filter(s => s.jenis !== 'PG');
    const N = S.naskah = Object.assign({ judul: 'PENILAIAN HARIAN', mapel: soal[0].mapel, kelas: soal[0].tingkat ? 'Kelas ' + soal[0].tingkat : '', waktu: '60 menit', kunci: false }, S.naskah || {});
    const inp = (k, ph) => h('input', { value: N[k], placeholder: ph, oninput: e => { N[k] = e.target.value; gambar(); } });
    const cek = h('input', { type: 'checkbox', checked: N.kunci, style: 'width:22px;height:22px', onchange: e => { N.kunci = e.target.checked; gambar(); } });
    const lembaran = h('div');
    function gambar() {
      const bag = [];
      let no = 0;
      if (pg.length) bag.push(h('h3', { style: 'margin:18px 0 8px' }, 'A. Pilihan Ganda'), h('p', { class: 'contoh', style: 'margin:0 0 8px' }, 'Pilihlah jawaban yang paling tepat!'),
        h('ol', { style: 'padding-left:22px' }, pg.map(s => { no++; return h('li', { style: 'margin-bottom:10px' }, h('div', { dir: 'auto', style: 'white-space:pre-wrap' }, s.pertanyaan), h('ol', { type: 'A', style: 'padding-left:22px;margin:4px 0' }, s.opsi.map(o => h('li', { dir: 'auto' }, o)))); })));
      if (es.length) bag.push(h('h3', { style: 'margin:18px 0 8px' }, (pg.length ? 'B' : 'A') + '. Esai'), h('p', { class: 'contoh', style: 'margin:0 0 8px' }, 'Jawablah pertanyaan berikut dengan jelas!'),
        h('ol', { style: 'padding-left:22px' }, es.map(s => h('li', { style: 'margin-bottom:12px', dir: 'auto' }, h('div', { style: 'white-space:pre-wrap' }, s.pertanyaan)))));
      if (N.kunci) bag.push(h('div', { style: 'break-before:page;page-break-before:always;margin-top:24px' }, h('h3', null, 'Kunci Jawaban'),
        pg.length ? h('p', null, pg.map((s, i) => (i + 1) + '. ' + s.kunci).join('   ')) : null,
        es.length ? h('ol', { start: 1 }, es.map(s => h('li', { dir: 'auto' }, s.kunci || '-'))) : null));
      lembaran.replaceChildren(kop(N.judul), h('h2', { style: 'text-align:center;margin:0' }, N.judul),
        h('dl', { class: 'info-tabel', style: 'margin-top:12px' }, [['Mata pelajaran', N.mapel], ['Kelas', N.kelas], ['Waktu', N.waktu], ['Nama', '.................................................'], ['Hari / tanggal', '.................................................']].map(([k, v]) => [h('dt', null, k), h('dd', null, v)])), bag);
    }
    gambar();
    const teks = () => {
      let t = N.judul + '\nMata pelajaran: ' + N.mapel + '\nKelas: ' + N.kelas + '\nWaktu: ' + N.waktu + '\n\n';
      if (pg.length) t += 'A. Pilihan Ganda\n' + pg.map((s, i) => (i + 1) + '. ' + s.pertanyaan + '\n' + s.opsi.map((o, j) => '   ' + HURUF_OPSI[j] + '. ' + o).join('\n')).join('\n') + '\n\n';
      if (es.length) t += (pg.length ? 'B' : 'A') + '. Esai\n' + es.map((s, i) => (i + 1) + '. ' + s.pertanyaan).join('\n') + '\n';
      if (N.kunci) t += '\nKunci: ' + pg.map((s, i) => (i + 1) + '.' + s.kunci).join(' ');
      return t;
    };
    return [kepalaHalaman('Naskah Ujian', soal.length + ' soal', '#soal'),
      h('div', { class: 'kartu no-print', style: 'margin-bottom:14px' }, h('div', { class: 'dua' }, medan('Judul', inp('judul', 'PENILAIAN HARIAN')), medan('Mata pelajaran', inp('mapel', ''))),
        h('div', { class: 'dua' }, medan('Kelas', inp('kelas', 'Kelas VII')), medan('Waktu', inp('waktu', '60 menit'))),
        h('label', { style: 'display:flex;gap:10px;align-items:center;font-weight:700' }, cek, 'Sertakan kunci jawaban di halaman terakhir'),
        h('div', { class: 'aksi' }, h('button', { class: 'btn', onclick: cetak }, ik('cetak'), 'Cetak / PDF'), h('button', { class: 'btn garis', onclick: () => salinTeks(teks()) }, ik('salin'), 'Salin teks'))),
      h('div', { class: 'kartu' }, lembaran)];
  }

  /* ================= Dokumen ================= */
  const JENIS_DOK = ['Modul Ajar / RPP', 'ATP', 'Prota', 'Promes', 'KKTP', 'SK Mengajar', 'Laporan', 'Lainnya'];
  function vDokumen() {
    const dok = daftar('dokumen', d => d.guru_id === S.uid).sort((a, b) => a.judul.localeCompare(b.judul, 'id'));
    const isi = [kepalaHalaman('Dokumen Elektronik', 'Simpan tautan perangkat ajar di satu tempat', '#beranda', h('button', { class: 'btn kecil', onclick: () => formDokumen(null) }, ik('plus'), 'Tambah'))];
    if (!dok.length) return isi.concat(kosong('Belum ada dokumen', 'Simpan tautan Modul Ajar, ATP, Prota, Promes, atau SK dari Google Drive agar bisa dibuka kapan saja.', h('button', { class: 'btn', onclick: () => formDokumen(null) }, ik('plus'), 'Tambah dokumen')));
    JENIS_DOK.forEach(j => {
      const d = dok.filter(x => x.jenis === j); if (!d.length) return;
      isi.push(h('h3', { class: 'judul' }, j), h('div', { class: 'kartu' }, d.map(x => {
        const a = x.ajar_id && DB.data.ajar[x.ajar_id];
        return h('div', { class: 'soal', style: 'align-items:center' }, h('span', { class: 'ik-ubin w-pink', style: 'width:42px;height:42px;border-radius:10px;display:grid;place-items:center;color:#fff;flex:none' }, ik('dokumen')),
          h('div', { class: 'tanya' }, h('b', { dir: 'auto' }, x.judul), h('div', { class: 'contoh', style: 'margin:0' }, a ? labelAjar(a) : 'Umum')),
          h('a', { class: 'btn garis kecil', href: x.tautan, target: '_blank', rel: 'noopener' }, ik('tautan'), 'Buka'),
          h('button', { class: 'tbl-ikon', 'aria-label': 'Ubah ' + x.judul, onclick: () => formDokumen(x) }, ik('nilai')));
      })));
    });
    return isi;
  }
  function formDokumen(d) {
    const baru = !d; d = d ? Object.assign({}, d) : { judul: '', jenis: JENIS_DOK[0], ajar_id: '', tautan: '' };
    const judul = h('input', { dir: 'auto', value: d.judul, placeholder: 'Contoh: Modul Ajar Matematika Bab 1' });
    const jenis = h('select', null, JENIS_DOK.map(j => h('option', { value: j }, j))); jenis.value = JENIS_DOK.includes(d.jenis) ? d.jenis : 'Lainnya';
    const pA = h('select', null, h('option', { value: '' }, 'Umum (semua kelas)'), ajarSaya().map(a => h('option', { value: a.id }, labelAjar(a)))); pA.value = d.ajar_id || '';
    const tautan = h('input', { type: 'url', inputmode: 'url', value: d.tautan, placeholder: 'https://drive.google.com/…' });
    const tutup = lembar(baru ? 'Tambah dokumen' : 'Ubah dokumen', [medan('Judul', judul), h('div', { class: 'dua' }, medan('Jenis', jenis), medan('Kelas ajar', pA)), medan('Tautan', tautan, 'Pastikan berbagi Google Drive diatur "Siapa saja yang memiliki link".')],
      [!baru ? h('button', { class: 'btn bahaya kiri', onclick: async () => { tutup(); if (await tanya('Hapus dokumen "' + d.judul + '"?')) { hapus('dokumen', d.id); toast('Dihapus'); rute(true); } } }, ik('sampah'), 'Hapus') : null,
        h('button', { class: 'btn', onclick: () => {
          if (!judul.value.trim()) { toast('Isi judul.'); judul.focus(); return; }
          if (!/^https?:\/\/\S+$/i.test(tautan.value.trim())) { toast('Tautan harus diawali https://'); tautan.focus(); return; }
          simpan('dokumen', Object.assign(d, { judul: judul.value.trim(), jenis: jenis.value, ajar_id: pA.value || null, tautan: tautan.value.trim() }));
          tutup(); toast('Dokumen tersimpan'); rute(true);
        } }, ik('cek'), 'Simpan')]);
  }

  /* ================= Kelas Ajar Saya ================= */
  function vAjar() {
    const ajar = ajarSaya();
    if (!bolehKelas()) {
      const isi2 = [kepalaHalaman('Kelas Ajar Saya', per().ta + ' ' + per().sem + ' · ' + DIATUR, '#beranda')];
      if (!ajar.length) return isi2.concat(tidakAdaAjar());
      isi2.push(h('div', { class: 'pesan info' }, 'Mata pelajaran, kelas, jadwal, dan bobot nilai dibagikan Bidang Kurikulum. Bapak/Ibu mengisi RPS, daftar hadir, dan nilai.'));
      isi2.push(h('div', { class: 'daftar-ajar' }, ajar.map(a => kartuAjar(a, h('div', { style: 'margin-top:10px', class: 'contoh' }, (a.jp ? a.jp + ' JP/pekan · ' : '') + 'Target ' + (a.target || 16) + ' pertemuan · KKM ' + (a.kkm != null ? a.kkm : 75)),
        [h('a', { class: 'btn garis', href: '#rencana-' + a.id }, ik('buku'), rpsLengkap(a) ? 'RPS ✓' : 'Isi RPS'), h('a', { class: 'btn ungu', href: '#hadir-' + a.id }, ik('hadir'), 'Daftar Hadir')]))));
      return isi2;
    }
    const isi = [kepalaHalaman('Kelas Ajar Saya', per().ta + ' ' + per().sem, '#beranda', h('button', { class: 'btn kecil', onclick: () => formAjar(null) }, ik('plus'), 'Tambah'))];
    if (!ajar.length) {
      isi.push(kosong('Belum ada kelas ajar', 'Satu kelas ajar = satu mata pelajaran di satu kelas, lengkap dengan jam mengajarnya. Daftar hadir dan nilai dibuat dari sini.', h('button', { class: 'btn', onclick: () => formAjar(null) }, ik('plus'), 'Tambah kelas ajar')));
      const lalu = daftar('ajar', a => a.guru_id === S.uid);
      if (lalu.length) isi.push(h('div', { class: 'pesan info', style: 'margin-top:14px' }, 'Ada ' + lalu.length + ' kelas ajar di semester lain. ', h('button', { class: 'btn garis kecil', onclick: salinSemester }, 'Salin ke ' + per().ta + ' ' + per().sem)));
      return isi;
    }
    isi.push(h('div', { class: 'daftar-ajar' }, ajar.map(a => kartuAjar(a, null, [h('button', { class: 'btn garis', onclick: () => formAjar(a) }, ik('nilai'), 'Ubah'), h('a', { class: 'btn ungu', href: '#hadir-' + a.id }, ik('hadir'), 'Daftar Hadir')]))));
    return isi;
  }
  function salinSemester() {
    const lalu = daftar('ajar', a => a.guru_id === S.uid);
    const kunciLalu = [...new Set(lalu.map(a => a.tahun_ajaran + ' ' + a.semester))].sort().pop();
    const sumber = lalu.filter(a => a.tahun_ajaran + ' ' + a.semester === kunciLalu);
    sumber.forEach(a => simpan('ajar', { kelas_id: a.kelas_id, mapel: a.mapel, kode: a.kode, tahun_ajaran: per().ta, semester: per().sem, target: a.target, kkm: a.kkm, jadwal: a.jadwal, komponen: a.komponen, rencana: { link: '', materi: [] } }));
    toast(sumber.length + ' kelas ajar disalin dari ' + kunciLalu); rute(true);
  }
  function formAjar(a) {
    const baru = !a;
    a = a ? JSON.parse(JSON.stringify(a)) : { kelas_id: '', mapel: '', kode: '', tahun_ajaran: per().ta, semester: per().sem, target: 16, kkm: 75, jadwal: [{ hari: hariKe(new Date()) === 7 ? 1 : hariKe(new Date()), mulai: '07:30', selesai: '09:00', ruang: '' }], komponen: KOMPONEN_BAWAAN(), rencana: { link: '', materi: [] } };
    const kls = kelasPilihan();
    const pK = h('select', null, h('option', { value: '' }, kls.length ? '— pilih kelas —' : '— belum ada kelas —'), kls.map(k => h('option', { value: k.id }, k.nama + ' (' + k.jenjang + ')'))); pK.value = a.kelas_id || '';
    const mapel = h('input', { value: a.mapel, placeholder: 'Contoh: Matematika', list: 'dl-mapel-ajar' });
    const dl = h('datalist', { id: 'dl-mapel-ajar' }, ['Pendidikan Agama Islam', 'Bahasa Indonesia', 'Bahasa Inggris', 'Bahasa Arab', 'Matematika', 'IPA', 'IPS', 'Fisika', 'Kimia', 'Biologi', 'Ekonomi', 'Geografi', 'Sosiologi', 'Sejarah', 'PPKn / Pendidikan Pancasila', 'Informatika', 'Seni Budaya', 'PJOK', 'Prakarya', 'Bahasa Daerah'].map(m => h('option', { value: m })));
    const kode = h('input', { value: a.kode || '', placeholder: 'Opsional' });
    const target = h('input', { type: 'number', min: 1, max: 80, inputmode: 'numeric', value: a.target || 16 });
    const kkm = h('input', { type: 'number', min: 0, max: 100, inputmode: 'decimal', value: a.kkm != null ? a.kkm : 75 });
    const wadahJ = h('div');
    function gambarJ() {
      wadahJ.replaceChildren(...a.jadwal.map((j, i) => {
        const hr = h('select', { 'aria-label': 'Hari', onchange: e => { j.hari = Number(e.target.value); } }, [1, 2, 3, 4, 5, 6, 7].map(x => h('option', { value: x }, HARI_KE[x]))); hr.value = String(j.hari);
        return h('div', { class: 'kartu', style: 'padding:12px;margin-bottom:10px' },
          h('div', { class: 'baris-alat', style: 'margin-bottom:8px' }, h('b', { class: 'lebar' }, 'Jam ke-' + (i + 1)), h('button', { class: 'tbl-ikon', type: 'button', 'aria-label': 'Hapus jam', onclick: () => { a.jadwal.splice(i, 1); gambarJ(); } }, ik('sampah'))),
          h('div', { class: 'dua' }, medan('Hari', hr), medan('Ruang', h('input', { value: j.ruang || '', placeholder: 'Contoh: R. 7A', oninput: e => { j.ruang = e.target.value; } }))),
          h('div', { class: 'dua' }, medan('Mulai', h('input', { type: 'time', value: j.mulai || '', oninput: e => { j.mulai = e.target.value; } })), medan('Selesai', h('input', { type: 'time', value: j.selesai || '', oninput: e => { j.selesai = e.target.value; } }))));
      }));
    }
    gambarJ();
    const tutup = lembar(baru ? 'Tambah kelas ajar' : 'Ubah kelas ajar', [dl,
      medan('Kelas', pK, bolehKelas() ? h('span', null, 'Kelas belum ada? ', h('a', { href: '#kelas', onclick: () => tutup() }, 'Tambah kelas & santri')) : 'Kelas belum ada? Minta admin menambahkannya.'),
      h('div', { class: 'dua' }, medan('Mata pelajaran', mapel), medan('Kode mapel', kode)),
      h('div', { class: 'dua' }, medan('Target pertemuan', target, 'Biasanya 16–18 per semester per jam.'), medan('KKM', kkm)),
      h('h4', { style: 'margin:8px 0' }, 'Jam mengajar'), wadahJ,
      h('button', { class: 'btn garis kecil', type: 'button', onclick: () => { const l = a.jadwal[a.jadwal.length - 1]; a.jadwal.push({ hari: l ? Math.min(7, l.hari + 1) : 1, mulai: l ? l.mulai : '07:30', selesai: l ? l.selesai : '09:00', ruang: l ? l.ruang : '' }); gambarJ(); } }, ik('plus'), 'Tambah jam')],
    [!baru ? h('button', { class: 'btn bahaya kiri', onclick: async () => {
      tutup();
      const n = pertemuanAjar(a.id).length;
      if (await tanya('Hapus kelas ajar ' + a.mapel + ' · ' + namaKelas(a.kelas_id) + '?' + (n ? ' Ada ' + n + ' pertemuan dan nilai yang ikut tersembunyi.' : ''))) { hapus('ajar', a.id); toast('Kelas ajar dihapus'); rute(true); }
    } }, ik('sampah'), 'Hapus') : null,
    h('button', { class: 'btn', onclick: () => {
      if (!pK.value) { toast('Pilih kelas.'); pK.focus(); return; }
      if (!mapel.value.trim()) { toast('Isi mata pelajaran.'); mapel.focus(); return; }
      if (a.jadwal.some(j => j.mulai && j.selesai && j.selesai <= j.mulai)) { toast('Jam selesai harus setelah jam mulai.'); return; }
      simpan('ajar', Object.assign(a, { kelas_id: pK.value, mapel: mapel.value.trim(), kode: kode.value.trim(), target: Math.max(1, Number(target.value) || 16), kkm: Number(kkm.value) || 0 }));
      tutup(); toast('Kelas ajar tersimpan'); rute(true);
    } }, ik('cek'), 'Simpan')]);
  }

  /* ================= Kelas & Santri ================= */
  function vKelas() {
    const kls = kelasTampil();
    const isi = [kepalaHalaman('Kelas & Santri', bolehKelas() ? 'Data bersama untuk semua guru' : 'Kelas diatur admin · daftar santri diisi wali kelas', '#beranda', bolehKelas() ? h('button', { class: 'btn kecil', onclick: () => formKelas(null) }, ik('plus'), 'Kelas') : null)];
    if (!kls.length) return isi.concat(bolehKelas() ? kosong('Belum ada kelas', 'Tambahkan kelas, lalu tempel daftar nama santri sekaligus dari Excel.', h('button', { class: 'btn', onclick: () => formKelas(null) }, ik('plus'), 'Tambah kelas'))
      : kosong('Belum ada kelas', 'Kelas dibuat oleh admin sekolah di Panel Admin → Pembagian Mengajar.'));
    // Kelas dikelompokkan per program (Takhassus / Tahfizh) lalu jenjang, agar kelas dua program tidak bercampur.
    const NAMA_PROG = { takhassus: 'Program Takhassus', tahfizh: 'Program Tahfizh' };
    const progs = [...new Set(kls.map(k => k.program || ''))].sort((a, b) => (a ? 0 : 1) - (b ? 0 : 1) || a.localeCompare(b));
    progs.forEach(p => ['SMP', 'SMA'].forEach(j => {
      const d = kls.filter(k => (k.program || '') === p && (k.jenjang || 'SMP') === j); if (!d.length) return;
      isi.push(h('h3', { class: 'judul' }, j + ' IT Darul Marhamah' + (progs.length > 1 ? ' · ' + (NAMA_PROG[p] || p || 'Tanpa program') : '')), h('div', { class: 'ubin-grid', style: 'grid-template-columns:repeat(auto-fill,minmax(220px,1fr))' }, d.map(k =>
        h('a', { class: 'kartu', href: '#kelas-' + k.id, style: 'text-decoration:none;color:inherit;display:flex;gap:12px;align-items:center' },
          h('span', { class: 'ik-ubin w-tosca', style: 'width:48px;height:48px;border-radius:12px;display:grid;place-items:center;color:#fff;flex:none' }, ik('santri')),
          h('div', null, h('b', { style: 'display:block' }, k.nama), h('small', { style: 'color:var(--abu)' }, siswaKelas(k.id).length + ' santri' + (k.wali ? ' · Wali: ' + namaGuru(k.wali) : '')))))));
    }));
    return isi;
  }
  function formKelas(k) {
    const baru = !k; k = k ? Object.assign({}, k) : { nama: '', jenjang: 'SMP', tahun_ajaran: per().ta, wali: null };
    const nama = h('input', { value: k.nama, placeholder: 'Contoh: VII A Putra' });
    const jenjang = h('select', null, h('option', { value: 'SMP' }, 'SMP'), h('option', { value: 'SMA' }, 'SMA')); jenjang.value = k.jenjang || 'SMP';
    const ta = h('input', { value: k.tahun_ajaran || per().ta });
    const opsiWali = Object.assign({}, S.guru); opsiWali[S.uid] = S.nama; if (k.wali && !opsiWali[k.wali]) opsiWali[k.wali] = namaGuru(k.wali);
    const wali = h('select', null, h('option', { value: '' }, '— belum ditentukan —'), Object.entries(opsiWali).sort((a, b) => a[1].localeCompare(b[1], 'id')).map(([id, n]) => h('option', { value: id }, n + (id === S.uid ? ' (saya)' : '')))); wali.value = k.wali || '';
    const tutup = lembar(baru ? 'Tambah kelas' : 'Ubah kelas', [medan('Nama kelas', nama), h('div', { class: 'dua' }, medan('Jenjang', jenjang), medan('Tahun ajaran', ta)), medan('Wali kelas', wali, 'Wali kelas bisa melihat rekap kehadiran kelasnya dari semua mapel.')],
      [!baru ? h('button', { class: 'btn bahaya kiri', onclick: async () => { tutup(); if (await tanya('Hapus kelas ' + k.nama + '? Kelas ini juga hilang dari daftar guru lain.')) { hapus('kelas', k.id); toast('Kelas dihapus'); location.hash = '#kelas'; } } }, ik('sampah'), 'Hapus') : null,
        h('button', { class: 'btn', onclick: () => {
          if (!nama.value.trim()) { toast('Isi nama kelas.'); nama.focus(); return; }
          const r = simpan('kelas', Object.assign(k, { nama: nama.value.trim(), jenjang: jenjang.value, tahun_ajaran: ta.value.trim(), wali: wali.value || null }));
          tutup(); toast('Kelas tersimpan');
          if (baru) location.hash = '#kelas-' + r.id; else rute(true);
        } }, ik('cek'), 'Simpan')]);
  }
  function vKelasDetail(id) {
    const k = ambil('kelas', id); if (!k) return tidakDitemukan();
    const ss = siswaKelas(id);
    const ubahS = bolehSantri(id);
    const isi = [kepalaHalaman('Kelas ' + k.nama, k.jenjang + ' · ' + (k.tahun_ajaran || '') + (k.wali ? ' · Wali: ' + namaGuru(k.wali) : ''), '#kelas', bolehKelas() ? h('button', { class: 'btn garis kecil', onclick: () => formKelas(k) }, 'Ubah kelas') : null),
      ubahS ? h('div', { class: 'baris-alat' }, h('button', { class: 'btn', onclick: () => formSiswa(null, id) }, ik('plus'), 'Tambah santri'), h('button', { class: 'btn garis', onclick: () => tempelSiswa(id) }, ik('salin'), 'Isi dari Excel (templat/unggah/tempel)'))
        : h('p', { class: 'contoh' }, 'Daftar santri diisi oleh admin atau wali kelas.')];
    if (!ss.length) return isi.concat(kosong('Belum ada santri', ubahS ? 'Cara tercepat: klik "Isi dari Excel", unduh templat, isi, lalu unggah filenya.' : 'Daftar santri diisi oleh admin atau wali kelas.'));
    isi.push(h('div', { class: 'kartu' }, h('table', { class: 'tabel-santri' }, h('thead', null, h('tr', null, h('th', { class: 'n' }, 'No'), h('th', null, 'NIS'), h('th', null, 'Nama'), h('th', null, 'L/P'), h('th', null, ''))),
      h('tbody', null, ss.map((s, i) => h('tr', null, h('td', { class: 'n' }, i + 1), h('td', { class: 'ts-nis' }, s.nis || '-'), h('td', { class: 'ts-nm' }, h('b', null, s.nama)), h('td', { class: 'ts-jk' }, s.jk || '-'), h('td', { class: 'ts-b' }, h('button', { class: 'btn garis kecil', onclick: () => formSiswa(s, id) }, 'Ubah'))))))));
    return isi;
  }
  function formSiswa(s, kelasId) {
    const baru = !s; s = s ? Object.assign({}, s) : { kelas_id: kelasId, nama: '', nis: '', jk: '' };
    const nama = h('input', { value: s.nama, autocomplete: 'off' }); const nis = h('input', { value: s.nis || '', inputmode: 'numeric', autocomplete: 'off' });
    const jk = h('select', null, h('option', { value: '' }, '-'), h('option', { value: 'L' }, 'Laki-laki'), h('option', { value: 'P' }, 'Perempuan')); jk.value = s.jk || '';
    const pK = h('select', null, kelasPilihan().filter(k => bolehSantri(k.id)).map(k => h('option', { value: k.id }, k.nama))); pK.value = s.kelas_id;
    const tutup = lembar(baru ? 'Tambah santri' : 'Ubah santri', [medan('Nama lengkap', nama), h('div', { class: 'dua' }, medan('NIS', nis), medan('Jenis kelamin', jk)), !baru ? medan('Kelas (pindah kelas)', pK) : null],
      [!baru ? h('button', { class: 'btn bahaya kiri', onclick: async () => { tutup(); if (await tanya('Hapus ' + s.nama + ' dari kelas?')) { hapus('siswa', s.id); toast('Santri dihapus'); rute(true); } } }, ik('sampah'), 'Hapus') : null,
        baru ? h('button', { class: 'btn garis', onclick: () => kirim(true) }, 'Simpan & tambah lagi') : null,
        h('button', { class: 'btn', onclick: () => kirim(false) }, ik('cek'), 'Simpan')]);
    function kirim(lagi) {
      if (!nama.value.trim()) { toast('Isi nama santri.'); nama.focus(); return; }
      simpan('siswa', Object.assign(s, { nama: nama.value.trim(), nis: nis.value.trim(), jk: jk.value, kelas_id: baru ? kelasId : pK.value }));
      tutup(); toast('Tersimpan'); rute(true); if (lagi) formSiswa(null, kelasId);
    }
  }
  function tempelSiswa(kelasId) {
    const ta = h('textarea', { rows: 8, placeholder: '2526001\tAhmad Fauzan\tL\n2526002\tMuhammad Hafiz\tL\n…atau satu nama per baris' });
    const pratinjau = h('div', { class: 'contoh', style: 'margin:8px 0 0' });
    function urai() {
      return ta.value.split(/\r?\n/).map(b => b.trim()).filter(Boolean).map(b => {
        const c = b.split(/\t|;|,(?=\s*\S)/).map(x => x.trim()).filter(x => x !== '');
        if (c.some(x => /^(nama( lengkap)?|nama santri|nis|nisn|no\.?)$/i.test(x)) && !c.some(x => /^\d{3,}$/.test(x))) return null;
        let nis = '', nama = '', jk = '';
        c.forEach(x => { if (/^\d[\d.\-/]*$/.test(x) && !nis) nis = x; else if (/^(L|P|Laki-laki|Perempuan)$/i.test(x) && !jk) jk = x[0].toUpperCase(); else if (!nama) nama = x; });
        return { nis, nama, jk };
      }).filter(x => x && x.nama);
    }
    ta.addEventListener('input', () => { const d = urai(); pratinjau.textContent = d.length ? d.length + ' santri terbaca. Contoh: ' + d.slice(0, 3).map(x => x.nama).join(', ') + (d.length > 3 ? ', …' : '') : ''; });
    let dariFile = null;
    ta.addEventListener('input', () => { dariFile = null; });
    const L = window.Lembar;
    const alatFile = L ? h('div', { class: 'baris-alat', style: 'margin:0 0 10px' },
      h('button', { class: 'btn garis', type: 'button', onclick: () => L.unduh('templat-santri-' + amanFile(namaKelas(kelasId)) + '.xlsx', L.santri.templat({ isi: siswaKelas(kelasId) })) }, ik('unduh'), 'Unduh templat Excel'),
      h('button', { class: 'btn garis', type: 'button', onclick: () => {
        const inp = h('input', { type: 'file', accept: '.xlsx,.csv,.txt,.xls', style: 'display:none', onchange: async () => {
          const f = inp.files && inp.files[0]; inp.remove(); if (!f) return;
          try {
            const r = L.santri.urai(await L.baca(f)); let b = r.baris;
            if (r.adaKolomKelas) { const cocok = b.filter(y => !y.kelas || L.santri.samaKelas(y.kelas, namaKelas(kelasId))); if (cocok.length) b = cocok; }
            if (!b.length) { toast('Tidak ada nama santri yang terbaca. Pastikan ada kolom "Nama Lengkap".'); return; }
            ta.value = b.map(y => [y.nis, y.nama, y.jk].join('\t')).join('\n'); ta.dispatchEvent(new Event('input'));
            dariFile = b; const lain = r.baris.length - b.length; pratinjau.textContent = b.length + ' santri terbaca dari ' + f.name + (lain ? ' (' + lain + ' baris untuk kelas lain dilewati)' : '') + '. Periksa lalu klik Tambahkan.';
          } catch (e) { toast((e && e.message) || 'File tidak bisa dibaca.'); }
        } });
        document.body.append(inp); inp.click();
      } }, ik('plus'), 'Unggah file Excel/CSV')) : null;
    const tutup = lembar('Isi daftar santri', [alatFile, h('p', { class: 'contoh', style: 'margin:0 0 10px' }, 'Cara cepat: unduh templat, isi di Excel, simpan, lalu unggah. Atau salin kolom NIS, Nama, dan L/P dari Excel (boleh hanya kolom Nama) dan tempel di bawah.'), ta, pratinjau],
      [h('button', { class: 'btn', onclick: () => {
        const d = dariFile || urai(); if (!d.length) { toast('Belum ada nama yang terbaca.'); return; }
        const ada = new Set(siswaKelas(kelasId).map(s => s.nama.toLowerCase()));
        let n = 0; d.forEach(x => { const k = x.nama.toLowerCase(); if (ada.has(k)) return; ada.add(k); simpan('siswa', { kelas_id: kelasId, nama: x.nama, nis: x.nis, jk: x.jk }); n++; });
        tutup(); toast(n + ' santri ditambahkan' + (d.length > n ? ' (' + (d.length - n) + ' nama sudah ada)' : '')); rute(true);
      } }, ik('cek'), 'Tambahkan')]);
  }

  /* ================= Rekap Wali Kelas ================= */
  function vWali() {
    const kls = daftar('kelas', k => k.wali === S.uid).sort(urutKelas);
    const isi = [kepalaHalaman('Rekap Wali Kelas', per().ta + ' ' + per().sem, '#beranda')];
    if (!kls.length) return isi.concat(kosong('Bapak/Ibu belum tercatat sebagai wali kelas', 'Atur wali kelas di menu Kelas & Santri → Ubah kelas.', h('a', { class: 'btn', href: '#kelas' }, 'Kelas & Santri')));
    const kId = kls.some(k => k.id === S.pref.waliKelas) ? S.pref.waliKelas : kls[0].id;
    const pk = h('select', { onchange: e => { S.pref.waliKelas = e.target.value; simpanPref(); rute(true); } }, kls.map(k => h('option', { value: k.id }, k.nama))); pk.value = kId;
    const ajar = daftar('ajar', a => a.kelas_id === kId && a.tahun_ajaran === per().ta && a.semester === per().sem);
    const idA = new Set(ajar.map(a => a.id));
    const pts = daftar('pertemuan', p => idA.has(p.ajar_id));
    const ss = siswaKelas(kId);
    const rows = ss.map((s, i) => {
      const c = { H: 0, S: 0, I: 0, A: 0, jam: 0, nilai: 0 };
      ajar.forEach(a => { const x = hitungHadir(a, pts.filter(p => p.ajar_id === a.id), [s.id]); KODE.concat('jam', 'nilai').forEach(k => { c[k] += x[k]; }); });
      return [i + 1, s.nis || '', s.nama, c.H, c.S, c.I, c.A, c.jam ? Math.round(c.nilai / c.jam * 100) + '%' : '-'];
    });
    const head = ['No', 'NIS', 'Nama', 'H (jam)', 'S', 'I', 'A', '% Hadir'];
    isi.push(h('div', { class: 'baris-alat' }, h('div', { class: 'lebar' }, pk),
      h('button', { class: 'btn garis', onclick: () => tampilCetak('Rekap Kehadiran Kelas', [['Kelas', namaKelas(kId)], ['Tahun ajaran', per().ta + ' ' + per().sem], ['Wali kelas', S.nama], ['Sumber', pts.length + ' pertemuan dari ' + ajar.length + ' mapel']], head, rows, 'rekap-wali-' + namaKelas(kId), '#wali') }, ik('cetak'), 'Cetak rekap')));
    isi.push(h('p', { class: 'contoh' }, 'Gabungan daftar hadir ' + ajar.length + ' mapel (' + pts.length + ' pertemuan) yang sudah tersinkron.'));
    const perhatian = rows.filter(r => r[6] >= 3);
    if (perhatian.length) isi.push(h('div', { class: 'pesan peringatan' }, h('b', null, 'Perlu perhatian: '), perhatian.map(r => r[2] + ' (Alpa ' + r[6] + ' jam)').join(', ')));
    isi.push(h('div', { class: 'kartu' }, h('div', { class: 'scroll' }, h('table', null, h('thead', null, h('tr', null, head.map((x, i) => h('th', { class: i >= 3 ? 'n' : i === 1 ? 'kol-nis' : null }, x)))),
      h('tbody', null, rows.map(r => h('tr', null, r.map((x, i) => h('td', { class: i >= 3 || i === 0 ? 'n' : i === 1 ? 'kol-nis' : null }, x)))))))));
    return isi;
  }

  /* ================= Bimbingan Guru Wali ================= */
  const bimbinganSaya = () => daftar('siswa', x => x.guru_wali === S.uid && DB.data.kelas[x.kelas_id] && !DB.data.kelas[x.kelas_id].dihapus)
    .sort((a, b) => urutKelasId(a.kelas_id, b.kelas_id) || urutNama(a, b));
  function vBimbingan() {
    const ss = bimbinganSaya();
    const isi = [kepalaHalaman('Bimbingan Guru Wali', per().ta + ' ' + per().sem + ' · ' + ss.length + ' santri', '#beranda')];
    if (!ss.length) return isi.concat(kosong('Belum ada santri bimbingan', 'Pembagian Guru Wali diatur Bidang Kurikulum. Santri yang dibimbing Bapak/Ibu akan muncul di sini otomatis.'));
    const ajarK = {}; daftar('ajar', a => a.tahun_ajaran === per().ta && a.semester === per().sem).forEach(a => { (ajarK[a.kelas_id] = ajarK[a.kelas_id] || []).push(a); });
    const rows = ss.map((s, i) => {
      const c = { H: 0, S: 0, I: 0, A: 0, jam: 0, nilai: 0 };
      (ajarK[s.kelas_id] || []).forEach(a => { const x = hitungHadir(a, pertemuanAjar(a.id), [s.id]); KODE.concat('jam', 'nilai').forEach(k => { c[k] += x[k]; }); });
      return [i + 1, s.nis || '', s.nama, namaKelas(s.kelas_id), c.S, c.I, c.A, c.jam ? Math.round(c.nilai / c.jam * 100) + '%' : '-'];
    });
    const head = ['No', 'NIS', 'Nama', 'Kelas', 'Sakit', 'Izin', 'Alpa', '% Hadir'];
    const perhatian = rows.filter(r => r[6] >= 3 || (r[7] !== '-' && parseInt(r[7], 10) < 75));
    isi.push(h('div', { class: 'baris-alat' }, h('p', { class: 'contoh lebar', style: 'margin:0' }, 'Kehadiran gabungan semua mapel di kelas santri (jumlah jam), dari daftar hadir yang sudah tersinkron.'),
      h('button', { class: 'btn garis', onclick: () => tampilCetak('Bimbingan Guru Wali', [['Guru Wali', S.nama], ['Tahun ajaran', per().ta + ' ' + per().sem], ['Jumlah santri', String(ss.length)]], head, rows, 'bimbingan-guru-wali', '#bimbingan', 4) }, ik('cetak'), 'Cetak')));
    if (perhatian.length) isi.push(h('div', { class: 'pesan peringatan' }, h('b', null, 'Perlu perhatian: '), perhatian.map(r => r[2] + ' (' + r[3] + (r[6] ? ', Alpa ' + r[6] + ' jam' : '') + (r[7] !== '-' ? ', hadir ' + r[7] : '') + ')').join('; ')));
    isi.push(h('div', { class: 'kartu' }, h('div', { class: 'scroll' }, h('table', null, h('thead', null, h('tr', null, head.map((x, i) => h('th', { class: i >= 4 ? 'n' : i === 1 ? 'kol-nis' : null }, x)))),
      h('tbody', null, rows.map(r => h('tr', null, r.map((x, i) => h('td', { class: i >= 4 || i === 0 ? 'n' : i === 1 ? 'kol-nis' : null }, x)))))))));
    return isi;
  }

  /* ================= Akun ================= */
  function vAkun() {
    const n = jmlAntre();
    const isi = [kepalaHalaman('Akun', null, '#beranda')];
    isi.push(h('div', { class: 'kartu' }, h('dl', { class: 'info-tabel' }, [['Nama', S.nama], ['Email', S.email || '-'], ['Peran', S.peran], ['Program mengajar', (programGuru() || 'Belum ada pembagian mengajar').replace(/^Guru /, '')], ['Mode', S.mode === 'demo' ? 'Mode coba (data contoh di perangkat ini)' : 'Akun sekolah']].map(([k, v]) => [h('dt', null, k), h('dd', null, v)]))));
    // Sinkron
    const ket = S.mode === 'demo' ? 'Mode coba tidak mengirim data ke server.'
      : (navigator.onLine ? '' : 'Perangkat sedang offline. ') + (n ? n + ' perubahan menunggu dikirim. ' : 'Semua perubahan sudah terkirim. ') + (S.terakhir ? 'Sinkron terakhir: ' + new Date(S.terakhir).toLocaleString('id-ID') + '.' : '');
    isi.push(h('div', { class: 'kartu' }, h('h3', { style: 'margin:0 0 6px' }, 'Penyimpanan data'), h('p', { style: 'margin:0 0 6px' }, ket),
      h('p', { class: 'contoh', style: 'margin:0 0 10px' }, 'Semua isian langsung tersimpan di perangkat ini, jadi aman walau sinyal putus. Begitu online, data dikirim otomatis ke server sekolah.'),
      ...bannerGalat(),
      S.mode === 'online' ? h('button', { class: 'btn garis', onclick: async () => { await sinkron(); toast(S.galat && S.galat !== 'jaringan' ? 'Belum berhasil tersinkron' : navigator.onLine ? 'Sinkron selesai' : 'Sedang offline'); rute(true); } }, ik('sinkron'), 'Sinkron sekarang')
        : h('button', { class: 'btn garis', onclick: async () => { if (await tanya('Kembalikan data coba ke awal? Semua isian mode coba dihapus.', 'Ya, atur ulang')) { try { localStorage.removeItem(KUNCI); } catch (e2) { /* abaikan */ } muatLokal(); isiContoh(); location.hash = '#beranda'; rute(true); toast('Data coba diatur ulang'); } } }, ik('sinkron'), 'Atur ulang data coba')));
    if (S.mode === 'online') {
      const nm = h('input', { value: S.nama });
      isi.push(h('div', { class: 'kartu' }, h('h3', { style: 'margin:0 0 10px' }, 'Nama tampilan'), medan('Nama lengkap & gelar', nm, 'Tampil di daftar nilai, daftar hadir, dan tanda tangan cetakan.'),
        h('button', { class: 'btn', onclick: async (e) => {
          const v = nm.value.trim(); if (!v) { toast('Nama tidak boleh kosong.'); return; }
          e.target.disabled = true;
          const { error } = await S.sb.rpc('ubah_nama_saya', { nama_baru: v });
          e.target.disabled = false;
          if (error) { toast('Gagal menyimpan nama. Periksa koneksi.'); return; }
          S.nama = v; tulis('dmguru:akun', JSON.stringify({ uid: S.uid, nama: S.nama, email: S.email, peran: S.peran, admin: S.admin, kurikulum: S.kurikulum, bisaPanel: S.bisaPanel })); kerangka(); rute(true); toast('Nama tersimpan');
        } }, 'Simpan nama')));
      const lama = h('input', { type: 'password', autocomplete: 'current-password' }), baru = h('input', { type: 'password', autocomplete: 'new-password' }), ulang = h('input', { type: 'password', autocomplete: 'new-password' });
      isi.push(h('div', { class: 'kartu' }, h('h3', { style: 'margin:0 0 10px' }, 'Ganti password'), medan('Password lama', lama), medan('Password baru', baru, 'Minimal 8 karakter.'), medan('Ulangi password baru', ulang),
        h('button', { class: 'btn', onclick: async (e) => {
          if (baru.value.length < 8) { toast('Password baru minimal 8 karakter.'); return; }
          if (baru.value !== ulang.value) { toast('Ulangan password tidak sama.'); return; }
          e.target.disabled = true;
          try {
            const c = await S.sb.auth.signInWithPassword({ email: S.email, password: lama.value }); if (c.error) throw new Error('lama');
            const r = await S.sb.auth.updateUser({ password: baru.value }); if (r.error) throw r.error;
            lama.value = baru.value = ulang.value = ''; toast('Password berhasil diganti');
          } catch (er) { toast(er.message === 'lama' ? 'Password lama salah.' : 'Gagal mengganti password. Periksa koneksi.'); }
          e.target.disabled = false;
        } }, 'Ganti password')));
    }
    const aksi = [];
    if (S.pasang) aksi.push(h('button', { class: 'btn emas', onclick: async () => { S.pasang.prompt(); await S.pasang.userChoice; S.pasang = null; rute(true); } }, ik('unduh'), 'Pasang di layar utama HP'));
    if (S.mode === 'online') aksi.push(h('button', { class: 'btn bahaya', onclick: keluar }, ik('keluar'), 'Keluar'));
    const versi = h('div');
    if (window.DMVersi && DMVersi.shalat) DMVersi.shalat((buka) => h('div', { class: 'kartu', style: 'margin-top:14px' }, h('h3', { style: 'margin:0 0 6px' }, 'Waktu shalat dan arah kiblat'),
      h('p', { style: 'margin:0 0 10px' }, 'Jadwal shalat, kompas kiblat, dan pengingat. Layar ini juga terbuka saat widget waktu shalat diketuk.'), h('button', { class: 'btn garis', onclick: buka }, ik('kompas'), 'Buka')), versi);
    if (window.DMVersi) DMVersi.pasang((v, periksa) => h('div', { class: 'kartu', style: 'margin-top:14px' }, h('h3', { style: 'margin:0 0 6px' }, 'Aplikasi Android'),
      h('p', { style: 'margin:0 0 10px' }, 'Versi terpasang: ' + v), h('button', { class: 'btn garis', onclick: periksa }, ik('sinkron'), 'Periksa pembaruan')), versi);
    isi.push(versi);
    if (aksi.length) isi.push(h('div', { class: 'kartu' }, h('div', { class: 'aksi', style: 'margin:0' }, aksi)));
    return isi;
  }
  async function keluar() {
    if (jmlAntre() && !(await tanya('Masih ada ' + jmlAntre() + ' perubahan yang belum terkirim ke server. Jika keluar sekarang, perubahan itu tetap tersimpan di perangkat ini dan terkirim saat Anda masuk lagi. Keluar?', 'Ya, keluar'))) return;
    try { await S.sb.auth.signOut(); } catch (e) { /* abaikan */ }
    try { localStorage.removeItem('dmguru:akun'); } catch (e) { /* abaikan */ }
    location.replace(location.pathname);
  }

  /* ================= Rute ================= */
  const tidakDitemukan = () => [kepalaHalaman('Tidak ditemukan', null, '#beranda'), kosong('Data tidak ditemukan', 'Mungkin sudah dihapus.', h('a', { class: 'btn', href: '#beranda' }, 'Ke beranda'))];
  const AKTIF = { beranda: 'beranda', jadwal: 'jadwal', hadir: 'hadir', pertemuan: 'hadir', rekap: 'hadir', realisasi: 'hadir', pantau: 'pantau', rencana: 'rencana', nilai: 'nilai', komponen: 'nilai', tugas: 'tugas', ujian: 'ujian', soal: 'soal', naskah: 'soal', dokumen: 'dokumen', ajar: 'ajar', kelas: 'kelas', wali: 'wali', bimbingan: 'bimbingan', akun: 'akun' };
  let hashLalu = '';
  function rute(tetap) {
    if (!elMain) return;
    if (window.__tunda) window.__tunda();
    if (!tetap && window.__kotor && window.__kotor() && hashLalu && location.hash !== hashLalu) {
      const ke = location.hash; history.replaceState(null, '', hashLalu);
      tanya('Isian pertemuan belum disimpan. Tinggalkan halaman ini?', 'Tinggalkan', true).then(ok => { if (ok) { window.__kotor = null; location.hash = ke; } });
      return;
    }
    if (!tetap) window.__kotor = null;
    else if (window.__kotor && window.__kotor()) return; // jangan timpa isian yang belum disimpan saat data tersinkron
    const m = (location.hash.slice(1) || 'beranda').match(/^([a-z]+)(?:-([0-9a-z]{8}-[0-9a-z]{4}-[0-9a-z]{4}-[0-9a-z]{4}-[0-9a-z]{12}))?(?:-(\d+))?$/);
    const r = m ? m[1] : 'beranda', id = m && m[2], ke = m && m[3];
    // Menu Ujian Online: jangan tampilkan halaman perantara — tetap di halaman sebelumnya lalu langsung pindah
    if (r === 'ujian' && !tetap && !ujianCadangan && hashLalu && hashLalu !== '#ujian' && S.mode === 'online') {
      history.replaceState(null, '', hashLalu);
      bukaUjianLangsung();
      return;
    }
    const cadangan = ujianCadangan; ujianCadangan = false;
    let isi;
    switch (r) {
      case 'jadwal': isi = vJadwal(); break;
      case 'hadir': isi = id ? vHadirAjar(id) : vHadirDaftar(); break;
      case 'pertemuan': isi = id ? vPertemuan(id, ke) : vHadirDaftar(); break;
      case 'rekap': isi = id ? vRekapGrid(id) : vHadirDaftar(); break;
      case 'realisasi': isi = id ? vRealisasi(id) : vHadirDaftar(); break;
      case 'pantau': isi = vPantau(); break;
      case 'rencana': isi = id ? vRencana(id) : vRencanaDaftar(); break;
      case 'nilai': isi = id ? vNilai(id) : vNilaiDaftar(); break;
      case 'komponen': isi = id ? vKomponen(id) : vNilaiDaftar(); break;
      case 'tugas': isi = vTugas(); break;
      case 'ujian': isi = vUjian(!tetap && !cadangan); break;
      case 'soal': isi = vSoal(); break;
      case 'naskah': isi = vNaskah(); break;
      case 'dokumen': isi = vDokumen(); break;
      case 'ajar': isi = vAjar(); break;
      case 'kelas': isi = id ? vKelasDetail(id) : vKelas(); break;
      case 'wali': isi = vWali(); break;
      case 'bimbingan': isi = vBimbingan(); break;
      case 'akun': isi = vAkun(); break;
      case 'cetak': isi = vCetak(); break;
      default: isi = vBeranda();
    }
    const y = window.scrollY;
    elMain.replaceChildren(...[].concat(isi).filter(Boolean));
    const aktif = AKTIF[r] || 'beranda';
    elLaci.querySelectorAll('nav a[data-r]').forEach(a => a.classList.toggle('aktif', a.dataset.r === aktif));
    if (tetap) window.scrollTo(0, y); else window.scrollTo(0, 0);
    hashLalu = location.hash;
  }

  /* ================= Masuk ================= */
  function pesanGalat(e) {
    const m = (e && (e.message || e.error_description)) || String(e);
    if (/invalid login credentials/i.test(m)) return 'Email atau password salah.';
    if (/email not confirmed/i.test(m)) return 'Email belum dikonfirmasi. Hubungi admin sekolah.';
    if (/failed to fetch|network/i.test(m)) return 'Tidak ada koneksi internet. Periksa sinyal lalu coba lagi.';
    if (/rate limit|too many/i.test(m)) return 'Terlalu banyak percobaan. Tunggu beberapa menit.';
    return m;
  }
  function tampilMasuk() {
    const err = h('div');
    const email = h('input', { type: 'email', required: true, autocomplete: 'username', inputmode: 'email', placeholder: 'nama@email.com' });
    const pw = h('input', { type: 'password', required: true, autocomplete: 'current-password' });
    const btn = h('button', { class: 'btn penuh', type: 'submit' }, 'Masuk');
    const form = h('form', { onsubmit: async (e) => {
      e.preventDefault(); err.replaceChildren(); btn.disabled = true; btn.textContent = 'Memproses…';
      try {
        const r = await S.sb.auth.signInWithPassword({ email: email.value.trim(), password: pw.value });
        if (r.error) throw r.error;
        await masuk(r.data.user);
      } catch (ex) { btn.disabled = false; btn.textContent = 'Masuk'; err.replaceChildren(h('div', { class: 'pesan galat' }, pesanGalat(ex))); }
    } }, medan('Email', email), medan('Password', pw), err, btn);
    app.replaceChildren(h('div', { class: 'masuk' }, h('div', { class: 'kotak-masuk' },
      h('img', { src: '../assets/logo.png', alt: 'Logo Darul Marhamah' }), h('h1', null, 'Portal Guru'),
      h('p', { class: 'sub' }, "SMP & SMA IT Darul Marhamah Al-Qur'an Boarding School"), form,
      h('p', { class: 'contoh', style: 'text-align:center;margin:16px 0 0' }, 'Pakai akun yang sama dengan Panel Admin. Akun guru dibuat oleh admin sekolah. ', h('a', { href: '../admin/#lupa' }, 'Lupa password?')),
      h('p', { style: 'text-align:center;margin:10px 0 0;font-size:14px' }, h('a', { href: '?coba' }, 'Lihat mode coba tanpa akun')))));
  }
  async function masuk(user, tanpaSesi) {
    S.mode = 'online'; S.uid = user.id; S.email = user.email || '';
    KUNCI = 'dmguru:' + user.id; muatLokal();
    try { S.guru = JSON.parse(baca(KUNCI + ':guru') || '{}') || {}; } catch (e) { S.guru = {}; }
    const tersimpan = (() => { try { return JSON.parse(baca('dmguru:akun') || 'null'); } catch (e) { return null; } })();
    if (tersimpan && tersimpan.uid === user.id) { S.nama = tersimpan.nama; S.peran = tersimpan.peran; S.admin = !!tersimpan.admin; S.kurikulum = !!tersimpan.kurikulum; S.bisaPanel = !!tersimpan.bisaPanel; }
    else { S.nama = (user.user_metadata && user.user_metadata.nama) || S.email.split('@')[0]; S.peran = 'Guru'; }
    if (navigator.onLine && !tanpaSesi) {
      // Cek profil maks. 8 detik: bila internet mati/kuota habis, langsung buka dengan data tersimpan.
      const cekProfil = async () => {
        const { data: p } = await S.sb.from('profil').select('nama, peran, aktif').eq('id', user.id).maybeSingle();
        if (p) {
          S.nama = p.nama || S.nama;
          const { data: r } = await S.sb.from('peran').select('nama, akses').eq('kode', p.peran).maybeSingle();
          S.peran = (r && r.nama) || p.peran;
          const akses = (r && r.akses) || [];
          S.admin = akses.includes('*');
          S.kurikulum = S.admin || akses.includes('kurikulum');
          S.bisaPanel = S.admin || akses.some(a => a !== 'aplikasi_guru');
          if (p.peran === 'menunggu' || !p.aktif) return 'Akun Anda sedang menunggu persetujuan admin atau dinonaktifkan. Hubungi admin sekolah.';
          const { data: boleh } = await S.sb.rpc('boleh', { bagian: 'aplikasi_guru' });
          if (boleh === false) S.galat = 'akses';
        } else return 'Akun ini bukan akun guru/staf. Calon santri silakan membuka dasbor PPDB.';
        return null;
      };
      try { const tolak = await batasWaktu(cekProfil(), 8000); if (tolak) return halamanTolak(tolak); }
      catch (e) { /* offline / lambat: pakai data tersimpan */ }
    }
    tulis('dmguru:akun', JSON.stringify({ uid: S.uid, nama: S.nama, email: S.email, peran: S.peran, admin: S.admin, kurikulum: S.kurikulum, bisaPanel: S.bisaPanel }));
    tulis('dm-aplikasi-terakhir', 'guru');
    try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {}); } catch (e) { /* abaikan */ }
    mulaiAplikasi();
    muatGuru(); sinkron();
  }
  function halamanTolak(pesan) {
    app.replaceChildren(h('div', { class: 'masuk' }, h('div', { class: 'kotak-masuk' }, h('img', { src: '../assets/logo.png', alt: '' }), h('h1', null, 'Portal Guru'),
      h('div', { class: 'pesan peringatan', style: 'margin-top:16px' }, pesan), h('button', { class: 'btn penuh', onclick: keluar }, 'Keluar'))));
  }
  function mulaiAplikasi() {
    kerangka(); rute();
    window.addEventListener('hashchange', () => rute());
    // Klik menu/ubin Ujian Online → langsung buka (tanpa menambah riwayat / halaman perantara)
    document.addEventListener('click', (e) => {
      const a = e.target.closest && e.target.closest('a[href="#ujian"]');
      if (!a || S.mode !== 'online' || e.ctrlKey || e.metaKey || e.shiftKey || e.button) return;
      e.preventDefault(); bukaUjianLangsung();
    });
    // Kembali dari Ujian Online (halaman dipulihkan dari cache browser) → tampilkan ulang sesuai alamat
    window.addEventListener('pageshow', (e) => { if (e.persisted) { tandaMembuka(false); rute(true); } });
    const tundaSimpan = () => { if (window.__tunda) window.__tunda(); };
    window.addEventListener('pagehide', tundaSimpan);
    window.addEventListener('beforeprint', tundaSimpan);
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') tundaSimpan(); });
    window.addEventListener('online', () => { S.online = true; statusSinkron(); jadwalkanSinkron(200); });
    window.addEventListener('offline', () => { S.online = false; statusSinkron(); if (!aktifMengetik()) rute(true); });
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') jadwalkanSinkron(300); });
    setInterval(() => jadwalkanSinkron(0), 60000);
    window.addEventListener('beforeunload', (e) => { if (window.__kotor && window.__kotor()) { e.preventDefault(); e.returnValue = ''; } });
  }
  function mulaiDemo() {
    S.mode = 'demo'; S.uid = 'demo-guru'; S.nama = 'Ustadz Ahmad Fauzi, S.Pd.'; S.email = 'contoh@darulmarhamahabs.my.id'; S.peran = 'Guru (contoh)'; S.admin = false; S.kurikulum = false;
    KUNCI = 'dmguru:demo'; muatLokal();
    if (!daftar('kelas').length) isiContoh();
    mulaiAplikasi();
  }

  /* ================= Data contoh (mode coba) ================= */
  function isiContoh() {
    let seed = 7; const acak = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
    const sv = (t, r) => { r.id = r.id || uuid(); r.diubah = new Date().toISOString(); r.dihapus = false; if (MILIK.includes(t)) r.guru_id = S.uid; DB.data[t][r.id] = r; return r; };
    const P = periodeBawaan(); S.pref.periode = P; simpanPref();
    const putra = ['Abdurrahman Hakim', 'Ahmad Zaki Ramadhan', 'Fauzan Akbar', 'Hamzah Abdullah', 'Ilham Maulana', 'Khalid Syahputra', 'Muhammad Fathan', 'Muhammad Rizky', 'Naufal Arkan', 'Rafi Ahsan', 'Umar Faruq', 'Yusuf Habibi'];
    const putri = ['Aisyah Nur Azizah', 'Fatimah Zahira', 'Hafshah Kamila', 'Hanifah Zahra', 'Khadijah Salsabila', 'Maryam Hasanah', 'Nabila Putri', 'Raihanah Amira', 'Salma Khairunnisa', 'Syifa Nurul Huda', 'Zahra Aulia', 'Zainab Husna'];
    const k1 = sv('kelas', { nama: 'VII A Putra', jenjang: 'SMP', tahun_ajaran: P.ta, wali: S.uid, dibuat_oleh: S.uid });
    const k2 = sv('kelas', { nama: 'VIII B Putri', jenjang: 'SMP', tahun_ajaran: P.ta, wali: null, dibuat_oleh: S.uid });
    const k3 = sv('kelas', { nama: 'X Putri', jenjang: 'SMA', tahun_ajaran: P.ta, wali: null, dibuat_oleh: S.uid });
    let nis = 1;
    [[k1, putra, 'L'], [k2, putri, 'P'], [k3, putri.slice().reverse(), 'P']].forEach(([k, nm, jk], ix) => nm.forEach(n => sv('siswa', { kelas_id: k.id, nama: ix === 2 ? n.split(' ').reverse().join(' ') : n, nis: (ix === 2 ? '2425' : '2526') + String(nis++).padStart(3, '0'), jk })));
    siswaKelas(k2.id).slice(0, 6).concat(siswaKelas(k3.id).slice(0, 4)).forEach(x => { x.guru_wali = S.uid; }); // contoh santri bimbingan Guru Wali
    const hk = hariKe(new Date());
    const jdw = [[1, 4], [2, 6], [3, 5]];
    if (![].concat(...jdw).includes(hk)) jdw[2].push(hk);
    const materiMtk = ['Orientasi & kesepakatan belajar', 'Bilangan bulat dan operasinya', 'Bilangan pecahan', 'Operasi hitung pecahan', 'Himpunan: pengertian & notasi', 'Operasi himpunan & diagram Venn', 'Bentuk aljabar', 'Operasi bentuk aljabar', 'Penilaian Tengah Semester', 'Persamaan linear satu variabel', 'Pertidaksamaan linear satu variabel', 'Perbandingan senilai', 'Perbandingan berbalik nilai', 'Aritmetika sosial', 'Garis dan sudut', 'Penilaian Akhir Semester'];
    const materiInf = ['Orientasi & etika digital', 'Berpikir komputasional', 'Algoritma dan diagram alir', 'Pengenalan pemrograman blok', 'Variabel & tipe data', 'Percabangan', 'Perulangan', 'Proyek mini: kalkulator', 'Penilaian Tengah Semester', 'Analisis data dengan spreadsheet', 'Rumus & fungsi', 'Visualisasi data', 'Jaringan komputer & internet', 'Keamanan data pribadi', 'Proyek akhir', 'Penilaian Akhir Semester'];
    const a1 = sv('ajar', { kelas_id: k1.id, mapel: 'Matematika', kode: 'MTK-7', tahun_ajaran: P.ta, semester: P.sem, target: 16, kkm: 75, jp: 4, blok: 2, jadwal: jdw[0].map((d, i) => ({ hari: d, mulai: i ? '10:15' : '07:30', selesai: i ? '11:45' : '09:00', ruang: 'R. 7A' })), komponen: KOMPONEN_BAWAAN(), rencana: { link: 'https://drive.google.com/', materi: materiMtk } });
    const materi8 = ['Orientasi & kesepakatan belajar', 'Pola bilangan', 'Barisan & deret', 'Koordinat Kartesius', 'Posisi titik & garis', 'Relasi', 'Fungsi', 'Grafik fungsi', 'Penilaian Tengah Semester', 'Gradien', 'Persamaan garis lurus', 'SPLDV: substitusi', 'SPLDV: eliminasi', 'Teorema Pythagoras', 'Tripel Pythagoras', 'Penilaian Akhir Semester'];
    const a2 = sv('ajar', { kelas_id: k2.id, mapel: 'Matematika', kode: 'MTK-8', tahun_ajaran: P.ta, semester: P.sem, target: 16, kkm: 75, jp: 3, blok: 2, jadwal: jdw[1].map((d, i) => ({ hari: d, mulai: '09:15', selesai: i ? '09:55' : '10:35', ruang: 'R. 8B', jp: i ? 1 : 2 })), komponen: KOMPONEN_BAWAAN(), rencana: { link: '', materi: materi8 } });
    const a3 = sv('ajar', { kelas_id: k3.id, mapel: 'Informatika', kode: 'INF-10', tahun_ajaran: P.ta, semester: P.sem, target: 16, kkm: 78, jp: 2 * jdw[2].length, blok: 2, jadwal: jdw[2].map(d => ({ hari: d, mulai: '13:00', selesai: '14:30', ruang: 'Lab Komputer', jp: 2 })), komponen: KOMPONEN_BAWAAN(), rencana: { link: '', materi: materiInf } });
    // Kelas ajar baru dari Bidang Kurikulum: RPS belum diisi → daftar hadir masih terkunci
    sv('ajar', { kelas_id: k2.id, mapel: 'Informatika', kode: 'INF-8', tahun_ajaran: P.ta, semester: P.sem, target: 16, kkm: 75, jp: 2, blok: 2, jadwal: [{ hari: jdw[1][0], mulai: '13:00', selesai: '14:20', ruang: 'Lab Komputer', jp: 2 }], komponen: KOMPONEN_BAWAAN(), rencana: { link: '', materi: materiInf.slice(0, 5) } });
    // Pertemuan lampau: satu pertemuan = satu pekan, tiap jam bertanggal sesuai hari jadwalnya
    [[a1, 7], [a2, 6], [a3, 5]].forEach(([a, jml]) => {
      const jamA = jamAjar(a); const senin = new Date(); senin.setDate(senin.getDate() - (hariKe(senin) - 1) - 7 * jml);
      const ss = siswaKelas(a.kelas_id);
      for (let i = 0; i < jml; i++) {
        const tglJ = jamA.map(x => { const d = new Date(senin); d.setDate(d.getDate() + 7 * i + (x.hari || 1) - 1); return tglLokal(d); });
        const hadir = { _tgl: tglJ }; ss.forEach(s => { let kd = ''; let sebelum = ''; jamA.forEach((x, j) => { const r = acak(); const k = j && x.hari === jamA[j - 1].hari && r < 0.9 ? sebelum : r < 0.9 ? 'H' : r < 0.94 ? 'S' : r < 0.98 ? 'I' : 'A'; kd += k; sebelum = k; }); hadir[s.id] = kd; });
        const t = tglJ[0];
        sv('pertemuan', { ajar_id: a.id, kelas_id: a.kelas_id, ke: i + 1, tanggal: t, materi: (a.rencana.materi[i] || 'Latihan soal & pembahasan'), kegiatan: ['Ceramah singkat, latihan soal, diskusi kelompok', 'Tanya jawab dan kerja berpasangan', 'Praktik dan presentasi kelompok'][i % 3], catatan: '', hadir, tautan: i % 3 === 1 ? ['https://drive.google.com/', 'https://www.youtube.com/'] : [] });
      }
    });
    // Nilai sebagian untuk Matematika VII A
    const data = {};
    siswaKelas(k1.id).forEach((s, i) => { const b = 68 + Math.round(acak() * 28); data[s.id] = { k1: Math.min(100, b + 5), k2: Math.min(100, b + Math.round(acak() * 8)), k3: Math.min(100, b + Math.round(acak() * 6) - 2), k4: i < 10 ? Math.min(100, b - 4 + Math.round(acak() * 10)) : undefined }; if (data[s.id].k4 === undefined) delete data[s.id].k4; });
    sv('nilai', { ajar_id: a1.id, kelas_id: k1.id, data, terbit: false });
    const tgl = (n) => { const d = new Date(); d.setDate(d.getDate() + n); return tglLokal(d); };
    sv('tugas', { ajar_id: a1.id, kelas_id: k1.id, judul: 'Latihan soal operasi pecahan', jenis: 'Tugas', tanggal: tgl(-9), tenggat: tgl(-6), isi: 'Kerjakan buku paket hal. 52 no. 1–10.', tautan: '' });
    sv('tugas', { ajar_id: a1.id, kelas_id: k1.id, judul: 'Ulangan harian Bab Aljabar', jenis: 'Ulangan Harian', tanggal: tgl(2), tenggat: null, isi: '', tautan: '' });
    sv('tugas', { ajar_id: a3.id, kelas_id: k3.id, judul: 'Proyek mini kalkulator', jenis: 'Proyek', tanggal: tgl(-3), tenggat: tgl(4), isi: 'Berkelompok 3 orang.', tautan: '' });
    [['Hasil dari -12 + 7 × 2 adalah …', ['2', '-10', '26', '-2'], 'A', 'Bab 1 Bilangan', 'VII'], ['Pecahan yang senilai dengan 3/4 adalah …', ['6/10', '9/12', '12/15', '15/18'], 'B', 'Bab 1 Bilangan', 'VII'],
      ['Jika A = {1, 2, 3, 4} dan B = {3, 4, 5}, maka A ∩ B adalah …', ['{1, 2}', '{3, 4}', '{1, 2, 3, 4, 5}', '{5}'], 'B', 'Bab 2 Himpunan', 'VII'], ['Bentuk sederhana dari 3x + 5y − x + 2y adalah …', ['2x + 7y', '4x + 7y', '2x + 3y', '3x + 7y'], 'A', 'Bab 3 Aljabar', 'VII'],
      ['Nilai x yang memenuhi 2x + 5 = 17 adalah …', ['5', '6', '7', '11'], 'B', 'Bab 4 PLSV', 'VII']].forEach(([q, o, k, b, t]) => sv('soal', { mapel: 'Matematika', tingkat: t, bab: b, jenis: 'PG', pertanyaan: q, opsi: o, kunci: k, pembahasan: '' }));
    sv('soal', { mapel: 'Matematika', tingkat: 'VII', bab: 'Bab 2 Himpunan', jenis: 'Esai', pertanyaan: 'Dalam satu kelas terdapat 30 santri. 18 santri suka futsal, 15 suka memanah, dan 7 suka keduanya. Berapa santri yang tidak suka keduanya? Gambarkan diagram Venn-nya.', opsi: [], kunci: '30 − (18 + 15 − 7) = 4 santri', pembahasan: '' });
    sv('dokumen', { ajar_id: a1.id, judul: 'Modul Ajar Matematika Kelas VII Semester 1', jenis: 'Modul Ajar / RPP', tautan: 'https://drive.google.com/' });
    sv('dokumen', { ajar_id: null, judul: 'Program Semester (Promes) ' + P.ta, jenis: 'Promes', tautan: 'https://drive.google.com/' });
    simpanLokal();
  }

  /* ================= Mulai ================= */
  window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); S.pasang = e; });
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('../sw.js').catch(() => {});
  async function mulai() {
    const minta = /[?&]coba\b/.test(location.search);
    let cfg = null;
    if (!minta) {
      try { const r = await batasWaktu(fetch('../admin/konfigurasi.json', { cache: 'no-store' }), 6000); if (r.ok) cfg = await r.json(); } catch (e) { /* offline / pratinjau */ }
      if (cfg && cfg.url) tulis('dmguru:cfg', JSON.stringify(cfg));
      else { try { cfg = JSON.parse(baca('dmguru:cfg') || 'null'); } catch (e) { cfg = null; } }
    }
    if (minta || !cfg || !cfg.url || !window.supabase) return mulaiDemo();
    const ref = new URL(cfg.url).hostname.split('.')[0];
    const kunciSesi = 'sb-' + ref + '-auth-token';
    S.sb = window.supabase.createClient(cfg.url, cfg.anonKey, { auth: { storageKey: kunciSesi, detectSessionInUrl: false }, global: { fetch: fetchBatas } });
    let user = null, tanpaSesi = false;
    try { const { data } = await batasWaktu(S.sb.auth.getSession(), 6000); user = data.session && data.session.user; } catch (e) { /* abaikan */ }
    if (!user && (!navigator.onLine || baca(kunciSesi))) {
      tanpaSesi = true;
      // Offline / kuota habis dan token kedaluwarsa (sesi masih tersimpan): tetap buka data yang tersimpan,
      // sinkron otomatis begitu internet tersambung dan sesi diperbarui.
      try { const ss = JSON.parse(baca(kunciSesi) || 'null'); const u = ss && (ss.user || (ss.currentSession && ss.currentSession.user)); if (u && u.id) user = u; } catch (e) { /* abaikan */ }
      if (!user) { try { const a = JSON.parse(baca('dmguru:akun') || 'null'); if (a && a.uid) user = { id: a.uid, email: a.email, user_metadata: { nama: a.nama } }; } catch (e) { /* abaikan */ } }
    }
    S.sb.auth.onAuthStateChange((ev) => { if (ev === 'SIGNED_OUT' && S.mode === 'online' && elMain) location.replace(location.pathname); });
    if (user) masuk(user, tanpaSesi); else tampilMasuk();
  }
  mulai();
})();
