/* Penghubung antara bagian Kurikulum & jadwal (kurikulum.js, asalnya dari Panel Admin) dan data di sistem ini.
 * kurikulum.js membaca dan menulis tabel ag_* seperti di Portal Guru. Di sini setiap permintaan itu diterjemahkan
 * ke tabel lokal lewat DM.petaSambung. Bila sedang tersambung, sambung.js yang mengirimkan perubahannya.
 *
 * Batas program dijaga di dua tempat pada berkas ini:
 *   baca  : kelas, santri, guru, dan pengaturan program lain tidak pernah diserahkan ke halaman. Guru yang juga
 *           mengajar di program lain hanya ditandai jam sibuknya, tanpa nama kelas dan mapel.
 *   tulis : baris di luar program akun ditolak, apa pun yang diminta halaman.
 */
(function (DM) {
  'use strict';
  const { semua, ambil, h } = DM, PS = DM.petaSambung, salin = PS.salin, kode = p => String(p || '').toLowerCase(), LUAR = 'luar:';
  const HALAMAN = DM.KURIKULUM = { pembagian: 'ajar', jadwal: 'susun-jadwal', kelas: 'kelas-wali', mapel: 'mapel', guruwali: 'bagi-wali', jam: 'jam-ajar', guru: 'guru-ajar', bobot: 'atur-nilai' };
  let tabKini = 'pembagian', kotor = false;
  const bisa = x => DM.boleh(HALAMAN[tabKini], x), tolak = m => ({ code: '42501', message: m });
  // Batas akun, tanpa pilihan program di bagian atas halaman (itu hanya saringan tampilan)
  const milikKelas = k => { const a = DM.akun(); return !!k && (!a.prog || k.program === a.prog) && (!a.jenjang || k.jenjang === a.jenjang); };
  const terbatas = () => { const a = DM.akun(); return !!(a.prog || a.jenjang); };

  /* ---------- Guru yang boleh tampil ---------- */
  const gurunya = () => { const o = new Set(); for (const k of semua('kelas')) if (milikKelas(k)) o.add(k.wali); for (const a of semua('ajar')) if (milikKelas(ambil('kelas', a.kelas))) o.add(a.guru); return o; };
  const daftarGuru = DM.guruProgram = function () {
    const a = DM.akun(), pakai = a.prog ? gurunya() : null, K = DM.daring('guru') ? PS.akunGuru : null;
    return semua('pegawai').filter(p => p.status !== 'Nonaktif' && (K ? K.has(p.id) : p.jabatan === 'Guru' || p.jabatan === 'Kepala Sekolah' || (pakai || gurunyaSemua()).has(p.id)) && (!a.prog || p.program === a.prog || pakai.has(p.id))).sort(DM.urutNama);
  };
  const gurunyaSemua = () => new Set(semua('ajar').map(a => a.guru).concat(semua('kelas').map(k => k.wali)));

  /* ---------- Bentuk server dari baris di sini ---------- */
  const asal = (t, i) => DM.sambung.asal(t, i), kunciP = a => String(a.periode).split(' ');
  function barisAjar(a) {
    const k = ambil('kelas', a.kelas), mp = ambil('mapel', a.mapel); if (!k || !mp) return null; const m = asal('ag_ajar', a.id), o = Object.assign(PS.isiAjar(a, m, k, mp), { id: a.id, kode: (m || {}).kode || null }); return o;
  }
  const barisKelas = k => ({ id: k.id, nama: k.nama, program: kode(k.program), jenjang: k.jenjang, wali: k.wali || null, dihapus: false });
  const barisSiswa = s => ({ id: s.id, nama: s.nama, nis: s.nis || null, jk: null, kelas_id: s.kelas, guru_wali: s.guruWali || null, dihapus: false });
  // Jam sibuk di program lain, tanpa rincian apa pun
  function sibukLain() {
    const g = new Set(daftarGuru().map(x => x.id)), o = [];
    for (const a of semua('ajar')) { const k = ambil('kelas', a.kelas); if (!k || milikKelas(k) || !g.has(a.guru)) continue; const m = barisAjar(a); if (m) o.push({ guru: a.guru, periode: a.periode, jp: +a.jp || 0, jadwal: m.jadwal.map(e => ({ hari: e.hari, mulai: e.mulai, selesai: e.selesai, jp: e.jp })) }); }
    const s = DM.data().sibukLuar; if (s) for (const x of s.isi) o.push({ guru: x.guru, periode: s.periode, jp: +x.jp || 0, jadwal: [{ hari: x.hari, mulai: x.mulai, selesai: x.selesai, jp: x.jp }] });
    return o;
  }
  const BACA = {
    ag_kelas: () => semua('kelas').filter(milikKelas).map(barisKelas).concat(terbatas() && sibukLain().length ? { id: LUAR, nama: 'Program lain', program: LUAR, jenjang: 'SMP', wali: null, dihapus: false } : []),
    ag_siswa: () => semua('santri').filter(s => s.status === 'Aktif' && milikKelas(ambil('kelas', s.kelas))).map(barisSiswa),
    ag_ajar: () => semua('ajar').filter(a => milikKelas(ambil('kelas', a.kelas))).map(barisAjar).filter(Boolean).concat(terbatas() ? sibukLain().map((x, i) => { const [ta, sm] = kunciP(x); return { id: LUAR + i, guru_id: x.guru, kelas_id: LUAR, mapel: 'Mengajar', tahun_ajaran: ta, semester: sm, target: 1, kkm: 0, jp: x.jp, blok: 1, jadwal: x.jadwal, komponen: [], rencana: {}, dihapus: false }; }) : []),
    ag_pengaturan: () => DM.PROG.filter(p => !DM.akun().prog || p === DM.akun().prog).filter(p => ambil('atur_akademik', p) || semua('kelas').some(k => k.program === p)).map(p => ({ program: kode(p), data: salin(PS.mentah(p)) })),
    ag_ketersediaan: () => daftarGuru().filter(p => (p.hariAjar || []).length || p.catatanHari).map(p => ({ guru_id: p.id, hari: (p.hariAjar || []).length ? p.hariAjar.map(Number) : [1, 2, 3, 4, 5, 6, 7], catatan: p.catatanHari || null })),
    ag_pertemuan: () => semua('pertemuan').filter(p => { const a = ambil('ajar', p.ajar); return a && milikKelas(ambil('kelas', a.kelas)); }).map(p => ({ id: p.id, ajar_id: p.ajar, ke: p.ke }))
  };

  /* ---------- Menulis ---------- */
  const progK = i => (ambil('kelas', i) || {}).program, sah = i => milikKelas(ambil('kelas', i));
  // Menghitung ulang mapel, KKM, komponen, dan jam program dari pengaturan p dan daftar pembagian ber (bentuk server)
  function turunkan(p, data, ber) { PS.turunkan(p, { data }, ber, i => { const k = ambil('kelas', i); return k ? barisKelas(k) : {}; }); DM.segarkanPeta('mapel'); DM.segarkanPeta('atur_akademik'); }
  const ajarProg = p => semua('ajar').filter(a => progK(a.kelas) === p).map(barisAjar).filter(Boolean);
  const pasangAjar = (a, aksi) => { DM.simpanBanyak('ajar', a.map(m => Object.assign({ id: m.id }, PS.ajar.dari(m, ambil('ajar', m.id)))), aksi, a.length === 1 ? DM.namaAjar(ambil('ajar', a[0].id)) : a.length + ' kelas ajar'); return a; };
  // Nilai komponen adalah rata-rata kolomnya, jadi dihitung ulang bila jumlah kolomnya berubah
  function hitungNilai(id) {
    if (DM.daring('guru') && !DM.sambung.boleh('*')) return; const a = ambil('ajar', id), n = a && DM.barisNilai(a); if (!n || DM.k13(a)) return; const ks = DM.komponen(a);
    for (const s in n.data) { const d = n.data[s]; if (s[0] === '_') continue; for (const k of ks) if (k.kolom > 1 && Object.keys(d).some(x => x.startsWith(k.id + '_'))) { const v = DM.rataSub(d, k); if (v === '') delete d[k.id]; else d[k.id] = v; } }
  }
  function ubahAjar(ids, isi) {
    const id = new Set(ids), kena = semua('ajar').filter(a => id.has(a.id)); if (!kena.length) return [];
    if (kena.some(a => !sah(a.kelas)) || (isi.kelas_id && !sah(isi.kelas_id))) throw tolak('Pembagian ini milik program lain.');
    if (isi.dihapus) { if (!bisa('h')) throw tolak('Akun ini tidak boleh menghapus.'); kena.slice().forEach(a => DM.hapus('ajar', a.id)); return []; }
    if (isi.guru_id && !daftarGuru().some(g => g.id === isi.guru_id)) throw tolak('Guru ini tidak ada di daftar guru program Anda.');
    const o = [];
    for (const p of new Set(kena.map(a => progK(a.kelas)))) { const ber = ajarProg(p), ubah = ber.filter(m => id.has(m.id)); ubah.forEach(m => Object.assign(m, salin(isi))); if (isi.mapel || isi.kkm != null || isi.komponen || isi.kelas_id) turunkan(p, PS.mentah(p), ber); pasangAjar(ubah, 'mengatur'); o.push(...ubah); }
    if (isi.komponen) o.forEach(m => hitungNilai(m.id)); return o;
  }
  const TULIS = {
    ag_ajar: {
      insert(a) {
        if (a.some(m => !sah(m.kelas_id))) throw tolak('Kelas ini milik program lain.'); const g = new Set(daftarGuru().map(x => x.id)); if (a.some(m => !g.has(m.guru_id))) throw tolak('Ada guru yang tidak ada di daftar guru program Anda.');
        const baru = a.map(m => Object.assign({ id: DM.id(), dihapus: false }, salin(m))); for (const p of new Set(baru.map(m => progK(m.kelas_id)))) { const b = baru.filter(m => progK(m.kelas_id) === p); turunkan(p, PS.mentah(p), ajarProg(p).concat(b)); pasangAjar(b, 'membagi'); } return baru;
      },
      update: ubahAjar
    },
    ag_kelas: {
      insert(a) { const ak = DM.akun(); if (a.some(m => !milikKelas({ program: DM.PROG.find(p => kode(p) === m.program), jenjang: m.jenjang }))) throw tolak('Kelas hanya bisa ditambahkan ke program' + (ak.jenjang ? ' dan jenjang' : '') + ' akun ini.'); const b = a.map(m => Object.assign({ id: DM.id() }, m)); DM.simpanBanyak('kelas', b.map(m => Object.assign({ id: m.id }, PS.kelas.dari(m))), 'menambah', b.length + ' kelas'); return b; },
      update(ids, isi) {
        for (const i of ids) {
          const k = ambil('kelas', i); if (!k) continue; if (!milikKelas(k)) throw tolak('Kelas ini milik program lain.');
          if (isi.dihapus) { const n = semua('santri').filter(s => s.kelas === i && s.status === 'Aktif').length, m = semua('ajar').filter(a => a.kelas === i).length; if (n || m) throw { message: k.nama + ' masih punya ' + [n && n + ' santri', m && m + ' pembagian mengajar'].filter(Boolean).join(' dan ') + '. Pindahkan atau hapus dulu.' }; if (!bisa('h')) throw tolak('Akun ini tidak boleh menghapus.'); DM.hapus('kelas', i); continue; }
          const m = Object.assign(barisKelas(k), isi), v = PS.kelas.dari(m); if (!milikKelas(v)) throw tolak('Kelas tidak bisa dipindah ke program lain dari akun ini.');
          DM.simpan('kelas', Object.assign({ id: i }, v)); if (isi.program) DM.simpanBanyak('santri', semua('santri').filter(s => s.kelas === i).map(s => ({ id: s.id, program: v.program, jenjang: v.jenjang })), 'memindah', k.nama);
        }
      }
    },
    ag_siswa: {
      insert(a) { if (a.some(m => !sah(m.kelas_id))) throw tolak('Kelas ini milik program lain.'); const b = a.map(m => Object.assign({ id: DM.id() }, m)); DM.simpanBanyak('santri', b.map(m => Object.assign({ id: m.id }, PS.santri.dari(m, null, null))), 'menambah', b.length + ' santri'); return b; },
      update(ids, isi) {
        const a = ids.map(i => ambil('santri', i)).filter(Boolean); if (a.some(s => !sah(s.kelas)) || (isi.kelas_id && !sah(isi.kelas_id))) throw tolak('Santri ini milik program lain.');
        if (isi.dihapus) { if (!bisa('h')) throw tolak('Akun ini tidak boleh menghapus.'); DM.simpanBanyak('santri', a.map(s => ({ id: s.id, kelas: '', status: 'Keluar' })), 'mengeluarkan', a.length + ' santri'); return; }
        DM.simpanBanyak('santri', a.map(s => Object.assign({ id: s.id }, PS.santri.dari(Object.assign(barisSiswa(s), isi), s, null))), 'mengatur', a.length === 1 ? a[0].nama : a.length + ' santri');
      }
    },
    ag_pengaturan: {
      upsert(a) {
        const ak = DM.akun(); if (ak.jenjang) throw tolak('Pengaturan ini berlaku untuk SMP dan SMA, jadi diatur akun yang memegang keduanya.');
        for (const m of a) {
          const p = DM.PROG.find(x => kode(x) === m.program); if (!p || (ak.prog && p !== ak.prog)) throw tolak('Pengaturan ini milik program lain.');
          turunkan(p, m.data, ajarProg(p)); const at = ambil('atur_akademik', p); DM.simpanBanyak('atur_akademik', [{ id: p, pg: at.pg }], 'mengatur', 'kurikulum Program ' + p); semua('ajar').filter(x => progK(x.kelas) === p && x.jadwalLuar).forEach(x => { const b = barisAjar(x); if (b) Object.assign(x, PS.ajar.dari(b, x)); });
        } return a;
      }
    },
    ag_ketersediaan: { upsert(a) { const p = DM.akun().prog; if (p && a.some(m => (ambil('pegawai', m.guru_id) || {}).program !== p)) throw tolak('Hari mengajar guru ini diatur oleh program asalnya atau admin.'); for (const m of a) DM.simpan('pegawai', { id: m.guru_id, hariAjar: m.hari.length === 7 ? [] : m.hari.map(Number).sort(), catatanHari: m.catatan || '' }); return a; } }
  };

  // Fungsi server
  const daringSaja = () => { if (!DM.daring('guru')) throw { message: 'Akun Portal Guru baru bisa dikelola setelah aplikasi tersambung (menu Sambungan online).' }; };
  const RPC = {
    ag_daftar_guru: () => daftarGuru().map(p => ({ id: p.id, nama: p.nama })),
    ag_simpan_jadwal({ p_data }) {
      const per = new Map(p_data.map(x => [x.id, x.jadwal])), a = semua('ajar').filter(x => per.has(x.id)); if (a.some(x => !sah(x.kelas))) throw tolak('Jadwal ini milik program lain.');
      pasangAjar(a.map(x => Object.assign(barisAjar(x), { jadwal: salin(per.get(x.id)) })), 'menyusun jadwal'); return a.length;
    },
    async ag_kurikulum_daftar_akun() {
      if (!DM.daring('guru')) return daftarGuru().map(p => ({ id: p.id, nama: p.nama, email: '', aktif: true, program: kode(p.program) }));
      const a = await DM.sambung.minta('rpc/ag_kurikulum_daftar_akun', { isi: {} }), p = kode(DM.akun().prog); return p ? a.filter(x => x.program === p) : a;
    },
    async ag_kurikulum_atur_akun(isi) { daringSaja(); return DM.sambung.minta('rpc/ag_kurikulum_atur_akun', { isi }); },
    async ag_kurikulum_hapus_akun(isi) { daringSaja(); const r = await DM.sambung.minta('rpc/ag_kurikulum_hapus_akun', { isi }); DM.sambung.muatGuru(); return r; },
    async ag_kurikulum_siapkan_guru(isi) { daringSaja(); if (DM.akun().prog) isi.p_program = kode(DM.akun().prog); const r = await DM.sambung.minta('rpc/ag_kurikulum_siapkan_guru', { isi }); DM.sambung.muatGuru(); return r; }
  };
  const PERLU = { ag_simpan_jadwal: 'u', ag_kurikulum_atur_akun: 'u', ag_kurikulum_hapus_akun: 'h', ag_kurikulum_siapkan_guru: 't' };

  /* ---------- Bentuk panggilan yang sama dengan pustaka Supabase ---------- */
  const jalankan = async f => { try { return { data: await f(), error: null }; } catch (e) { if (!e || !e.message || e instanceof Error) console.error(e); return { data: null, error: e }; } };
  function dari(t) {
    const syarat = []; let aksi = 'baca', isi, urut, batas; const id = [];
    const q = {
      select: () => q, eq(k, v) { syarat.push(r => r[k] === v); if (k === 'id') id.push(v); return q; }, in(k, v) { const s = new Set(v); syarat.push(r => s.has(r[k])); if (k === 'id') id.push(...v); return q; }, gt(k, v) { syarat.push(r => r[k] > v); return q; },
      order(k) { urut = k; return q; }, limit(n) { batas = n; return q; }, insert(x) { aksi = 'insert'; isi = [].concat(x); return q; }, update(x) { aksi = 'update'; isi = x; return q; }, upsert(x) { aksi = 'upsert'; isi = [].concat(x); return q; },
      then(ya, tidak) {
        return jalankan(() => {
          if (aksi !== 'baca') { if (!bisa(aksi === 'insert' ? 't' : 'u') && !(aksi === 'update' && isi.dihapus && bisa('h'))) throw tolak('Akun ini hanya boleh melihat halaman ini.'); return aksi === 'update' ? TULIS[t].update(id, isi) : TULIS[t][aksi](isi); }
          let a = BACA[t]().filter(r => syarat.every(f => f(r))); if (urut) a.sort((x, y) => String(x[urut] || '').localeCompare(String(y[urut] || ''), 'id', { numeric: true })); return batas ? a.slice(0, batas) : a;
        }).then(ya, tidak);
      }
    }; return q;
  }
  const sb = { from: dari, rpc: (n, x) => jalankan(() => { if (PERLU[n] && !bisa(PERLU[n])) throw tolak('Akun ini hanya boleh melihat halaman ini.'); return RPC[n](x || {}); }) };

  /* ---------- Alat yang dipakai kurikulum.js ---------- */
  const PROGRAM = DM.PROG.map(p => [kode(p), 'Program ' + p]), namaProgram = k => (PROGRAM.find(p => p[0] === k) || [])[1] || '';
  let wadah = null;
  const AMAN = '.kur-tab,.saklar-program,.kur-seg,.kur-periode,.kur-lihat', UNDUH = /cetak|excel|unduh|salin ke/i;
  // Akun yang hanya boleh melihat: semua tombol dan isian selain untuk berpindah tampilan dimatikan
  function kunciBaca(el) {
    const mati = () => { for (const x of el.querySelectorAll('button,input,select,textarea')) if (!x.disabled && !x.closest(AMAN) && !(bisa('x') && UNDUH.test(x.textContent))) x.disabled = true; for (const x of el.querySelectorAll('.kur-kosong-sel,.kur-induk-kosong')) x.replaceChildren(); };
    mati(); new MutationObserver(mati).observe(el, { childList: true, subtree: true }); el.classList.add('baca-saja');
  }
  window.DMA = {
    sb, toast(t, galat) { DM.toast(t); if (galat) document.getElementById('toast').className = 'tampil galat'; }, pesanGalat: e => (e && e.message) || String(e), sibuk: (b, ya, teks) => { b.disabled = ya; if (teks) b.textContent = teks; },
    kerangka(judul, sub, ...isi) { if (wadah) wadah.replaceChildren(DM.kepala(judul, sub), ...isi.flat().filter(Boolean)); }, adalahAdmin: () => DM.penuh(),
    tandaiKotor: () => { kotor = true; }, bersih: () => { kotor = false; }, programSaya: () => kode(DM.akun().prog || DM.S.prog), namaProgram, PROGRAM_PPDB: PROGRAM, daring: () => DM.daring('guru'), buatAkun: (x, prog) => jalankan(async () => {
      if (!bisa('t')) throw tolak('Akun ini tidak boleh menambah guru.'); const id = await DM.sambung.daftarAkun(x); const r = await sb.rpc('ag_kurikulum_siapkan_guru', { p_id: id, p_nama: x.nama, p_password: x.pw, p_program: prog }); if (r.error) throw r.error;
    }),
    bolehTab: t => DM.boleh(HALAMAN[t]), alamat: t => '#/' + HALAMAN[t], bisa
  };
  // Pembuat elemen dengan perilaku yang sama seperti di Panel Admin (checked sebagai keadaan, bukan atribut)
  function hKur(tag, at, ...anak) {
    const el = document.createElement(tag); if (at) for (const [k, v] of Object.entries(at)) { if (v == null || v === false) continue; if (k === 'class') el.className = v; else if (k.startsWith('on')) el.addEventListener(k.slice(2), v); else if (k === 'value') el.value = v; else if (k === 'checked') el.checked = !!v; else el.setAttribute(k, v === true ? '' : v); }
    for (const a of anak.flat()) if (a != null && a !== false) el.append(a.nodeType ? a : document.createTextNode(String(a))); return el;
  }
  window.DMA.h = hKur;

  for (const t in HALAMAN) DM.H[HALAMAN[t]] = () => {
    tabKini = t; kotor = false; const w = wadah = h('div', { class: 'kur' }); window.halamanKurikulum(t); if (!['t', 'u', 'h'].some(bisa)) queueMicrotask(() => kunciBaca(w)); return w;
  };
  // Jadwal yang belum disimpan: tanya dulu sebelum pindah, dan jangan gambar ulang halaman di bawahnya
  DM.sedangMengatur = () => kotor || !!document.querySelector('.kur-lapis');
  document.addEventListener('click', e => { const a = kotor && e.target.closest && e.target.closest('a[href^="#/"]'); if (a && a.getAttribute('href') !== location.hash && !confirm('Perubahan jadwal belum disimpan. Pindah halaman tanpa menyimpan?')) { e.preventDefault(); e.stopPropagation(); } }, true);
  addEventListener('beforeunload', e => { if (kotor) { e.preventDefault(); e.returnValue = ''; } });
  addEventListener('hashchange', () => { kotor = false; document.querySelectorAll('.kur-lapis').forEach(x => x.remove()); });
})(window.DM);
