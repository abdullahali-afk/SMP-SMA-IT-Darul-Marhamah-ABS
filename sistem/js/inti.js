/* Sistem Darul Marhamah: alat dasar dan penyimpanan.
 * Data disimpan di browser (localStorage) lewat DM.simpanan; halaman lain tidak menyentuh penyimpanan secara langsung.
 * Bila pengguna menyambungkannya, sambung.js menyamakan data itu dengan Portal Guru dan PPDB online.
 */
window.DM = {};
(function (DM) {
  'use strict';
  const IKON = {
    menu: 'M4 6h16M4 12h16M4 18h16', x: 'M18 6 6 18M6 6l12 12', beranda: 'M3 11l9-8 9 8M5 10v10h14V10',
    kalender: 'M8 2v4M16 2v4M3 9h18M5 4h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z',
    buku: 'M2 4h6a4 4 0 0 1 4 4v13a3 3 0 0 0-3-3H2zM22 4h-6a4 4 0 0 0-4 4v13a3 3 0 0 1 3-3h7z',
    santri: 'M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75',
    topi: 'M22 10 12 5 2 10l10 5 10-5zM6 12v5c3 2 9 2 12 0v-5', perisai: 'M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z',
    hati: 'M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8l1 1.1L12 21.2l7.8-7.7 1-1.1a5.5 5.5 0 0 0 0-7.8z',
    uang: 'M3 6h18v12H3zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM6 9v.01M18 15v.01', tas: 'M3 8h18v12H3zM8 8V5a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v3M3 13h18',
    kotak: 'M21 8 12 3 3 8v8l9 5 9-5zM3 8l9 5 9-5M12 13v8', formulir: 'M9 2h6v4H9zM16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2M9 12h6M9 16h6',
    bendera: 'M4 22V4M4 4c5-3 9 3 16 0v11c-7 3-11-3-16 0', gir: 'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM12 2v3M12 19v3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M2 12h3M19 12h3M4.9 19.1 7 17M17 7l2.1-2.1',
    cari: 'M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16zM21 21l-4.3-4.3', plus: 'M12 5v14M5 12h14', unduh: 'M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3',
    unggah: 'M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 8l5-5 5 5M12 3v12', cetak: 'M6 9V2h12v7M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2M6 14h12v8H6z',
    sampah: 'M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6', panah: 'M9 6l6 6-6 6', kembali: 'M19 12H5M12 19l-7-7 7-7', cek: 'M5 12l5 5L20 7',
    jam: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7v5l3 2',
    bulan: 'M21 13A9 9 0 1 1 11 3a7 7 0 0 0 10 10z', awas: 'M12 9v4M12 17v.01M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z',
    pesan: 'M21 11.5a8.4 8.4 0 0 1-12.3 7.5L3 21l2-5.7A8.500 8.500 0 1 1 21 11.5z', tautan: 'M14 4h6v6M20 4l-9 9M18 14v6H4V6h6', bahasa: 'M4 5h9M8 3v2c0 5-2 8-5 10M5 9c1 3 4 5 7 6M13 21l4.5-10L22 21M14.5 18h6'
  };
  function ik(n) {
    const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    for (const [k, v] of Object.entries({ viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': 2, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', class: 'ik', 'aria-hidden': 'true' })) s.setAttribute(k, v);
    const p = document.createElementNS('http://www.w3.org/2000/svg', 'path'); p.setAttribute('d', IKON[n] || IKON.formulir); s.append(p); return s;
  }
  function tambah(el, c) {
    if (c == null || c === false) return;
    if (Array.isArray(c)) { c.forEach(x => tambah(el, x)); return; }
    el.append(c.nodeType ? c : document.createTextNode(String(c)));
  }
  // Pembuat elemen: isi selalu teks biasa, sehingga data tidak pernah dibaca sebagai HTML
  function h(tag, at, ...isi) {
    const el = document.createElement(tag); let nilai;
    for (const k of Object.keys(at || {})) {
      const v = at[k]; if (v == null || v === false) continue;
      if (k.startsWith('on') && typeof v === 'function') el.addEventListener(k.slice(2), v);
      else if (k === 'class') el.className = v; else if (k === 'value') nilai = v;
      else el.setAttribute(k, v === true ? '' : v);
    }
    tambah(el, isi); if (nilai !== undefined) el.value = nilai; return el;
  }
  const pad = n => String(n).padStart(2, '0');
  const tgl = (d = new Date()) => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  const keTgl = s => { const [y, m, d] = String(s).split('-').map(Number); return new Date(y, m - 1, d || 1); };
  const geser = (s, n) => { const d = keTgl(s); d.setDate(d.getDate() + n); return tgl(d); };
  const selisih = (a, b) => Math.round((keTgl(b) - keTgl(a)) / 864e5);
  const HARI = ['Ahad', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
  const BULAN = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
  const fTgl = s => { if (!s) return '-'; const d = keTgl(s); return d.getDate() + ' ' + BULAN[d.getMonth()].slice(0, 3) + ' ' + d.getFullYear(); };
  // Awal bulan Hijriah menurut Kalender Hijriah Indonesia (Kemenag) 2026 dan 2027, mulai Rajab 1447. Di luar rentang ini dipakai kalender Ummul Qura dari peramban.
  const BULAN_H = ['Muharram', 'Safar', 'Rabiul Awal', 'Rabiul Akhir', 'Jumadil Awal', 'Jumadil Akhir', 'Rajab', "Sya'ban", 'Ramadhan', 'Syawal', "Dzulqa'dah", 'Dzulhijjah'];
  const AWAL_H = '2025-12-21 2026-01-20 2026-02-19 2026-03-21 2026-04-19 2026-05-18 2026-06-16 2026-07-16 2026-08-14 2026-09-13 2026-10-12 2026-11-11 2026-12-10 2027-01-09 2027-02-08 2027-03-10 2027-04-08 2027-05-08 2027-06-06 2027-07-06 2027-08-04 2027-09-02 2027-10-02 2027-10-31 2027-11-30 2027-12-29 2028-01-28'.split(' ');
  // Penyesuaian oleh sekolah: aturHijriah = { semua: n, bulan: { '1448-9': n } }. Tanda + menambah angka tanggal Hijriah, jadi awal bulannya lebih cepat.
  const aturH = () => D.aturHijriah || {}, geserSemua = () => aturH().semua || 0;
  function bulanH(i) {
    const b = (i + 6) % 12, t = 1447 + Math.floor((i + 6) / 12), kunci = t + '-' + (b + 1), k = (aturH().bulan || {})[kunci] || 0; return { b, t, kunci, k, mulai: geser(AWAL_H[i], -k - geserSemua()) };
  }
  // Bulan-bulan yang awalnya bisa disesuaikan sendiri-sendiri, beserta jumlah harinya
  const daftarBulanH = () => AWAL_H.slice(0, -1).map((_, i) => { const x = bulanH(i); x.hari = selisih(x.mulai, bulanH(i + 1).mulai); return x; });
  function hijriah(s) {
    if (s >= bulanH(0).mulai && s < bulanH(AWAL_H.length - 1).mulai) { let i = AWAL_H.length - 2; while (bulanH(i).mulai > s) i--; const x = bulanH(i); return { h: selisih(x.mulai, s) + 1, b: x.b, t: x.t }; }
    s = geser(s, geserSemua());
    try { const o = {}; for (const p of new Intl.DateTimeFormat('en-u-ca-islamic-umalqura-nu-latn', { day: 'numeric', month: 'numeric', year: 'numeric' }).formatToParts(keTgl(s))) o[p.type] = parseInt(p.value, 10); return o.day && o.month && o.year ? { h: o.day, b: o.month - 1, t: o.year } : null; } catch (e) { return null; /* peramban lama */ }
  }
  const fHijriah = s => { const x = s && hijriah(s); return x ? x.h + ' ' + BULAN_H[x.b] + ' ' + x.t + ' H' : ''; };
  const fTglP = s => { if (!s) return '-'; const d = keTgl(s); return HARI[d.getDay()] + ', ' + d.getDate() + ' ' + BULAN[d.getMonth()] + ' ' + d.getFullYear(); };
  const fBulan = s => { const d = keTgl(s + '-01'); return BULAN[d.getMonth()] + ' ' + d.getFullYear(); };
  const angka = (x, n = 0) => Number(x || 0).toLocaleString('id-ID', { maximumFractionDigits: n });
  const rp = x => 'Rp' + angka(x);
  // Id berbentuk uuid, sama dengan tabel di server
  const id = () => crypto.randomUUID ? crypto.randomUUID() : '10000000-1000-4000-8000-100000000000'.replace(/[018]/g, c => (c ^ crypto.getRandomValues(new Uint8Array(1))[0] & 15 >> c / 4).toString(16));

  /* ---------- Penyimpanan ---------- */
  const KUNCI = 'dm-sistem-v1';
  DM.simpanan = {
    baca() { try { return JSON.parse(localStorage.getItem(KUNCI)); } catch (e) { return null; } },
    tulis(d) { try { localStorage.setItem(KUNCI, JSON.stringify(d)); return true; } catch (e) { return false; } }
  };
  let D = { tabel: {}, akses: null, catatan: [] };
  let tunda, peta = {};
  const S = DM.S = { akun: '', prog: '', jenjang: '', anak: '', tema: '' };
  const tulisSekarang = () => { clearTimeout(tunda); tunda = 0; const ok = DM.simpanan.tulis(D); if (!ok) toast('Penyimpanan browser penuh. Unduh cadangan lalu hapus data lama.'); return ok; };
  const simpanNanti = () => { clearTimeout(tunda); tunda = setTimeout(tulisSekarang, 250); if (DM.saatSimpan) DM.saatSimpan(); };
  // Dipakai sambung.js setelah mengubah tabel langsung
  DM.segarkanPeta = t => { if (t) peta[t] = null; else peta = {}; }; DM.tulisSekarang = tulisSekarang;
  addEventListener('pagehide', () => { if (tunda) tulisSekarang(); });
  addEventListener('visibilitychange', () => { if (document.hidden && tunda) tulisSekarang(); });
  const semua = t => D.tabel[t] || (D.tabel[t] = []);
  function ambil(t, i) {
    if (!i) return null;
    if (!peta[t]) peta[t] = new Map(semua(t).map(r => [r.id, r]));
    return peta[t].get(i) || null;
  }
  function catat(aksi, t, teks) {
    D.catatan.unshift({ w: new Date().toISOString(), a: DM.akun().id, p: DM.akun().nama, aksi, t, teks: String(teks || '').slice(0, 80) });
    D.catatan.length = Math.min(D.catatan.length, 400);
  }
  function simpan(t, r, diam) {
    const ada = r.id && ambil(t, r.id);
    if (t === 'santri' && ada && 'kelas' in r && r.kelas !== ada.kelas) pindahNilai(ada.id, ada.kelas, r.kelas);
    if (ada) Object.assign(ada, r); else { r.id = r.id || id(); semua(t).unshift(r); }
    peta[t] = null; if (!diam) catat(ada ? 'mengubah' : 'menambah', t, DM.namaBaris(t, r)); simpanNanti(); return ada || r;
  }
  // Nilai disimpan per kelas, jadi harus ikut saat santri pindah kelas
  function pindahNilai(sid, dari, ke) {
    if (!dari || !ke) return;
    for (const a of DM.ajarPeriode(a => a.kelas === dari)) {
      const n = DM.barisNilai(a), t = n && n.data[sid] && DM.ajarPeriode(x => x.kelas === ke && x.mapel === a.mapel)[0]; if (!t) continue;
      const b = DM.barisNilai(t) || simpan('nilai', { ajar: t.id, data: {} }, true);
      b.data[sid] = n.data[sid]; delete n.data[sid];
    }
  }
  // Menyimpan banyak baris sebagai satu kegiatan; hasilnya fungsi untuk mengurungkan semuanya
  function simpanBanyak(t, baris, aksi, teks) {
    const balik = baris.map(r => { const a = r.id && ambil(t, r.id); if (!a) return null; const o = { id: a.id }; for (const k in r) o[k] = a[k] === undefined ? '' : a[k]; return o; });
    const baru = []; baris.forEach((r, i) => { const x = simpan(t, r, true); if (!balik[i]) baru.push(x.id); });
    catat(aksi, t, teks); simpanNanti();
    return () => { const b = new Set(baru); balik.forEach(o => o && simpan(t, o, true)); D.tabel[t] = semua(t).filter(r => !b.has(r.id)); peta[t] = null; catat('mengurungkan', t, teks); simpanNanti(); };
  }
  function hapus(t, i, diam) {
    const a = semua(t), n = a.findIndex(r => r.id === i); if (n < 0) return null;
    const [r] = a.splice(n, 1); peta[t] = null; if (!diam) catat('menghapus', t, DM.namaBaris(t, r)); simpanNanti();
    return () => { a.splice(n, 0, r); peta[t] = null; catat('mengembalikan', t, DM.namaBaris(t, r)); simpanNanti(); };
  }
  DM.gantiSemua = d => { D = DM.siapkan(d); peta = {}; tulisSekarang(); };
  DM.data = () => D;
  // Menjalankan f dengan tabel lain untuk sementara (dipakai saat membuat data contoh)
  DM.pinjam = (T, f) => { const lama = D; D = { tabel: T, catatan: [] }; peta = {}; try { return f(); } finally { D = lama; peta = {}; } };

  /* ---------- Pesan, unduhan, preferensi ---------- */
  function toast(teks, tombol, aksi) {
    const el = document.getElementById('toast'); el.replaceChildren(teks);
    if (tombol) el.append(h('button', { type: 'button', onclick: () => { el.className = ''; aksi(); } }, tombol));
    el.className = 'tampil'; clearTimeout(toast.t); toast.t = setTimeout(() => { el.className = ''; }, tombol ? 7000 : 2800);
  }
  function unduh(nama, isi, tipe) {
    const u = URL.createObjectURL(new Blob([isi], { type: tipe || 'text/csv;charset=utf-8' }));
    const a = h('a', { href: u, download: nama }); document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 4000);
  }
  // Pemisah titik koma agar rapi di Excel Indonesia; awalan ' mencegah isi dibaca sebagai rumus
  const keCSV = rows => '\ufeff' + rows.map(r => r.map(c => {
    let s = String(c == null ? '' : c); if (/^[=+@\t]/.test(s) || /^-\D/.test(s)) s = "'" + s;
    return /[;"\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
  }).join(';')).join('\r\n');
  const pref = {
    baca(k, b) { try { return JSON.parse(localStorage.getItem('dm-pref-' + k)) ?? b; } catch (e) { return b; } },
    tulis(k, v) { try { localStorage.setItem('dm-pref-' + k, JSON.stringify(v)); } catch (e) { /* mode privat */ } }
  };
  // Nomor HP disimpan seragam: 08… untuk Indonesia, +… untuk luar negeri. Yang tidak bisa dirapikan dibiarkan supaya ketahuan salahnya.
  const duaNomor = t => t.split(/[/,;&|]|\batau\b|\bdan\b/i).filter(x => x.replace(/\D/g, '').length > 6).length > 1;
  function rapiHp(v) {
    const t = String(v == null ? '' : v).trim(); if (!t || duaNomor(t) || /[a-z]/i.test(t)) return t; let d = t.replace(/\D/g, ''), luar = /^\(?\+/.test(t); if (d.startsWith('00')) { d = d.slice(2); luar = true; }
    return !d ? t : d.startsWith('62') ? '0' + d.slice(2).replace(/^0+/, '') : luar ? '+' + d : d.startsWith('8') ? '0' + d : d;
  }
  function salahHp(v) {
    const t = String(v == null ? '' : v).trim(); if (!t) return ''; if (duaNomor(t)) return 'Isi satu nomor saja di setiap kolom'; if (/^\d+([.,]\d+)?e\+?\d+$/i.test(t)) return 'Nomor terpotong oleh Excel, ketik ulang';
    const n = rapiHp(t); if (/^\+[1-9]\d{7,14}$/.test(n) || /^08\d{8,11}$/.test(n)) return ''; if (/[a-z]/i.test(t)) return 'Isi dengan angka saja'; return !n.startsWith('08') ? 'Nomor HP diawali 08 atau +62' : n.length < 10 ? 'Nomor kurang panjang' : 'Nomor terlalu panjang';
  }
  const wa = (no, teks) => 'https://wa.me/' + rapiHp(no).replace(/\D/g, '').replace(/^0/, '62') + (teks ? '?text=' + encodeURIComponent(teks) : '');
  const pukul = () => { const d = new Date(); return pad(d.getHours()) + ':' + pad(d.getMinutes()); };
  Object.assign(DM, { IKON, ik, h, tambah, pad, tgl, keTgl, geser, selisih, HARI, BULAN, BULAN_H, daftarBulanH, hijriah, fHijriah, fTgl, fTglP, fBulan, angka, rp, id, uuid: id, semua, ambil, simpan, simpanBanyak, hapus, simpanNanti, toast, unduh, keCSV, pref, wa, rapiHp, salahHp, pukul });
})(window.DM);
