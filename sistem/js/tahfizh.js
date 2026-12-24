/* Hitungan tahfizh bersama: hafalan menurut mushaf Madinah, target, dan kehadiran halaqah. */
(function (DM) {
  'use strict';
  const { h, semua, ambil, simpan, hapus, angka, Q } = DM, salin = x => JSON.parse(JSON.stringify(x));

  /* ---------- Setoran dan hafalan ---------- */
  DM.setoran = (sid, jenis, a, z) => { const o = []; for (const x of semua('sesi')) if (x.jenis === jenis && x.isi[sid] && (!a || x.tgl >= a) && (!z || x.tgl <= z)) o.push(Object.assign({ tgl: x.tgl, sesi: x.id }, x.isi[sid])); return o.sort((p, q) => q.tgl < p.tgl ? -1 : 1); };
  DM.adaSetoran = x => !!(x && (x.surah || x.ayat || x.hlm || x.juz || x.jilid || x.kata || x.p1 || x.n || x.ket));
  DM.teksSetor = x => x.surah ? x.surah2 && x.surah2 !== x.surah && /-/.test(x.ayat || '') ? x.surah + ' ' + x.ayat.split('-')[0] + ' s.d. ' + x.surah2 + ' ' + x.ayat.split('-')[1] : (x.surah + ' ' + (x.ayat || '').replace(/-$/, '')).trim() : x.juz || x.p1 ? [x.juz && 'Juz ' + x.juz, x.p1 && 'hlm ' + x.p1 + (x.p2 && x.p2 !== x.p1 ? '-' + x.p2 : '')].filter(Boolean).join(', ') : x.jilid || (x.kata ? x.kata + ' kata' : x.hlm ? angka(x.hlm, 1) + ' halaman' : '');
  // Bagian yang diketahui letaknya dihitung per ayat, jadi ayat yang disetor dua kali tidak dihitung ganda
  const pisah = a => { const letak = []; let lepas = 0; for (const x of a) { const r = Q.rentang(x); if (r) letak.push(r); else lepas += +x.hlm || 0; } return { letak, lepas }; };
  const panjang = a => Q.gabung(a).reduce((n, [x, z]) => n + Q.ukur(x, z), 0), bulat = n => Math.round(n * 100) / 100;
  DM.rinciHafalan = function (s) {
    const x = pisah(DM.setoran(s.id, 'ziyadah')), a = Q.gabung(Q.daftarJuz(s.juz).map(Q.isiJuz).concat(x.letak)), lepas = (+s.awal || 0) + x.lepas, per = Array(30).fill(0);
    for (const [p, z] of a) for (let j = Q.juz(p); j <= Q.juz(z); j++) { const [m, n] = Q.isiJuz(j); per[j - 1] += Q.ukur(Math.max(m, p), Math.min(n, z)) / Q.ukur(m, n); }
    return { hlm: bulat(Math.min(Q.HLM, panjang(a) + lepas)), juz: Math.min(30, per.reduce((n, v) => n + v, 0) + DM.keJuz(lepas)), per: per.map(v => v > .999 ? 1 : v), lepas };
  };
  // Tanpa letak yang pasti, 1 juz dihitung 20 halaman dan 30 juz genap 604 halaman
  DM.keJuz = hlm => hlm >= Q.HLM ? 30 : Math.min(30, hlm / 20);
  DM.dariJuz = juz => juz >= 30 ? Q.HLM : Math.round(juz * 200) / 10;
  DM.hafalan = s => DM.rinciHafalan(s).hlm;
  DM.juz = hlm => angka(DM.keJuz(hlm), 1) + ' juz';
  DM.juzSantri = s => angka(DM.rinciHafalan(s).juz, 1) + ' juz';
  DM.capaian = s => {
    const kini = DM.tgl(), t = semua('target').filter(x => x.santri === s.id && x.mulai <= kini).sort((a, b) => b.mulai < a.mulai ? -1 : 1)[0]; if (!t) return null;
    const x = pisah(DM.setoran(s.id, 'ziyadah', t.mulai, t.akhir)), dapat = bulat(panjang(x.letak) + x.lepas), lama = DM.selisih(t.mulai, t.akhir) + 1, jalan = Math.min(lama, DM.selisih(t.mulai, kini) + 1);
    const mesti = t.hlm * jalan / lama, r = mesti ? dapat / mesti : 1; return { t, dapat, mesti, persen: 100 * dapat / t.hlm, status: r >= .95 ? 'Sesuai target' : r >= .7 ? 'Sedikit tertinggal' : 'Tertinggal' };
  };
  // Ayat berikutnya setelah setoran terakhir. Yang menghafal mundur dari An-Nas dilanjutkan ke surah sebelumnya.
  DM.lanjutan = function (sid, sebelum) {
    const a = DM.setoran(sid, 'ziyadah', '', sebelum && DM.geser(sebelum, -1)).filter(x => Q.rentang(x)); if (!a.length) return null;
    const akhir = Q.rentang(a[0])[1], [s, y] = Q.letak(akhir); if (y < Q.AYAT[s - 1]) return [s, y + 1];
    const lain = a.map(x => Q.letak(Q.rentang(x)[0])[0]).find(x => x !== Q.letak(Q.rentang(a[0])[0])[0]), mundur = lain ? lain > s : s >= 78, k = mundur ? Q.letak(Q.rentang(a[0])[0])[0] - 1 : s + 1; return k >= 1 && k <= 114 ? [k, 1] : null;
  };
  DM.petaJuz = s => { const r = DM.rinciHafalan(s); return h('div', null, h('ol', { class: 'peta-juz', 'aria-label': 'Peta hafalan per juz' }, r.per.map((v, i) => h('li', { class: v === 1 ? 'penuh' : v > 0 ? 'sebagian' : '', style: v > 0 && v < 1 ? '--isi:' + Math.max(8, Math.round(100 * v)) + '%' : null, title: 'Juz ' + (i + 1) + ': ' + (v === 1 ? 'selesai' : v > 0 ? Math.round(100 * v) + '%' : 'belum') }, i + 1))), r.lepas > 0 && h('p', { class: 'redup' }, 'Ditambah ' + angka(r.lepas, 1) + ' halaman yang juznya belum ditandai.')); };
  DM.pilihJuz = function (v, ubah, id) {
    const o = new Set(Q.daftarJuz(v)), info = h('small', { class: 'redup' }), ket = () => { const a = Q.gabung([...o].map(Q.isiJuz)); info.textContent = o.size ? o.size + ' juz, ' + Math.round(panjang(a)) + ' halaman' : 'Belum ada yang ditandai'; }; ket();
    return h('div', null, h('div', { class: 'peta-juz pilih', role: 'group', 'aria-label': 'Juz yang sudah dihafal', id }, Array.from({ length: 30 }, (_, i) => h('button', { type: 'button', class: o.has(i + 1) ? 'penuh' : '', 'aria-pressed': String(o.has(i + 1)), 'aria-label': 'Juz ' + (i + 1), onclick: e => { const b = e.currentTarget, ada = o.has(i + 1); ada ? o.delete(i + 1) : o.add(i + 1); b.className = ada ? '' : 'penuh'; b.setAttribute('aria-pressed', String(!ada)); ubah([...o].sort((a, b) => a - b).join(', ')); ket(); } }, i + 1))), info);
  };

  /* ---------- Kelompok halaqah. Santri yang belum dibagi halaqah tetap bisa diabsen dan setoran per kelasnya. ---------- */
  const punya = s => !!ambil('halaqah', s.halaqah);
  DM.kelompokHalaqah = () => { const sisa = new Set(DM.santri(s => !punya(s)).map(s => s.kelas)); return DM.milikku('halaqah').sort(DM.urutNama).map(q => ({ id: q.id, nama: q.nama, guru: q.guru })).concat(DM.milikku('kelas').filter(k => sisa.has(k.id)).sort((a, b) => DM.tingkat(a) - DM.tingkat(b) || DM.urutNama(a, b)).map(k => ({ id: 'kelas:' + k.id, nama: k.nama + ' (belum ada halaqah)', kelas: k.id, guru: k.wali }))); };
  DM.anggotaHalaqah = q => DM.santri(s => q.kelas ? s.kelas === q.kelas && !punya(s) : s.halaqah === q.id);
  DM.namaKelompok = i => /^kelas:/.test(i) ? (ambil('kelas', i.slice(6)) || {}).nama || '-' : (ambil('halaqah', i) || {}).nama || '-';

  /* ---------- Kehadiran: satu catatan per kelompok per hari, dipakai bersama oleh ziyadah, muroja'ah, dan tahsin ---------- */
  const SETOR = ['ziyadah', 'murojaah', 'tahsin'], barisAbsen = (hq, tgl) => semua('sesi').find(x => x.jenis === 'absen' && x.tgl === tgl && x.halaqah === hq);
  // Data dari versi lama menyimpan kehadiran di setiap jenis setoran
  function lama(hq, tgl) { const o = {}; for (const j of SETOR) for (const x of semua('sesi')) if (x.jenis === j && x.tgl === tgl && x.halaqah === hq) for (const i in x.isi) if (x.isi[i].h && !o[i]) o[i] = { h: x.isi[i].h }; return o; }
  DM.hadirHari = (hq, tgl) => { const b = barisAbsen(hq, tgl); return b ? b.isi : lama(hq, tgl); };
  // isi: { santri: { h, ket } }, h kosong berarti belum ditandai. Mengembalikan fungsi untuk mengurungkan.
  DM.aturHadir = function (hq, tgl, isi) {
    const b = barisAbsen(hq, tgl), dulu = [], baru = Object.assign({}, salin(b ? b.isi : lama(hq, tgl))), buang = [];
    for (const i in isi) { const x = isi[i]; if (!x.h) delete baru[i]; else { baru[i] = { h: x.h }; const k = x.ket === undefined ? x.h !== 'H' && (b && b.isi[i] || {}).ket : x.ket; if (k) baru[i].ket = k; } if (x.h !== 'H') buang.push(i); }
    for (const x of semua('sesi')) if (SETOR.includes(x.jenis) && x.tgl === tgl && x.halaqah === hq && buang.some(i => x.isi[i])) { dulu.push([x.id, salin(x.isi)]); const n = salin(x.isi); buang.forEach(i => delete n[i]); simpan('sesi', { id: x.id, isi: n }, true); }
    const lamaIsi = b && salin(b.isi), r = simpan('sesi', Object.assign(b ? { id: b.id } : { jenis: 'absen', tgl, halaqah: hq }, { isi: baru }), true);
    const balik = () => { if (lamaIsi) simpan('sesi', { id: r.id, isi: lamaIsi }, true); else hapus('sesi', r.id, true); dulu.forEach(([id, i]) => simpan('sesi', { id, isi: i }, true)); }; balik.setoran = dulu.reduce((n, [, i]) => n + buang.filter(x => DM.adaSetoran(i[x])).length, 0); return balik;
  };
  // { santri: { tgl: { h, ket } } }
  DM.petaHadir = function (a, z, bahasa, sid) {
    const o = {}, pakai = new Set(), taruh = (x, pasti) => { for (const i of sid ? [sid] : Object.keys(x.isi)) { const v = x.isi[i]; if (!v || !v.h) continue; const s = o[i] = o[i] || {}; if (pasti || !s[x.tgl]) s[x.tgl] = v; } }, dalam = x => (!a || x.tgl >= a) && (!z || x.tgl <= z);
    if (bahasa) { for (const x of semua('sesi')) if (x.jenis === 'bahasa' && dalam(x)) taruh(x); return o; }
    for (const x of semua('sesi')) if (x.jenis === 'absen' && dalam(x)) { pakai.add(x.halaqah + x.tgl); taruh(x, true); }
    for (const j of SETOR) for (const x of semua('sesi')) if (x.jenis === j && dalam(x) && !pakai.has(x.halaqah + x.tgl)) taruh(x);
    return o;
  };
  DM.jumlahHadir = m => { const o = { H: 0, I: 0, S: 0, A: 0 }; for (const t in m || {}) o[m[t].h]++; return o; };
  DM.hadir = sid => DM.jumlahHadir(DM.petaHadir('', '', false, sid)[sid]);
})(window.DM);
