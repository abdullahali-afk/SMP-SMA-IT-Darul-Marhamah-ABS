/* Sambungan dua arah ke Portal Guru dan PPDB online (Supabase). Mati sampai pengguna menyambungkannya.
 *
 * Cara kerja: untuk setiap baris yang berasal dari server disimpan "bayangan" = isi server terakhir (m) dan
 * bentuk kirimnya saat itu (c). Baris yang bentuk kirimnya sekarang berbeda dari c berarti diubah di sini.
 *   1. kirim() mengirim kolom yang berubah saja, dengan syarat baris di server belum diubah orang lain (diubah sama).
 *      Bila sudah berubah, isinya digabung per santri lalu dikirim lagi.
 *   2. tarik() mengambil baris yang berubah di server dan memasukkannya ke sini.
 * Batas program: akun satu program dan akun guru hanya mengambil baris dalam lingkup()-nya. Baris di luar itu tidak
 * pernah diminta, tidak disimpan di browser ini, dan tidak pernah dikirim. Lihat lingkupKini() dan saringan().
 * Hak akses tetap dijaga server: yang ditolak server dikembalikan seperti semula di sini, dan pengguna diberi tahu.
 */
(function (DM) {
  'use strict';
  const { semua, ambil, toast } = DM, PS = DM.petaSambung, { teks, salin, objek } = PS, KUNCI = 'dm-sambung', LAMA = 'dm-sistem-lama', JEDA = 20000, BATAS_HAPUS = 5;
  const srv = () => window.DM_SERVER || {};
  let sesi = null, B = null, jalan = false, lagi = false, kotor = true, waktu = 0, kunciTab = null, daftarGuruPada = 0, gambarTunda = false;
  const tahan = new Map(); // baris baru yang belum bisa dikirim: id -> { sidik, pesan, t, nama }
  const C = DM.sambung = { keadaan: 'putus', pesan: '', terakhir: 0, menunggu: 0, kabar: [], tanya: null, sesi: () => sesi, tahan };
  const boleh = a => !!sesi && (sesi.akses.includes('*') || sesi.akses.includes(a)), aktif = p => !!sesi && !!B && (p.ppdb ? boleh('pendaftar') : boleh('aplikasi_guru') || boleh('kurikulum'));
  // DM.daring('ppdb') / DM.daring('guru') / DM.daring(): apakah bagian itu sedang tersambung
  DM.daring = b => !!sesi && !!B && (!b || aktif({ ppdb: b === 'ppdb' })); C.boleh = boleh;

  /* ---------- Penyimpanan bayangan ---------- */
  const idb = f => new Promise((ya, tidak) => {
    let q; try { q = indexedDB.open('dm-sambung', 1); } catch (e) { return tidak(e); } q.onupgradeneeded = () => q.result.createObjectStore('x'); q.onerror = () => tidak(q.error);
    q.onsuccess = () => { const db = q.result, tx = db.transaction('x', 'readwrite'), r = f(tx.objectStore('x')); tx.oncomplete = () => { db.close(); ya(r && r.result); }; tx.onerror = tx.onabort = () => { db.close(); tidak(tx.error); }; };
  });
  const bacaB = () => idb(s => s.get('B')), kosongB = uid => ({ v: 2, uid, urut: 0, t: {}, k: {}, guru: {} }), bay = p => B.t[p.t] = B.t[p.t] || {};
  // Data ditulis lebih dulu, baru bayangannya. Bila data gagal tersimpan, bayangan tidak boleh maju:
  // selisihnya akan terbaca sebagai perubahan pengguna dan mengembalikan data lama ke server.
  async function simpanB() { B.urut++; DM.data().sambung = { uid: B.uid, urut: B.urut }; if (!DM.tulisSekarang()) throw { status: -2, message: 'Penyimpanan browser penuh, jadi sambungan dihentikan sementara. Unduh cadangan lalu kosongkan ruang browser.' }; await idb(s => { s.put(B, 'B'); }); }
  const simpanSesi = () => { if (sesi) localStorage.setItem(KUNCI, JSON.stringify(sesi)); else localStorage.removeItem(KUNCI); };

  /* ---------- Permintaan ke server ---------- */
  async function ambilUrl(jalur, o) {
    const ctl = new AbortController(), t = setTimeout(() => ctl.abort(), 25000); let r, isi;
    try { r = await fetch(srv().url + jalur, Object.assign({ signal: ctl.signal, cache: 'no-store' }, o)); isi = await r.text(); } catch (e) { throw { status: 0, message: 'Tidak ada sambungan internet.' }; } finally { clearTimeout(t); }
    let d = null; try { d = isi ? JSON.parse(isi) : null; } catch (e) { if (r.ok) throw { status: 0, message: 'Jawaban server tidak terbaca.' }; }
    if (!r.ok) throw { status: r.status, code: (d || {}).code || (d || {}).error_code, message: (d || {}).message || (d || {}).msg || (d || {}).error_description || 'Galat ' + r.status }; return d;
  }
  const masukAuth = (jenis, isi) => ambilUrl('/auth/v1/token?grant_type=' + jenis, { method: 'POST', headers: { apikey: srv().kunci, 'Content-Type': 'application/json' }, body: JSON.stringify(isi) });
  // Akun guru baru: sama seperti di Panel Admin, pendaftaran biasa lalu diaktifkan lewat fungsi server khusus Bidang Kurikulum
  C.daftarAkun = async ({ email, pw, nama }) => { const r = await ambilUrl('/auth/v1/signup', { method: 'POST', headers: { apikey: srv().kunci, 'Content-Type': 'application/json' }, body: JSON.stringify({ email, password: pw, data: { nama } }) }), u = r.user || r; if (!u.id || (u.identities && !u.identities.length)) throw { message: 'Email ini sudah terdaftar.' }; return u.id; };
  let segar = null;
  function segarkanToken() { return segar = segar || (async () => { try { const t = await masukAuth('refresh_token', { refresh_token: sesi.segar }); sesi.token = t.access_token; sesi.segar = t.refresh_token; sesi.habis = Date.now() + t.expires_in * 1000; simpanSesi(); } catch (e) { if (e.status >= 400 && e.status < 500 && e.status !== 429) throw { status: -1, message: 'Waktu masuk sudah habis. Masuk lagi supaya data tersambung kembali.' }; throw e; } finally { segar = null; } })(); }
  async function minta(jalur, o = {}, ulang) {
    if (sesi.habis - Date.now() < 60000) await segarkanToken(); const kepala = { apikey: srv().kunci, Authorization: 'Bearer ' + sesi.token }; if (o.isi !== undefined) kepala['Content-Type'] = 'application/json'; if (o.kembali) kepala.Prefer = 'return=representation';
    try { return await ambilUrl('/rest/v1/' + jalur, { method: o.cara || (o.isi !== undefined ? 'POST' : 'GET'), headers: kepala, body: o.isi !== undefined ? JSON.stringify(o.isi) : undefined }); } catch (e) { if (e.status === 401 && !ulang) { sesi.habis = 0; return minta(jalur, o, true); } throw e.status === 401 ? { status: -1, message: 'Waktu masuk sudah habis. Masuk lagi supaya data tersambung kembali.' } : e; }
  }
  C.minta = minta; C.asal = (t, i) => B && B.t[t] && B.t[t][i] ? B.t[t][i].m : null;
  const E = encodeURIComponent, jaringan = e => e.status === 0 || e.status === 408 || e.status === 429 || e.status >= 500 || e.status < 0, dalamId = (p, ids) => p.pk + '=in.(' + ids.join() + ')';
  // Halaman demi halaman menurut id, jadi baris yang berubah di tengah jalan tidak terlewat
  async function semuaBaris(p, pilih, saring) { const o = []; let akhir = ''; for (;;) { const a = await minta(p.t + '?select=' + pilih + '&order=' + p.pk + '.asc&limit=1000' + (saring || '') + (akhir ? '&' + p.pk + '=gt.' + E(akhir) : '')); o.push(...a); if (a.length < 1000) return o; akhir = a[a.length - 1][p.pk]; } }

  /* ---------- Lingkup akun ---------- */
  // null = semua program (admin, dan Bidang Kurikulum tanpa program). Selain itu: { kelas, prog, guru, sibuk }
  const satuProgram = () => boleh('kurikulum') && !boleh('*') && !!sesi.prog, penuhL = () => boleh('*') || (boleh('kurikulum') && !sesi.prog), kodeP = p => String(p || '').toLowerCase(), unik = a => [...new Set(a.filter(Boolean))].sort();
  async function potong(jalur, k, ids) { const o = []; for (let i = 0; i < ids.length; i += 80) o.push(...await minta(jalur + '&' + k + '=in.(' + ids.slice(i, i + 80).join() + ')')); return o; }
  async function lingkupKini() {
    if (penuhL() || !aktif(PS.ajar)) return null;
    if (satuProgram()) {
      const p = kodeP(sesi.prog), kelas = unik((await minta('ag_kelas?select=id&limit=1000&program=eq.' + p)).map(k => k.id)), akun = (await minta('rpc/ag_kurikulum_daftar_akun', { isi: {} })).filter(a => a.program === p);
      const ajar = await potong('ag_ajar?select=guru_id&dihapus=is.false&limit=1000', 'kelas_id', kelas), guru = unik(akun.map(a => a.id).concat(ajar.map(a => a.guru_id))), [ta, sm] = DM.periode().split(' ');
      // Guru yang juga mengajar di program lain: hanya jam sibuknya yang diminta
      const luar = kelas.length ? await potong('ag_ajar?select=guru_id,kelas_id,jp,jadwal&dihapus=is.false&limit=1000&tahun_ajaran=eq.' + E(ta) + '&semester=eq.' + E(sm) + '&kelas_id=not.in.(' + kelas.join() + ')', 'guru_id', guru) : [];
      const mati = luar.length ? new Set((await minta('ag_kelas?select=id&dihapus=is.true&limit=1000')).map(k => k.id)) : new Set(); // kelas yang sudah dihapus tidak menyibukkan guru
      return { kelas, prog: [p], guru, akun, sibuk: { periode: ta + ' ' + sm, isi: [].concat(...luar.filter(a => !mati.has(a.kelas_id)).map(a => (a.jadwal || []).map(e => ({ guru: a.guru_id, hari: +e.hari, mulai: e.mulai, selesai: e.selesai, jp: +e.jp || 1 })))) } };
    }
    // Guru: kelas yang diajar, kelas yang menjadi walinya, dan kelas santri bimbingannya
    const u = '=eq.' + sesi.uid + '&dihapus=is.false&limit=1000', [a, w, s] = [await minta('ag_ajar?select=kelas_id&guru_id' + u), await minta('ag_kelas?select=id&wali' + u), await minta('ag_siswa?select=kelas_id&guru_wali' + u)];
    const kelas = unik(a.concat(s).map(x => x.kelas_id).concat(w.map(x => x.id))); return { kelas, prog: unik((await potong('ag_kelas?select=id,program', 'id', kelas)).map(k => k.program)), guru: [sesi.uid], akun: [], sibuk: null };
  }
  const PER_KELAS = ['ag_siswa', 'ag_ajar', 'ag_pertemuan', 'ag_nilai', 'ag_tugas'], PER_GURU = ['ag_soal', 'ag_dokumen', 'ag_ketersediaan'];
  // Syarat permintaan untuk satu tabel menurut lingkup L; null = tidak ada yang perlu diminta
  function saringan(p, L) { if (!L || p.ppdb) return ''; const d = (k, a) => a.length ? '&' + k + '=in.(' + a.join() + ')' : null; return p === PS.atur ? d('program', L.prog) : p === PS.kelas ? (satuProgram() ? '&program=eq.' + L.prog[0] : d('id', L.kelas)) : PER_KELAS.includes(p.t) ? d('kelas_id', L.kelas) : d('guru_id', L.guru); }
  function dalamL(p, m, L) { if (!L || p.ppdb) return true; if (p === PS.atur) return L.prog.includes(m.program); if (p === PS.kelas) return satuProgram() ? m.program === L.prog[0] : L.kelas.includes(m.id); if (PER_KELAS.includes(p.t)) return L.kelas.includes(m.kelas_id); return PER_GURU.includes(p.t) ? L.guru.includes(m.guru_id) : true; }
  // Soal dan dokumen guru yang mengajar di dua program: hanya yang berkaitan dengan kelas di lingkup ini
  function milikLingkup(p, m, L, ajar) { if (!L || !satuProgram() || L.akun.some(a => a.id === m.guru_id)) return !L || p !== PS.dokumen || !satuProgram() || !m.ajar_id || ajar.some(a => a.id === m.ajar_id); if (p === PS.dokumen) return ajar.some(a => a.id === m.ajar_id); if (p === PS.soal) return ajar.some(a => a.guru_id === m.guru_id && kodeP(a.mapel).trim() === kodeP(m.mapel).trim()); return true; }
  // Pengaman terakhir sebelum mengirim: alasan sebuah baris tidak boleh dikirim akun satu program ini
  function luarProgram(p, r) {
    if (!satuProgram() || p.ppdb) return ''; const P = sesi.prog, kl = i => (ambil('kelas', i) || {}).program;
    if (p === PS.atur) return r.id === P ? '' : 'Pengaturan Program ' + r.id; if (p === PS.kelas) return r.program === P ? '' : 'Kelas ' + r.nama; if (p === PS.santri) return (r.kelas ? kl(r.kelas) : r.program) === P ? '' : 'Santri ' + r.nama;
    if (p === PS.ajar) return kl(r.kelas) === P ? '' : 'Pembagian mengajar ' + DM.namaAjar(r); if (p === PS.hari) return r.program === P ? '' : 'Hari mengajar ' + r.nama; if (r.ajar) return kl((ambil('ajar', r.ajar) || {}).kelas) === P ? '' : 'Isian guru'; return '';
  }

  C.tautanBerkas = async jalur => { if (sesi.habis - Date.now() < 60000) await segarkanToken(); const d = await ambilUrl('/storage/v1/object/sign/ppdb/' + jalur.split('/').map(E).join('/'), { method: 'POST', headers: { apikey: srv().kunci, Authorization: 'Bearer ' + sesi.token, 'Content-Type': 'application/json' }, body: '{"expiresIn":600}' }); return srv().url + '/storage/v1' + d.signedURL; };

  /* ---------- Bayangan dan isi di sini ---------- */
  const citra = (p, r, m) => { const v = p.ke(r, m); return v && !v.tahan ? v : null; }, sidik = v => { const c = {}; for (const k in v) c[k] = teks(v[k]); return c; }, urai = c => { const o = {}; for (const k in c || {}) o[k] = JSON.parse(c[k]); return o; };
  // Isi objek diganti di tempat, karena halaman nilai dan daftar hadir memegang objek yang sama
  function timpa(a, b) { for (const k in a) if (!(k in b)) delete a[k]; for (const k in b) if (objek(a[k]) && objek(b[k])) timpa(a[k], b[k]); else a[k] = b[k]; }
  const tandai = p => { DM.segarkanPeta(p.l); }, baris = (p, id) => ambil(p.l, p.lokal(id));
  function terapkan(p, id, m, l) {
    let r = baris(p, id); if (m.dihapus) { if (r) { if (p.buang) p.buang(m, r, l); else { const a = semua(p.l), i = a.indexOf(r); if (i >= 0) a.splice(i, 1); tandai(p); } } return; }
    const v = p.dari(m, r, l); if (!v) return; if (!r) { if (p.tanpaBaru && p.t !== 'pendaftar') return; r = { id: p.lokal(id) }; semua(p.l).push(r); Object.assign(r, v); tandai(p); return; } for (const k in v) if (objek(r[k]) && objek(v[k])) timpa(r[k], v[k]); else r[k] = v[k];
  }
  const capBaris = (p, id) => { const s = bay(p)[id], r = baris(p, id), v = r && citra(p, r, s.m); s.c = v ? sidik(v) : {}; };
  const kabari = (t, diam) => { if ((C.kabar[0] || {}).t !== t) C.kabar.unshift({ w: Date.now(), t }); C.kabar.length = Math.min(C.kabar.length, 30); if (!diam) toast(t); };

  // Semua perubahan di sini yang belum ada di server
  function periksa(p) {
    const o = [], s = bay(p), ada = new Set(); if (!aktif(p)) return o;
    for (const r of semua(p.l)) {
      if (!p.milik(r)) continue; const id = p.id(r), x = s[id]; ada.add(id); const luar = luarProgram(p, r); if (luar) { if (x) tahan.set(id, { sidik: '', pesan: luar + ' berada di luar Program ' + sesi.prog + ', jadi tidak dikirim. Pemindahan antarprogram dilakukan admin.', l: p.l }); continue; } const v = p.ke(r, x && x.m); if (!v) continue;
      if (p.catatan) { const t = p.catatan(r); if (t) tahan.set(t, { sidik: '', pesan: t, l: p.l, tetap: true }); }
      if (v.tahan) { tahan.set(id, { sidik: '', pesan: v.tahan, l: p.l }); continue; }
      if (!x) { if (p.t === 'pendaftar' || (p.perlu && !p.perlu(r))) continue; const td = tahan.get(id); if (td && td.sidik === teks(v)) continue; tahan.delete(id); o.push({ p, r, id, v, baru: true }); continue; }
      const ubah = Object.keys(v).filter(k => teks(v[k]) !== (x.c[k] === undefined ? 'null' : x.c[k])); if (ubah.length) o.push({ p, r, id, v, ubah, s: x, buang: v.dihapus === true && !x.m.dihapus });
    }
    if (p.hapus !== false) for (const id in s) if (!ada.has(id) && !s[id].m.dihapus) o.push({ p, id, s: s[id], v: { dihapus: true }, ubah: ['dihapus'], buang: true, hilang: true });
    return o;
  }
  const semuaPerubahan = () => { for (const [i, t] of tahan) if (!t.sidik) tahan.delete(i); return [].concat(...PS.URUT.map(periksa)); };

  /* ---------- Mengirim ---------- */
  const gabung = PS.gabung;
  const bentuk = (p, x) => { const isi = p.susun ? p.susun(x.s && x.s.m, x.ubah || Object.keys(x.v), x.v, x.s && urai(x.s.c)) : {}; if (!p.susun) for (const k of x.ubah || Object.keys(x.v)) isi[k] = x.v[k]; return Object.assign(isi, p.cap ? p.cap() : {}); };
  // Server sudah menerima; bayangan dimajukan dan isi server (termasuk hasil gabungan) dipasang di sini
  function diterima(x, m) {
    const { p, id } = x, l = x.s && x.s.m; bay(p)[id] = { m, c: {} }; const r = baris(p, id), utuh = !r || x.foto === teks(r), j = x.jadwalTunda && r && { jadwal: r.jadwal, ruang: r.ruang }; if (p.susun) C.turunkan = true;
    if (utuh) { if (!p.susun && !(m.dihapus && x.v.dihapus)) terapkan(p, id, m, l); if (r || p.susun) capBaris(p, id); if (j) Object.assign(r, j); } else { const v = p.ke(JSON.parse(x.foto), m); bay(p)[id].c = v && !v.tahan ? sidik(v) : {}; lagi = kotor = true; }
    if (x.ubah && !p.susun && !x.hilang) { const tolak = x.ubah.filter(k => k !== 'jadwal' && k in m && teks(m[k]) !== teks(x.v[k]) && !(p.kunci || []).includes(k)); if (tolak.length) kabari('Perubahan ' + namaB(x) + ' dikembalikan karena akun ini tidak berhak mengubahnya.'); }
  }
  const namaB = x => { const n = (DM.T[x.p.l] || {}).nama || { atur_akademik: 'aturan akademik', nilai: 'nilai', pertemuan: 'daftar hadir' }[x.p.l] || x.p.l, r = x.r || baris(x.p, x.id); const a = r && r.ajar && ambil('ajar', r.ajar); return n.toLowerCase() + ' ' + (r ? a ? DM.namaAjar(a) : DM.namaBaris(x.p.l, r) : ''); };
  function ditolak(x, e) {
    const { p, id } = x, hak = e.status === 403 || e.code === '42501', kata = hak ? 'akun ini tidak berhak mengubahnya' : e.message.replace(/\.$/, '');
    if (x.baru) { tahan.set(id, { sidik: teks(x.v), pesan: 'Belum terkirim: ' + namaB(x).trim() + '. ' + (hak ? 'Akun ini tidak berhak menambahkannya' : kata) + '.', l: p.l }); return kabari(tahan.get(id).pesan); }
    kabari('Perubahan ' + namaB(x).trim() + ' dikembalikan: ' + kata + '.'); if (p.susun) C.turunkan = true; else terapkan(p, id, Object.assign({}, x.s.m), x.s.m); if (baris(p, id) && !p.susun) capBaris(p, id);
  }
  async function kirimSatu(x, coba = 0) {
    const { p, id } = x;
    try {
      if (x.baru) {
        if (p.kembar) { const q = p.kembar(x.r), [m] = await minta(p.t + '?select=*&dihapus=is.false&limit=1&' + Object.keys(q).map(k => k + '=eq.' + E(q[k])).join('&')); if (m) return angkat(x, m); }
        const [m] = await minta(p.t, { isi: Object.assign({}, p.awal ? p.awal(x.r) : {}, bentuk(p, x), { [p.pk]: id }), kembali: true }); return diterima(x, m);
      }
      const [m] = await minta(p.t + '?' + p.pk + '=eq.' + E(id) + '&diubah=eq.' + E(x.s.m.diubah), { cara: 'PATCH', isi: bentuk(p, x), kembali: true }); if (m) return diterima(x, m);
      const [n] = await minta(p.t + '?select=*&' + p.pk + '=eq.' + E(id)); if (!n) return lenyap(p, id);
      if (n.diubah === x.s.m.diubah || coba > 3) return ditolak(x, { status: 403, message: '' });
      const d = urai(x.s.c); if (!p.susun) for (const k of x.ubah) if ((p.kunci || []).includes(k)) x.v[k] = gabung(d[k], x.v[k], n[k]); x.s = { m: n, c: x.s.c }; return kirimSatu(x, coba + 1);
    } catch (e) {
      if (jaringan(e)) throw e; if (x.baru && e.code === '23505') { const [m] = await minta(p.t + '?select=*&' + p.pk + '=eq.' + E(id)); if (m) return angkat(x, m); } ditolak(x, e);
    }
  }
  // Baris yang sama sudah ada di server (dibuat dari Portal Guru): pakai id server, isian di sini digabungkan ke sana
  function angkat(x, m) {
    const { p, r } = x, bersih = p.dari(m, null, null); r.id = m[p.pk]; tandai(p); const c = sidik(p.ke(Object.assign({ id: r.id }, salin(bersih)), m) || {}); for (const k in bersih) if (objek(r[k]) && objek(bersih[k])) r[k] = gabung({}, r[k], bersih[k]); else if (r[k] == null || r[k] === '') r[k] = bersih[k];
    bay(p)[r.id] = { m, c }; lagi = kotor = true;
  }
  function lenyap(p, id) { delete bay(p)[id]; const a = semua(p.l), r = baris(p, id); if (r && p.l === 'pendaftar' && p.t === 'pendaftar') { a.splice(a.indexOf(r), 1); tandai(p); } else if (r && p.t !== 'pendaftar_nilai') tahan.set(id, { sidik: teks(p.ke(r)), pesan: 'Data ' + namaB({ p, id, r }) + ' sudah tidak ada di server.', l: p.l }); }
  const foto = x => { const r = baris(x.p, x.id); x.foto = r ? teks(r) : ''; return x; };
  // Perubahan yang isinya sama (misalnya KKM untuk satu mapel) dan baris baru dikirim sekaligus
  async function kirimBanyak(p, a) {
    const kelompok = new Map(), sisa = []; for (const x of a) { foto(x); if (p.susun || p.kembar || (!x.baru && x.ubah.some(k => (p.kunci || []).includes(k)))) { sisa.push(x); continue; } const k = x.baru ? 'baru' : teks(bentuk(p, x)); kelompok.set(k, (kelompok.get(k) || []).concat(x)); }
    for (const [k, g] of kelompok) for (let i = 0; i < g.length; i += 80) {
      const b = g.slice(i, i + 80); if (b.length === 1) { sisa.push(b[0]); continue; } let m;
      try { m = k === 'baru' ? await minta(p.t, { isi: b.map(x => Object.assign({}, p.awal ? p.awal(x.r) : {}, bentuk(p, x), { [p.pk]: x.id })), kembali: true }) : await minta(p.t + '?' + dalamId(p, b.map(x => x.id)) + '&diubah=lte.' + E(b.reduce((n, x) => x.s.m.diubah > n ? x.s.m.diubah : n, '')), { cara: 'PATCH', isi: bentuk(p, b[0]), kembali: true }); } catch (e) { if (jaringan(e)) throw e; sisa.push(...b); continue; }
      const ada = new Map(m.map(n => [n[p.pk], n])); for (const x of b) if (ada.has(x.id)) diterima(x, ada.get(x.id)); else sisa.push(x);
    }
    for (const x of sisa) await kirimSatu(x);
  }
  // Jadwal dikirim sekaligus lewat fungsi server supaya pertukaran jam antarkelas tidak dianggap bentrok
  async function kirimJadwal(a, jam) {
    if (!a.length) return; const p = PS.ajar, ids = a.map(x => x.id); let galat;
    try { await minta('rpc/ag_simpan_jadwal', { isi: { p_data: a.map(x => ({ id: x.id, jadwal: x.v.jadwal })) } }); } catch (e) { if (jaringan(e)) throw e; galat = e; }
    if (galat && jam) susunAtur(); const kini = []; for (let i = 0; i < ids.length; i += 80) kini.push(...await minta(p.t + '?select=*&' + dalamId(p, ids.slice(i, i + 80))));
    for (const m of kini) { const x = a.find(y => y.id === m.id); if (galat) { bay(p)[m.id].m = m; terapkan(p, m.id, m, m); capBaris(p, m.id); } else { foto(x); x.s = bay(p)[m.id]; diterima(x, m); } }
    if (galat) kabari((jam ? 'Perubahan jam pelajaran dan jadwalnya' : 'Perubahan jadwal') + ' dikembalikan: ' + (galat.code === '42501' ? 'akun ini tidak berhak mengubah jadwal' : galat.message.replace(/\.$/, '')) + '.');
  }
  async function kirim() {
    kotor = false; const awal = semuaPerubahan(), buang = awal.filter(x => x.buang); C.menunggu = awal.length; if (!awal.length) return true; lencana();
    if (buang.length > BATAS_HAPUS && C.izinHapus !== teks(buang.map(x => x.id).sort())) { C.tanya = { n: buang.length, id: teks(buang.map(x => x.id).sort()), daftar: buang }; return false; } C.tanya = null;
    // Jam pelajaran yang bergeser ikut menggeser jadwal. Jadwal dicoba dulu; bila bentrok, jamnya ikut dikembalikan.
    const jamnya = d => teks([(d || {}).jam || null, (d || {}).jam_jenjang || null]);
    if (periksa(PS.atur).some(x => x.ubah && jamnya(x.v.data) !== jamnya(x.s.m.data))) await kirimJadwal(periksa(PS.ajar).filter(x => x.ubah && x.ubah.includes('jadwal')), true);
    for (const p of PS.URUT) {
      let a = periksa(p); if (!a.length) continue;
      if (p === PS.ajar) {
        const j = a.filter(x => x.baru ? x.v.jadwal.length : x.ubah.includes('jadwal')), jadwal = new Map(j.map(x => [x.id, x.v.jadwal])); for (const x of j) { x.jadwalTunda = true; if (x.baru) x.v = Object.assign({}, x.v, { jadwal: [] }); else x.ubah = x.ubah.filter(k => k !== 'jadwal'); }
        const sulit = []; a = a.filter(x => { if (x.baru || x.ubah.length) { if (!x.baru && jadwal.has(x.id) && (x.ubah.includes('guru_id') || x.ubah.includes('kelas_id'))) { sulit.push(x); return false; } return true; } return false; }); if (a.length) await kirimBanyak(p, a);
        const kosongkan = sulit.filter(x => (x.s.m.jadwal || []).length); if (kosongkan.length) await kirimJadwal(kosongkan.map(x => Object.assign({}, x, { v: Object.assign({}, x.v, { jadwal: [] }) }))); for (const x of sulit) { x.s = bay(p)[x.id]; await kirimSatu(foto(x)); }
        await kirimJadwal(j.filter(x => bay(p)[x.id] && !bay(p)[x.id].m.dihapus).map(x => ({ p, id: x.id, r: x.r, v: { jadwal: jadwal.get(x.id) } })));
      } else await kirimBanyak(p, a);
      lagi = true;
    }
    if (lagi) for (const [i, t] of tahan) if (t.sidik) tahan.delete(i); await simpanB(); C.menunggu = 0; return true;
  }

  /* ---------- Menerima ---------- */
  // Menyusun ulang aturan program dan mata pelajaran dari bayangan server
  function susunAtur() {
    const kl = i => (bay(PS.kelas)[i] || { m: {} }).m, aj = Object.values(bay(PS.ajar)).map(x => x.m), at = bay(PS.atur);
    for (const p of DM.PROG) { const g = at[PS.atur.id({ id: p })]; if (g || aj.some(a => PS.atur.lokal(kl(a.kelas_id).program) === p)) PS.turunkan(p, g && g.m, aj, kl); }
    DM.segarkanPeta('mapel'); DM.segarkanPeta('atur_akademik'); for (const i in at) capBaris(PS.atur, i);
  }
  let L0 = null;
  const mundur = t => new Date(new Date(t).getTime() - 15000).toISOString();
  async function tarik(pertama) {
    const masuk = [], L = await lingkupKini(), sidikL = L ? teks([L.kelas, L.guru, L.prog]) : '', geserL = !pertama && (B.lingkup || '') !== sidikL, pindah = new Set(); let guru = null, penilaian = null;
    for (const p of PS.URUT) {
      if (!aktif(p)) continue; const s = bay(p); let a;
      if (p.daftar) { const k = await semuaBaris(p, p.pk + ',diubah'), ada = new Set(k.map(x => x[p.pk])), beda = k.filter(x => !s[x[p.pk]] || s[x[p.pk]].m.diubah !== x.diubah).map(x => x[p.pk]); a = []; for (let i = 0; i < beda.length; i += 80) a.push(...await minta(p.t + '?select=*&' + dalamId(p, beda.slice(i, i + 80)))); masuk.push({ p, a, hilang: Object.keys(s).filter(i => !ada.has(i)) }); continue; }
      const awal = geserL || !B.k[p.t], sr = saringan(p, L), penuhA = p === PS.atur || p === PS.hari;
      if (sr === null) a = []; else {
        a = await semuaBaris(p, '*', sr + (awal ? penuhA ? '' : '&dihapus=is.false' : '&diubah=gte.' + E(mundur(B.k[p.t]))));
        // Lingkup berubah: ambil ulang semuanya, termasuk baris yang sempat dihapus di server
        if (awal && !pertama) { const dapat = new Set(a.map(m => m[p.pk])), hilang = Object.keys(s).filter(i => !dapat.has(i) && !s[i].m.dihapus && dalamL(p, s[i].m, L)); for (let i = 0; i < hilang.length; i += 80) a.push(...await minta(p.t + '?select=*' + sr + '&' + dalamId(p, hilang.slice(i, i + 80)))); }
      }
      // Baris yang dipindah orang lain ke luar lingkup hanya dikenali dari id dan kelasnya
      if (L && !awal && (p === PS.santri || p === PS.ajar)) { const kk = 'pindah:' + p.t, r = await semuaBaris(p, 'id,kelas_id,diubah', '&diubah=gte.' + E(mundur(B.k[kk] || B.k[p.t]))); for (const m of r) { if (s[m.id] && !L.kelas.includes(m.kelas_id)) pindah.add(p.t + '|' + m.id); if (!B.k[kk] || m.diubah > B.k[kk]) B.k[kk] = m.diubah; } }
      masuk.push({ p, a: a.filter(m => !s[m[p.pk]] || s[m[p.pk]].m.diubah !== m.diubah), semua: a });
    }
    if (L) for (const x of masuk) if (x.p === PS.soal || x.p === PS.dokumen) { const aj = (masuk.find(y => y.p === PS.ajar) || { a: [] }).a.concat(Object.values(bay(PS.ajar)).map(y => y.m)); x.a = x.a.filter(m => milikLingkup(x.p, m, L, aj)); }
    if (geserL || Date.now() - daftarGuruPada > 300000) { if (aktif(PS.ajar)) guru = await guruLingkup(L, masuk); if (aktif(PS.pendaftar)) penilaian = (await minta('ppdb_penilaian?select=*&id=eq.1'))[0] || null; }
    // Mulai dari sini tidak ada jeda, jadi pengguna tidak bisa mengubah data di tengah jalan
    if (!pertama && (kotor && semuaPerubahan().length)) { lagi = true; return false; } if (pertama) { L0 = L; pertama(masuk); }
    const buang = geserL || pindah.size ? buangLuar(L, pindah, geserL) : false; B.lingkup = sidikL; const sbk = L && L.sibuk, sibukBeda = teks(DM.data().sibukLuar || null) !== teks(sbk || null); if (sbk) DM.data().sibukLuar = sbk; else delete DM.data().sibukLuar;
    if (guru || penilaian) daftarGuruPada = Date.now(); let berubah = buang || sibukBeda; const dari = t => masuk.find(x => x.p.t === t) || { a: [] }, lama = new Map();
    for (const { p, a, semua: sm } of masuk) { for (const m of a) { const i = m[p.pk], s = bay(p)[i]; lama.set(m, s && s.m); if (!s && m.dihapus) { m.lewat = true; continue; } bay(p)[i] = { m, c: s ? s.c : {} }; berubah = true; } for (const m of sm || []) if (!B.k[p.t] || m.diubah > B.k[p.t]) B.k[p.t] = m.diubah; }
    if (guru) berubah = terimaGuru(guru) || berubah; if (penilaian) { const v = { komponen: penilaian.komponen || [], batas: penilaian.batas_lulus }; if (teks(DM.data().ppdb) !== teks(v)) { DM.data().ppdb = v; berubah = true; } DM.kolomPpdb(); }
    for (const t of ['ag_ajar', 'ag_kelas', 'ag_siswa']) for (const m of dari(t).a) for (const i of [m.guru_id, m.wali, m.guru_wali]) if (i && !m.dihapus && !PS.akunGuru.has(i)) { PS.akunGuru.add(i); if (!ambil('pegawai', i)) { semua('pegawai').push({ id: i, nama: i === sesi.uid ? sesi.nama : 'Guru tanpa akun aktif', jabatan: 'Guru', program: '', status: 'Aktif' }); DM.segarkanPeta('pegawai'); } }
    const pasang = p => { for (const m of dari(p.t).a) if (!m.lewat) terapkan(p, m[p.pk], m, lama.get(m)); }; pasang(PS.kelas);
    const inti = dari('ag_pengaturan').a.length || dari('ag_ajar').a.length || dari('ag_kelas').a.length || buang || C.turunkan; if (inti && aktif(PS.ajar)) {
      susunAtur(); C.turunkan = false; berubah = true;
      const s = bay(PS.ajar), baruA = new Set(dari('ag_ajar').a.map(m => m.id)); pasang(PS.ajar); for (const i in s) if (!baruA.has(i) && !s[i].m.dihapus && baris(PS.ajar, i)) terapkan(PS.ajar, i, s[i].m, s[i].m);
    }
    for (const p of PS.URUT) if (![PS.atur, PS.kelas, PS.ajar].includes(p) && aktif(p)) pasang(p);
    for (const { p, hilang } of masuk) for (const i of hilang || []) { lenyap(p, i); if (p === PS.nilaiTes) { const r = baris(p, i); if (r) terapkan(p, i, { nilai: {} }); } berubah = true; }
    if (berubah) for (const p of PS.URUT) if (aktif(p)) { const s = bay(p), ctx = [PS.atur, PS.kelas, PS.ajar, PS.santri, PS.soal, PS.hari].includes(p); for (const i of ctx ? Object.keys(s) : dari(p.t).a.map(m => m[p.pk])) if (s[i]) capBaris(p, i); }
    if (guru) lengkapiPegawai(); if (berubah || pertama) { await simpanB(); segarkan(); } return true;
  }
  // Daftar guru: admin menerima semua akun beserta programnya, akun lain hanya guru di lingkupnya
  async function guruLingkup(L, masuk) {
    const akun = L ? L.akun : boleh('kurikulum') || boleh('*') ? await minta('rpc/ag_kurikulum_daftar_akun', { isi: {} }).catch(e => { if (jaringan(e)) throw e; return []; }) : [], per = new Map(akun.map(a => [a.id, a]));
    if (!L) return (await minta('rpc/ag_daftar_guru', { isi: {} })).map(g => Object.assign({}, g, per.has(g.id) ? { prog: PS.atur.lokal(per.get(g.id).program) } : {}));
    const perlu = new Set(L.guru); for (const x of masuk) for (const m of x.a) if (!m.dihapus) for (const i of [m.guru_id, m.wali, m.guru_wali]) if (i) perlu.add(i); for (const p of [PS.ajar, PS.kelas, PS.santri]) for (const x of Object.values(bay(p))) if (!x.m.dihapus && dalamL(p, x.m, L)) for (const i of [x.m.guru_id, x.m.wali, x.m.guru_wali]) if (i) perlu.add(i);
    const o = akun.filter(a => a.aktif).map(a => ({ id: a.id, nama: a.nama || a.email.split('@')[0], prog: sesi.prog })), ada = new Set(akun.map(a => a.id)), kurang = [...perlu].filter(i => !ada.has(i));
    if (kurang.length) for (const g of await minta('rpc/ag_daftar_guru', { isi: {} })) if (kurang.includes(g.id)) o.push(satuProgram() ? Object.assign({ prog: '' }, g) : g); return o;
  }
  // Membuang baris di luar lingkup dari browser ini. Bayangannya ikut dibuang, jadi tidak terbaca sebagai penghapusan oleh pengguna.
  function buangLuar(L, pindah, ulang) {
    let ada = false; for (const p of PS.URUT) {
      if (p.ppdb) continue; const s = bay(p), id = new Set(Object.keys(s).filter(i => pindah.has(p.t + '|' + i) || !dalamL(p, s[i].m, L) || (p === PS.kelas && L && !L.kelas.includes(i)))); if (ulang) delete B.k[p.t]; if (!id.size) continue; ada = true; for (const i of id) delete s[i]; if (p === PS.hari) continue;
      const T = DM.data().tabel, buang = new Set([...id].map(p.lokal)); T[p.l] = semua(p.l).filter(r => !buang.has(r.id)); DM.segarkanPeta(p.l);
    }
    if (L) { const T = DM.data().tabel; for (const p of [PS.pertemuan, PS.nilai, PS.tugas]) { const s = bay(p); T[p.l] = semua(p.l).filter(r => { if (!r.ajar || ambil('ajar', r.ajar)) return true; delete s[r.id]; return false; }); DM.segarkanPeta(p.l); } bersihkanLuar(L); }
    return ada;
  }
  // Guru, mapel, dan aturan program lain yang tersisa di browser dari akun sebelumnya
  function bersihkanLuar(L) {
    const T = DM.data().tabel, luar = p => !!p && DM.PROG.includes(p) && !L.prog.includes(kodeP(p)), pakai = new Set(L.guru); for (const x of [PS.ajar, PS.kelas, PS.santri]) for (const y of Object.values(bay(x))) for (const i of [y.m.guru_id, y.m.wali, y.m.guru_wali]) pakai.add(i);
    T.pegawai = semua('pegawai').filter(r => !/^[0-9a-f]{8}-/.test(r.id) || pakai.has(r.id) || !(PS.akunGuru.has(r.id) || r.jabatan === 'Guru') || (satuProgram() && !luar(r.program) && r.program !== '')); T.mapel = semua('mapel').filter(m => !luar(m.program)); T.atur_akademik = semua('atur_akademik').filter(a => a.id === 'umum' || !luar(a.id)); DM.segarkanPeta();
  }
  C.muatGuru = () => { daftarGuruPada = 0; jadwalkan(300); };
  function terimaGuru(a) {
    let u = false; for (const g of a) { PS.akunGuru.add(g.id); const r = ambil('pegawai', g.id); if (!r) { semua('pegawai').push({ id: g.id, nama: g.nama, jabatan: 'Guru', program: null, status: 'Aktif' }); DM.segarkanPeta('pegawai'); u = true; } else if (B.guru[g.id] !== g.nama && r.nama !== g.nama) { r.nama = g.nama; u = true; } const q = ambil('pegawai', g.id); if (g.prog !== undefined && q.program !== g.prog) { q.program = g.prog; u = true; } }
    const kini = new Set(a.map(g => g.id)); for (const i in B.guru) if (!kini.has(i)) { const r = ambil('pegawai', i); if (r && r.status === 'Aktif') { r.status = 'Nonaktif'; u = true; } } B.guru = {}; for (const g of a) B.guru[g.id] = g.nama; return u;
  }
  function lengkapiPegawai() { for (const r of semua('pegawai')) if (r.program === null) { const p = new Set(semua('ajar').filter(a => a.guru === r.id).map(a => (ambil('kelas', a.kelas) || {}).program)); r.program = p.size === 1 ? [...p][0] : ''; } }

  /* ---------- Putaran ---------- */
  const ubahKeadaan = (k, pesan) => { C.keadaan = k; C.pesan = pesan || ''; lencana(); };
  async function putar() {
    if (!sesi || !B || C.keadaan === 'masuk' || C.lain) return; if (jalan) { lagi = true; return; } jalan = true; clearTimeout(waktu); const awal = C.keadaan; if (awal !== 'baik') ubahKeadaan('jalan');
    try {
      let n = 0, selesai = false; do { lagi = false; if (!(await kirim())) { ubahKeadaan('tanya'); break; } selesai = await tarik(); } while ((lagi || kotor) && ++n < 5);
      if (!C.tanya) { if (selesai) C.terakhir = Date.now(); C.menunggu = semuaPerubahan().length; ubahKeadaan('baik'); }
    } catch (e) { if (e && e.status !== undefined) { kotor = true; try { C.menunggu = semuaPerubahan().length; } catch (x) { /* data sedang diganti */ } ubahKeadaan(e.status === -1 ? 'masuk' : e.status === 0 ? 'luring' : 'galat', e.message); } else { console.error(e); ubahKeadaan('galat', 'Sambungan berhenti karena galat: ' + ((e && e.message) || e)); } } finally { jalan = false; jadwalkan(); }
  }
  const jadwalkan = ms => { clearTimeout(waktu); if (sesi && B) waktu = setTimeout(() => { if (document.hidden) return jadwalkan(); if (gambarTunda) segarkan(); putar(); }, ms || (C.keadaan === 'baik' ? JEDA : 30000)); };
  DM.saatSimpan = () => { if (!B) return; kotor = true; if (C.keadaan === 'baik' || C.keadaan === 'luring') { C.menunggu = Math.max(1, C.menunggu); lencana(); } if (!jalan) jadwalkan(1000); else lagi = true; };
  document.addEventListener('visibilitychange', () => { if (!document.hidden && B && Date.now() - C.terakhir > 5000) jadwalkan(200); }); addEventListener('online', () => B && jadwalkan(300)); addEventListener('offline', () => B && !jalan && ubahKeadaan('luring', 'Tidak ada sambungan internet.'));
  // Halaman digambar ulang bila ada kiriman baru, kecuali pengguna sedang mengetik atau membuka panel
  const sibuk = () => DM.sedangMengatur() || !!document.querySelector('dialog[open]') || !!(document.activeElement && document.activeElement.matches('input,textarea,select'));
  function segarkan() { if (C.senyap) return; if (sibuk()) { gambarTunda = true; return; } gambarTunda = false; DM.gambar(); }
  document.addEventListener('focusout', () => { if (gambarTunda) setTimeout(() => gambarTunda && segarkan(), 1200); });
  const lencana = () => { if (C.gambarLencana) C.gambarLencana(); };
  C.sekarang = () => { if (C.keadaan === 'masuk') return; tahan.clear(); kotor = true; return putar(); };
  C.setujuiHapus = () => { C.izinHapus = (C.tanya || {}).id; C.tanya = null; ubahKeadaan('jalan'); return putar(); };
  C.batalkanHapus = () => { for (const x of (C.tanya || { daftar: [] }).daftar) { terapkan(x.p, x.id, x.s.m, x.s.m); capBaris(x.p, x.id); } C.tanya = null; DM.simpanNanti(); DM.gambar(); return putar(); };

  /* ---------- Menyambungkan dan memutuskan ---------- */
  async function masuk(email, sandi) {
    let t; try { t = await masukAuth('password', { email: email.trim(), password: sandi }); } catch (e) { throw e.code === 'invalid_credentials' || e.status === 400 ? { message: 'Email atau password salah.' } : e; }
    const s = { uid: t.user.id, email: t.user.email, token: t.access_token, segar: t.refresh_token, habis: Date.now() + t.expires_in * 1000, akses: [] }, l = sesi; sesi = s;
    try {
      const [p] = await minta('profil?select=*&id=eq.' + E(s.uid)); if (!p || !p.aktif) throw { message: 'Akun ini belum aktif atau bukan akun pengurus. Minta admin mengaktifkannya di Panel Admin.' };
      const [r] = await minta('peran?select=kode,nama,akses&kode=eq.' + E(p.peran)); s.nama = p.nama || String(p.email || '').split('@')[0]; s.peran = p.peran; s.namaPeran = (r || {}).nama || p.peran; s.akses = (r || {}).akses || []; s.prog = s.akses.includes('*') ? '' : PS.atur.lokal(p.program_ppdb);
      if (!boleh('pendaftar') && !boleh('aplikasi_guru') && !boleh('kurikulum')) throw { message: 'Akun ini tidak punya akses ke Portal Guru maupun data pendaftar PPDB.' }; return s;
    } finally { sesi = l; }
  }
  // Akun di sini mengikuti peran akun Portal Guru yang dipakai masuk
  function pasangAkun() {
    const L = semua('level'), U = semua('akun'), id = 'akun-' + sesi.uid; if (!L.some(l => l.id === 'ppdb')) L.push(DM.levelAwal().find(l => l.id === 'ppdb'));
    const level = boleh('*') ? 'utama' : boleh('kurikulum') ? 'kurikulum' : boleh('aplikasi_guru') ? 'guru' : 'ppdb', o = { nama: sesi.nama || sesi.namaPeran, masuk: 'portal', level, prog: level === 'guru' ? '' : sesi.prog, jenjang: '', aktif: true }; if (ambil('pegawai', sesi.uid)) o.pegawai = sesi.uid;
    const a = U.find(x => x.id === id); if (a) Object.assign(a, o); else U.push(Object.assign({ id }, o)); DM.segarkanPeta('akun'); DM.segarkanPeta('level'); DM.S.akun = id; DM.simpanStatus();
  }
  // Akun selain admin tidak bisa berganti peran di sini, sama seperti di Portal Guru
  C.terkunci = () => !!sesi && !!B && !boleh('*');
  const TABEL_GURU = ['kelas', 'santri', 'ajar', 'pertemuan', 'nilai', 'tugas', 'soal', 'dokumen'];

  // Pertama kali: isi server menjadi patokan. Data sekarang disalin dulu, dan tidak satu pun dikirim ke server.
  C.sambungkan = async function (email, sandi) {
    const s = await masuk(email, sandi); if (sesi && B && B.uid === s.uid) { Object.assign(sesi, s); simpanSesi(); C.keadaan = 'jalan'; kotor = true; putar(); return { lagi: true }; }
    if (sesi) await C.putus(true); await kunciIni(); sesi = s; B = kosongB(s.uid); jalan = true; C.senyap = true; const lamaS = JSON.stringify(DM.data()), hasil = { lebih: { kelas: [], santri: [] }, lain: 0 };
    try {
      const hapusLama = new Set(), bolehLebih = boleh('*') || boleh('kurikulum'); if (aktif(PS.ajar) && bolehLebih) for (const p of [PS.kelas, PS.santri]) for (const m of await semuaBaris(p, 'id', '&dihapus=is.true')) hapusLama.add(m.id); daftarGuruPada = 0;
      await tarik(masukS => {
        // Isi browser yang berasal dari akun lain di server tidak dicadangkan: aslinya aman di server, dan akun yang dibatasi tidak boleh mewarisinya
        const warisan = !!DM.data().asalServer && DM.data().asalServer !== s.uid && !boleh('*');
        if (!warisan) { try { localStorage.setItem(LAMA, lamaS); } catch (e) { DM.unduh('cadangan-sebelum-tersambung.json', lamaS, 'application/json'); } hasil.cadangan = true; }
        const d = DM.data(), asli = d.asli === 1 || d.kosong, T = d.tabel, ada = t => new Set((masukS.find(x => x.p.l === t) || { a: [] }).a.map(m => m.id));
        if (!asli) for (const t in T) if (!['level', 'akun', 'atur_akademik'].includes(t)) T[t] = []; if (!asli) { T.akun = (T.akun || []).filter(a => !a.pegawai && !a.anak && !(a.milik || []).length); d.catatan = []; }
        if (warisan) { d.catatan = (d.catatan || []).filter(c => c.a === 'akun-' + s.uid); if (!aktif(PS.pendaftar)) T.pendaftar = []; if (!aktif(PS.ajar)) { for (const t of TABEL_GURU.concat('mapel', 'atur_akademik')) T[t] = []; T.pegawai = (T.pegawai || []).filter(x => !/^[0-9a-f]{8}-/.test(x.id)); } }
        const guru = aktif(PS.ajar); if (guru) { for (const t of TABEL_GURU) { const id = ada(t), lebih = (T[t] || []).filter(r => !id.has(r.id) && !hapusLama.has(r.id) && bolehLebih && (!satuProgram() || r.program === sesi.prog)); if (hasil.lebih[t]) hasil.lebih[t] = lebih; else hasil.lain += lebih.length; T[t] = (T[t] || []).filter(r => id.has(r.id)); } }
        if (aktif(PS.pendaftar)) { const id = ada('pendaftar'); hasil.lain += (T.pendaftar || []).filter(r => !id.has(r.id)).length; T.pendaftar = (T.pendaftar || []).filter(r => id.has(r.id)); } if (guru && L0) bersihkanLuar(L0); d.asli = 1; d.asalServer = s.uid; delete d.kosong; DM.segarkanPeta();
      });
    } catch (e) { sesi = null; B = null; DM.gantiAsli(JSON.parse(lamaS)); lepasKunci(); simpanSesi(); C.keadaan = 'putus'; throw e; } finally { jalan = false; C.senyap = false; }
    simpanSesi(); DM.kolomPpdb(); pasangAkun(); await simpanB(); C.terakhir = Date.now(); kotor = true; ubahKeadaan('baik'); jadwalkan(); return hasil;
  };
  // Kelas dan santri yang hanya ada di sini dikirim setelah pengguna menyetujuinya. Idnya diganti menjadi uuid seperti di server.
  C.kirimLebih = function (l) {
    let x = JSON.stringify(l); const d = DM.data(); let isi = JSON.stringify(d); for (const r of l.kelas.concat(l.santri)) if (!/^[0-9a-f]{8}-/.test(r.id)) { const b = DM.uuid(); for (const g of [0, 1]) if (g) x = x.split('"' + r.id + '"').join('"' + b + '"'); else isi = isi.split('"' + r.id + '"').join('"' + b + '"'); }
    x = JSON.parse(x); const n = JSON.parse(isi); n.tabel.kelas.push(...x.kelas); n.tabel.santri.push(...x.santri); DM.gantiAsli(n); kotor = true; return putar();
  };
  C.putus = async function (diam) { clearTimeout(waktu); sesi = null; B = null; tahan.clear(); C.tanya = null; C.menunggu = 0; simpanSesi(); delete DM.data().sambung; DM.simpanNanti(); try { await idb(s => { s.delete('B'); }); } catch (e) { /* tidak apa-apa */ } lepasKunci(); PS.akunGuru.clear(); DM.kolomPpdb(); ubahKeadaan('putus'); if (!diam) DM.gambar(); };

  // Hanya satu tab yang boleh bekerja saat tersambung, supaya dua tab tidak saling menimpa
  const kunciIni = () => new Promise((ya, tidak) => { if (!navigator.locks || kunciTab) return ya(true); navigator.locks.request('dm-sambung', { ifAvailable: true }, k => { if (!k) { tidak({ message: 'Aplikasi ini sudah tersambung di tab lain. Pakai tab itu, atau tutup dulu.' }); return; } ya(true); return new Promise(l => { kunciTab = l; }); }); }), lepasKunci = () => { if (kunciTab) { kunciTab(); kunciTab = null; } };
  function tabLain() { if (C.lain) return; C.lain = true; DM.simpanan.tulis = () => true; DM.tutupPanel(); DM.panel('Aplikasi terbuka di tab lain', DM.h('p', null, 'Data yang tersambung hanya bisa dipakai di satu tab. Pakai tab yang satunya. Setelah tab itu ditutup, halaman ini terbuka sendiri.'), null, { c: 'kecil', jaga: () => true, tetap: true }); if (navigator.locks) navigator.locks.request('dm-sambung', () => { location.reload(); return new Promise(() => {}); }); }
  addEventListener('storage', e => { if (e.key === KUNCI && e.newValue && !sesi) tabLain(); });

  // Dipanggil saat aplikasi dibuka
  C.pernah = () => { try { return !!localStorage.getItem(KUNCI); } catch (e) { return false; } };
  C.nyala = async function () {
    if (!C.pernah() || !srv().url) return; try { await kunciIni(); } catch (e) { return tabLain(); }
    try {
      sesi = JSON.parse(localStorage.getItem(KUNCI)); const b = await bacaB(), d = DM.data().sambung; if (!b || b.uid !== sesi.uid || !d || d.uid !== b.uid || d.urut < b.urut) { const n = sesi; await C.putus(true); kabari('Sambungan perlu dimulai lagi. Masuk dengan akun ' + n.email + '.'); return DM.gambar(); }
      B = b;
      // Bayangan dari versi sebelumnya: pengaturan kurikulum kini disimpan utuh, dan catatan hari mengajar ikut
      if (B.v !== 2) { for (const [i, x] of Object.entries(bay(PS.atur))) { const r = baris(PS.atur, i); if (r) { r.pg = salin(x.m.data || {}); capBaris(PS.atur, i); } } for (const [i, x] of Object.entries(bay(PS.hari))) { const r = baris(PS.hari, i); if (r) { r.catatanHari = x.m.catatan || ''; capBaris(PS.hari, i); } } B.v = 2; }
      for (const i in B.guru) PS.akunGuru.add(i); for (const p of [PS.ajar, PS.kelas, PS.santri]) for (const x of Object.values(bay(p))) for (const i of [x.m.guru_id, x.m.wali, x.m.guru_wali]) if (i) PS.akunGuru.add(i); DM.kolomPpdb(); C.keadaan = 'jalan'; DM.gambar(); putar();
    } catch (e) { console.error(e); sesi = null; B = null; ubahKeadaan('putus'); }
  };
  // Mengganti seluruh data (kosongkan, data contoh, pulihkan cadangan) memutus sambungan dulu, supaya server tidak ikut kosong
  DM.gantiAsli = DM.gantiSemua; DM.gantiSemua = d => { if (sesi && B) { C.putus(true); delete d.sambung; toast('Sambungan ke Portal Guru dan PPDB diputus supaya data di sana tidak ikut berubah.'); } DM.gantiAsli(d); };
})(window.DM);
