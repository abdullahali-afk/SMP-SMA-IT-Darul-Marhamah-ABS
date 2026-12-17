/* Penyusun jadwal pelajaran otomatis — Darul Marhamah ABS
 * Aturan wajib (tidak pernah dilanggar):
 *   • satu guru tidak mengajar dua kelas pada waktu yang sama (dicek menurut jam, jadi SMP & SMA
 *     dengan susunan jam berbeda, juga program lain, ikut diperhitungkan)
 *   • satu kelas tidak diisi dua pelajaran pada jam yang sama
 *   • guru hanya dijadwalkan pada hari ia bisa mengajar
 *   • satu blok = beberapa jam pelajaran berurutan pada hari yang sama
 *   • jadwal yang dikunci (diatur manual) tidak diubah
 * Aturan anjuran (diusahakan): satu mapel tidak dua kali sehari di kelas yang sama, tidak ada jam
 *   kosong di tengah hari kelas, beban harian kelas & guru merata, jam kosong guru sedikit,
 *   blok tidak terpotong istirahat.
 * Cara kerja:
 *   1. beberapa percobaan susun cepat (yang paling sulit dulu) + perbaikan "min-konflik";
 *   2. memaksimalkan: blok yang tetap tidak muat dipecah lebih kecil (mis. 2 JP → 1 + 1) lalu dicari lagi;
 *   3. merapikan: hasil terbaik dipoles dengan memindah/menukar blok (simulated annealing)
 *      agar jam kosong kelas, mapel dobel, dan beban yang menumpuk berkurang.
 * Beberapa susunan jam (SMP, SMA, tiap program) bisa disusun sekaligus lewat o.kelompok.
 * Dipakai di Panel Admin (window.Penjadwal) dan bisa diuji di Node (module.exports).
 */
(function (root) {
  'use strict';
  const menit = (t) => { const m = /^(\d{1,2}):(\d{2})/.exec(String(t || '')); return m ? Number(m[1]) * 60 + Number(m[2]) : NaN; };
  const iris = (a1, a2, b1, b2) => a1 < b2 && b1 < a2;
  const f2 = x => String(x).padStart(2, '0'), keTeks = m => f2(Math.floor(m / 60) % 24) + ':' + f2(m % 60);
  const fpb = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) { const t = a % b; a = b; b = t; } return a; };
  const normHari = (arr) => [...new Set((arr || []).map(Number))].filter(d => d >= 1 && d <= 7).sort((a, b) => a - b);

  // Jumlah JP satu entri jadwal = jumlah jam pelajaran yang tercakup
  function jpEntri(e, jam) {
    if (e && Number(e.jp) > 0) return Number(e.jp);
    const m1 = menit(e.mulai), m2 = menit(e.selesai);
    const n = (jam || []).filter(p => iris(m1, m2, menit(p.mulai), menit(p.selesai))).length;
    return n || 1;
  }

  // Generator acak sederhana (agar hasil bisa diulang dengan seed yang sama)
  function acakDari(seed) { let s = (seed >>> 0) || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; }

  // Bobot biaya mutu jadwal (makin kecil makin baik)
  const B = { lubangKelas: 4, dobel: 25, jeda: 3, saran: 12, bebanKelas: 0.12, telat: 0.02, kosongGuru: 0.5, bebanGuru: 0.06 };

  /* o = { hari, jam, jml, geser,                 ← satu susunan jam (cara lama), atau
   *       kelompok: { kunci: {jam, jml, geser, hari} }  ← beberapa susunan jam sekaligus (ajar.kelompok = kunci)
   *       ajar: [{id, guru_id, kelas_id, jp, blok, tetap:[entri], saran:[entri], kelompok}],
   *       sibuk: [{guru_id|kelas_id, hari, mulai, selesai}], tersedia: {guru_id: [hari]}, waktu (ms), seed } */
  function susun(o) {
    const mulaiWaktu = Date.now();
    const batasWaktu = o.waktu == null ? 1500 : Math.max(80, Number(o.waktu) || 0);
    const tenggatAkhir = mulaiWaktu + batasWaktu;
    const acak = acakDari(o.seed || 20261208);
    const hariSekolah = normHari(o.hari || [1, 2, 3, 4, 5, 6]);

    // ----- Susunan jam (kelompok) -----
    const sumber = o.kelompok && Object.keys(o.kelompok).length ? o.kelompok : { _: { jam: o.jam, jml: o.jml, geser: o.geser } };
    const KEL = {};
    Object.keys(sumber).forEach(kk => {
      const s = sumber[kk] || {};
      const P = (s.jam || []).map(p => ({ mulai: p.mulai, selesai: p.selesai, m1: menit(p.mulai), m2: menit(p.selesai) }))
        .filter(p => p.m1 < p.m2).sort((a, b) => a.m1 - b.m1);
      const NP = P.length, hari = s.hari ? normHari(s.hari) : hariSekolah;
      const geser = s.geser || {}, G = d => Number(geser[d]) || 0;
      const maks = new Array(9).fill(0);
      hari.forEach(d => { const j = Number((s.jml || {})[d]); maks[d] = Math.min(NP, j > 0 ? j : NP); });
      const jeda = []; for (let p = 0; p < NP - 1; p++) jeda[p] = P[p + 1].m1 - P[p].m2 > 0; // ada istirahat setelah jam p
      const PH = d => G(d) ? P.map(p => ({ mulai: keTeks(p.m1 + G(d)), selesai: keTeks(p.m2 + G(d)) })) : P;
      KEL[kk] = { kunci: kk, P, NP, hari, G, maks, jeda, PH };
    });
    const daftarKel = Object.values(KEL);
    const HARI = normHari(daftarKel.flatMap(k => k.hari));

    // ----- Sel waktu guru: bentrok dicek menurut menit, bukan nomor JP -----
    const batas = [];
    daftarKel.forEach(k => k.hari.forEach(d => k.P.forEach(p => { batas.push(p.m1 + k.G(d), p.m2 + k.G(d)); })));
    const T0 = batas.length ? Math.min(...batas) : 0, T1 = batas.length ? Math.max(...batas) : 0;
    let LK = 0; batas.forEach(m => { LK = fpb(LK, m - T0); }); LK = LK || 5;
    const NC = Math.max(0, Math.round((T1 - T0) / LK));
    const MENIT_JP = (() => { const p = daftarKel.flatMap(k => k.P); return p.length ? p.reduce((n, x) => n + x.m2 - x.m1, 0) / p.length : 45; })();
    daftarKel.forEach(k => { k.sel = (d, s, L) => [Math.round((k.P[s].m1 + k.G(d) - T0) / LK), Math.round((k.P[s + L - 1].m2 + k.G(d) - T0) / LK)]; });
    // Sel yang termasuk jam pelajaran (untuk menghitung jam kosong guru; istirahat tidak dihitung)
    const selPelajaran = [];
    HARI.forEach(d => { const m = new Uint8Array(NC); daftarKel.forEach(k => { for (let p = 0; p < k.maks[d]; p++) { const [c1, c2] = k.sel(d, p, 1); for (let c = c1; c < c2; c++) m[c] = 1; } }); selPelajaran[d] = m; });

    // ----- Kelas ajar -----
    const tersedia = o.tersedia || {};
    const kunciAwal = Object.keys(KEL)[0];
    const ajar = (o.ajar || []).map(a => {
      const kel = KEL[a.kelompok] || KEL[kunciAwal];
      const t = tersedia[a.guru_id];
      const hari = kel.hari.filter(d => kel.maks[d] > 0 && (!t || !t.length || t.map(Number).includes(d)));
      const saran = new Set();
      (a.saran || []).forEach(e => { const d = Number(e.hari), m = menit(e.mulai), s = kel.P.findIndex(p => p.m1 + kel.G(d) === m); if (s >= 0) saran.add(d * 100 + s); });
      const boleh = new Uint8Array(10); hari.forEach(d => { boleh[d] = 1; });
      return Object.assign({}, a, { kel, hari, boleh, saran, tetap: (a.tetap || []).filter(e => e && e.hari && e.mulai && e.selesai) });
    });
    const kelasKel = {};
    ajar.forEach(a => { if (!kelasKel[a.kelas_id]) kelasKel[a.kelas_id] = a.kel; });

    // Jam yang sudah terisi (tetap/dikunci & jadwal di luar penyusunan ini) → kode -1
    const dasarG = {}, dasarK = {};
    const kosongHari = (n) => { const x = new Array(9).fill(null); HARI.forEach(d => { x[d] = new Int32Array(n); }); return x; };
    ajar.forEach(a => { if (!dasarG[a.guru_id]) dasarG[a.guru_id] = kosongHari(NC); if (!dasarK[a.kelas_id]) dasarK[a.kelas_id] = kosongHari(kelasKel[a.kelas_id].NP); });
    function tandai(e, gid, kid) {
      const d = Number(e.hari), m1 = menit(e.mulai), m2 = menit(e.selesai);
      if (!(m1 < m2)) return;
      const g = gid && dasarG[gid] && dasarG[gid][d];
      if (g) { const c1 = Math.max(0, Math.floor((m1 - T0) / LK)), c2 = Math.min(NC, Math.ceil((m2 - T0) / LK)); for (let c = c1; c < c2; c++) g[c] = -1; }
      const k = kid && dasarK[kid] && dasarK[kid][d];
      if (k) { const kel = kelasKel[kid]; for (let p = 0; p < kel.NP; p++) if (iris(m1, m2, kel.P[p].m1 + kel.G(d), kel.P[p].m2 + kel.G(d))) k[p] = -1; }
    }
    (o.sibuk || []).forEach(e => tandai(e, e.guru_id, e.kelas_id));
    ajar.forEach(a => a.tetap.forEach(e => tandai(e, a.guru_id, a.kelas_id)));
    const salinGrid = (src) => { const o2 = {}; Object.keys(src).forEach(id => { o2[id] = src[id].map(x => x && Int32Array.from(x)); }); return o2; };
    const isiAwalK = {}, menitAwalG = {};
    Object.keys(dasarK).forEach(id => { isiAwalK[id] = dasarK[id].map(x => x ? x.reduce((n, v) => n + (v ? 1 : 0), 0) : 0); });
    Object.keys(dasarG).forEach(id => { menitAwalG[id] = dasarG[id].map(x => x ? x.reduce((n, v) => n + (v ? LK : 0), 0) : 0); });

    // ----- Satuan (blok) yang harus ditempatkan: sisa JP dipecah per blok -----
    function buatUnit(kecil) { // kecil: Map(ai → ukuran blok paksa) untuk tahap memaksimalkan
      const unit = [];
      ajar.forEach((a, ai) => {
        const pakai = a.tetap.reduce((n, e) => n + jpEntri(e, a.kel.PH(Number(e.hari))), 0);
        let sisa = Math.max(0, (Number(a.jp) || 0) - pakai);
        const b0 = Math.max(1, Math.min(Number(a.blok) || 2, a.kel.NP || 1));
        const b = kecil && kecil.has(ai) ? kecil.get(ai) : b0;
        const potong = [];
        while (sisa > 0) { const L = Math.min(b, sisa); potong.push(L); sisa -= L; } // 3 JP blok 2 → 2 + 1
        const hariDipakai = new Set(a.tetap.map(e => Number(e.hari)));
        const bisaBeda = !(kecil && kecil.has(ai)) && a.hari.filter(d => !hariDipakai.has(d)).length >= potong.length;
        potong.forEach(L => unit.push({ ai, L, bedaHari: bisaBeda }));
      });
      return unit;
    }

    // ----- Keadaan satu susunan -----
    function buatKeadaan(unit) {
      const Gg = salinGrid(dasarG), Kk = salinGrid(dasarK);
      const isiK = {}, menitG = {};
      Object.keys(isiAwalK).forEach(id => { isiK[id] = isiAwalK[id].slice(); });
      Object.keys(menitAwalG).forEach(id => { menitG[id] = menitAwalG[id].slice(); });
      const letak = new Array(unit.length).fill(null);
      const hariAjar = ajar.map(a => { const m = new Int16Array(10); a.tetap.forEach(e => { m[Number(e.hari)]++; }); return m; });
      const S = { unit, letak, hariAjar, Gg, Kk, isiK, menitG };
      S.muat = (ui, d, s) => {
        const u = unit[ui], a = ajar[u.ai], kel = a.kel;
        if (!a.boleh[d] || s < 0 || s + u.L > kel.maks[d]) return false;
        const g = Gg[a.guru_id][d], k = Kk[a.kelas_id][d];
        if (!g || !k) return false;
        for (let p = s; p < s + u.L; p++) if (k[p]) return false;
        const [c1, c2] = kel.sel(d, s, u.L);
        for (let c = c1; c < c2; c++) if (g[c]) return false;
        if (u.bedaHari && hariAjar[u.ai][d]) return false;
        return true;
      };
      // Blok yang menghalangi (Set), atau null bila terhalang jam tetap / di luar jam
      S.halangan = (ui, d, s) => {
        const u = unit[ui], a = ajar[u.ai], kel = a.kel;
        if (!a.boleh[d] || s < 0 || s + u.L > kel.maks[d]) return null;
        const g = Gg[a.guru_id][d], k = Kk[a.kelas_id][d];
        if (!g || !k) return null;
        const hal = new Set();
        for (let p = s; p < s + u.L; p++) { const v = k[p]; if (v === -1) return null; if (v > 0) hal.add(v - 1); }
        const [c1, c2] = kel.sel(d, s, u.L);
        for (let c = c1; c < c2; c++) { const v = g[c]; if (v === -1) return null; if (v > 0) hal.add(v - 1); }
        return hal;
      };
      S.pasang = (ui, d, s) => {
        const u = unit[ui], a = ajar[u.ai], kel = a.kel, k = Kk[a.kelas_id][d], g = Gg[a.guru_id][d];
        for (let p = s; p < s + u.L; p++) k[p] = ui + 1;
        const [c1, c2] = kel.sel(d, s, u.L);
        for (let c = c1; c < c2; c++) g[c] = ui + 1;
        isiK[a.kelas_id][d] += u.L; menitG[a.guru_id][d] += (c2 - c1) * LK;
        hariAjar[u.ai][d]++; letak[ui] = { d, s };
      };
      S.lepas = (ui) => {
        const l = letak[ui]; if (!l) return;
        const u = unit[ui], a = ajar[u.ai], kel = a.kel, k = Kk[a.kelas_id][l.d], g = Gg[a.guru_id][l.d];
        for (let p = l.s; p < l.s + u.L; p++) k[p] = 0;
        const [c1, c2] = kel.sel(l.d, l.s, u.L);
        for (let c = c1; c < c2; c++) g[c] = 0;
        isiK[a.kelas_id][l.d] -= u.L; menitG[a.guru_id][l.d] -= (c2 - c1) * LK;
        hariAjar[u.ai][l.d]--; letak[ui] = null;
      };
      // Biaya per bagian (dipakai saat memoles & membandingkan hasil)
      S.biayaKelas = (kid, d) => {
        const k = Kk[kid][d]; if (!k) return 0;
        let isi = 0, awal = -1, akhir = -1, posisi = 0;
        for (let p = 0; p < k.length; p++) if (k[p]) { isi++; posisi += p; if (awal < 0) awal = p; akhir = p; }
        return isi ? (akhir - awal + 1 - isi) * B.lubangKelas + isi * isi * B.bebanKelas + posisi * B.telat : 0;
      };
      S.biayaGuru = (gid, d) => {
        const g = Gg[gid][d]; if (!g) return 0;
        const pel = selPelajaran[d];
        let awal = -1, akhir = -1;
        for (let c = 0; c < g.length; c++) if (g[c]) { if (awal < 0) awal = c; akhir = c; }
        if (awal < 0) return 0;
        let kosong = 0;
        for (let c = awal; c <= akhir; c++) if (!g[c] && pel[c]) kosong++;
        const jp = menitG[gid][d] / MENIT_JP;
        return kosong * LK / MENIT_JP * B.kosongGuru + jp * jp * B.bebanGuru;
      };
      S.biayaAjar = (ai, d) => { const n = hariAjar[ai][d]; return n > 1 ? (n - 1) * B.dobel : 0; };
      S.biayaUnit = (ui) => {
        const l = letak[ui]; if (!l) return 0;
        const u = unit[ui], a = ajar[u.ai]; let x = 0;
        for (let p = l.s; p < l.s + u.L - 1; p++) if (a.kel.jeda[p]) x += B.jeda;
        if (a.saran.size && !a.saran.has(l.d * 100 + l.s)) x += B.saran;
        return x;
      };
      S.total = () => {
        let x = 0;
        Object.keys(Kk).forEach(id => HARI.forEach(d => { x += S.biayaKelas(id, d); }));
        Object.keys(Gg).forEach(id => HARI.forEach(d => { x += S.biayaGuru(id, d); }));
        ajar.forEach((a, ai) => HARI.forEach(d => { x += S.biayaAjar(ai, d); }));
        unit.forEach((u, ui) => { x += S.biayaUnit(ui); });
        return x;
      };
      S.jpGagal = () => letak.reduce((n, l, ui) => n + (l ? 0 : unit[ui].L), 0);
      return S;
    }

    // ----- Tahap 1: percobaan susun cepat + perbaikan -----
    function satuPercobaan(unit, nomor, tenggat) {
      const S = buatKeadaan(unit), { letak, hariAjar, Kk } = S;
      const bebanGuru = {}; unit.forEach(u => { const g = ajar[u.ai].guru_id; bebanGuru[g] = (bebanGuru[g] || 0) + u.L; });
      const kapasitasGuru = g => { const a = ajar.find(x => x.guru_id === g); return a ? a.hari.reduce((n, d) => n + a.kel.maks[d], 0) || 1 : 1; };
      const kapG = {}; Object.keys(bebanGuru).forEach(g => { kapG[g] = kapasitasGuru(g); });
      function skor(ui, d, s) {
        const u = unit[ui], a = ajar[u.ai], kel = a.kel;
        let x = 0;
        for (let p = s; p < s + u.L - 1; p++) if (kel.jeda[p]) x += B.jeda;
        const sama = hariAjar[u.ai][d];
        if (sama) x += B.dobel * sama;
        if (hariAjar[u.ai][d - 1] || hariAjar[u.ai][d + 1]) x += 1;
        // jam kosong di tengah hari kelas bila blok dipasang di sini
        const k = Kk[a.kelas_id][d];
        let isi = 0, awal = -1, akhir = -1;
        for (let p = 0; p < kel.maks[d]; p++) if (k[p] || (p >= s && p < s + u.L)) { isi++; if (awal < 0) awal = p; akhir = p; }
        x += (akhir - awal + 1 - isi) * 1.5;
        x += (isi - u.L) * 0.6 + S.menitG[a.guru_id][d] / MENIT_JP * 0.35 + s * 0.04;
        if (a.saran.size && a.saran.has(d * 100 + s)) x -= 30;
        return x + acak() * (nomor ? 2.5 : 0.01);
      }
      function terbaik(ui) {
        const u = unit[ui], a = ajar[u.ai];
        let best = null, bs = Infinity;
        for (const d of a.hari) for (let s = 0; s + u.L <= a.kel.maks[d]; s++) {
          if (!S.muat(ui, d, s)) continue;
          const x = skor(ui, d, s); if (x < bs) { bs = x; best = { d, s }; }
        }
        return best;
      }
      // Urutan: blok panjang & guru paling padat dulu (paling sulit), sedikit diacak tiap percobaan
      const kunciUrut = unit.map(u => bebanGuru[ajar[u.ai].guru_id] / kapG[ajar[u.ai].guru_id] + u.L * 0.15 + (ajar[u.ai].saran.size ? 0.2 : 0) + (nomor ? acak() * 0.35 : 0));
      const urut = unit.map((u, i) => i).sort((i, j) => kunciUrut[j] - kunciUrut[i]);
      const gagal = [];
      for (const ui of urut) {
        const t = terbaik(ui);
        if (t) { S.pasang(ui, t.d, t.s); continue; }
        // Perbaikan cepat: geser satu blok lain yang menghalangi
        let beres = false;
        const a = ajar[unit[ui].ai];
        outer:
        for (const d of a.hari) for (let s = 0; s + unit[ui].L <= a.kel.maks[d]; s++) {
          const hal = S.halangan(ui, d, s);
          if (!hal || hal.size !== 1) continue;
          const lain = [...hal][0], lamaLain = letak[lain];
          S.lepas(lain);
          if (!S.muat(ui, d, s)) { S.pasang(lain, lamaLain.d, lamaLain.s); continue; }
          S.pasang(ui, d, s);
          const baru = terbaik(lain);
          if (baru) { S.pasang(lain, baru.d, baru.s); beres = true; break outer; }
          S.lepas(ui); S.pasang(lain, lamaLain.d, lamaLain.s);
        }
        if (!beres) gagal.push(ui);
      }
      // Perbaikan "min-konflik": blok yang belum dapat jam dipaksa masuk ke slot dengan halangan paling
      // sedikit; blok yang menghalangi dicabut lalu dicarikan tempat lagi. Aturan wajib tetap dijaga.
      if (gagal.length) {
        const antre = gagal;
        const jpAntre = () => antre.reduce((x, ui) => x + unit[ui].L, 0);
        let terbaikJp = jpAntre(), terbaikLetak = letak.slice();
        const tabu = new Map();
        for (let it = 0; it < 80000 && antre.length; it++) {
          if ((it & 31) === 0 && Date.now() > tenggat) break;
          const qi = Math.floor(acak() * antre.length), ui = antre[qi], u = unit[ui], a = ajar[u.ai];
          let pilih = null, biaya = Infinity;
          for (const d of a.hari) for (let s = 0; s + u.L <= a.kel.maks[d]; s++) {
            const hal = S.halangan(ui, d, s);
            if (!hal) continue;
            if (hal.size && (tabu.get(ui + ':' + d + ':' + s) || 0) > it) continue;
            let x = hal.size;
            hal.forEach(h2 => { x += unit[h2].L * 0.15; });
            if (hariAjar[u.ai][d]) x += u.bedaHari ? 0.9 : 0.3;
            x += acak() * 0.6;
            if (x < biaya) { biaya = x; pilih = { d, s, hal }; }
          }
          if (!pilih) continue;
          antre.splice(qi, 1);
          pilih.hal.forEach(h2 => { const l = letak[h2]; tabu.set(h2 + ':' + l.d + ':' + l.s, it + 6 + Math.floor(acak() * 12)); S.lepas(h2); antre.push(h2); });
          // hariAjar bisa membuat blok bedaHari "tidak muat" padahal sel kosong; di tahap ini dianggap anjuran
          S.pasang(ui, pilih.d, pilih.s);
          const jp = jpAntre();
          if (jp < terbaikJp) { terbaikJp = jp; terbaikLetak = letak.slice(); }
        }
        letak.slice().forEach((l, ui) => { if (l) S.lepas(ui); });
        terbaikLetak.forEach((l, ui) => { if (l) S.pasang(ui, l.d, l.s); });
      }
      return { letak: letak.slice(), gagalJp: S.jpGagal(), biaya: S.total() };
    }
    const lebihBaik = (x, y) => !y || x.gagalJp < y.gagalJp || (x.gagalJp === y.gagalJp && x.biaya < y.biaya - 1e-9);
    function cari(unit, tenggat) {
      let best = null, tanpaPerbaikan = 0;
      const jatahPerbaikan = Math.max(120, (tenggat - Date.now()) * 0.5);
      for (let n = 0; n < (o.percobaan || 400); n++) {
        const r = satuPercobaan(unit, n, Math.min(tenggat, Date.now() + jatahPerbaikan));
        if (lebihBaik(r, best)) { best = r; tanpaPerbaikan = 0; } else tanpaPerbaikan++;
        if (Date.now() > tenggat) break;
        if (!best.gagalJp && tanpaPerbaikan > 12) break;
      }
      return best;
    }

    // ----- Tahap 3: memoles (pindah satu blok / tukar dua blok di kelas yang sama) -----
    function poles(unit, awal, tenggat) {
      const S = buatKeadaan(unit), { letak } = S;
      awal.letak.forEach((l, ui) => { if (l) S.pasang(ui, l.d, l.s); });
      if (Date.now() >= tenggat || !unit.length) return { letak: letak.slice(), gagalJp: S.jpGagal(), biaya: S.total() };
      const perKelas = {};
      unit.forEach((u, ui) => { const k = ajar[u.ai].kelas_id; (perKelas[k] = perKelas[k] || []).push(ui); });
      let biaya = S.total(), gagalJp = S.jpGagal();
      let terbaik = { letak: letak.slice(), gagalJp, biaya };
      function bagian(uis, posisi) {
        const kk = new Map(), kg = new Map(), ka = new Map();
        uis.forEach((ui, i) => { const a = ajar[unit[ui].ai]; [letak[ui], posisi[i]].forEach(l => { if (!l) return; kk.set(a.kelas_id + '|' + l.d, [a.kelas_id, l.d]); kg.set(a.guru_id + '|' + l.d, [a.guru_id, l.d]); ka.set(unit[ui].ai + '|' + l.d, [unit[ui].ai, l.d]); }); });
        return () => { let x = 0; kk.forEach(([id, d]) => { x += S.biayaKelas(id, d); }); kg.forEach(([id, d]) => { x += S.biayaGuru(id, d); }); ka.forEach(([ai, d]) => { x += S.biayaAjar(ai, d); }); uis.forEach(ui => { x += S.biayaUnit(ui); }); return x; };
      }
      function coba(uis, posisi) {
        const lama = uis.map(ui => letak[ui]);
        const hitung = bagian(uis, posisi), sebelum = hitung();
        uis.forEach(ui => S.lepas(ui));
        let i = 0;
        for (; i < uis.length; i++) { if (!S.muat(uis[i], posisi[i].d, posisi[i].s)) break; S.pasang(uis[i], posisi[i].d, posisi[i].s); }
        const kembali = () => { uis.forEach(ui => S.lepas(ui)); uis.forEach((ui, j) => S.pasang(ui, lama[j].d, lama[j].s)); };
        if (i < uis.length) { kembali(); return null; }
        return { delta: hitung() - sebelum, kembali };
      }
      const mulai = Date.now(), lama = Math.max(1, tenggat - mulai);
      let suhu = 2;
      const terpasang = () => letak.map((l, ui) => l ? ui : -1).filter(x => x >= 0);
      let daftar = terpasang();
      for (let it = 0; ; it++) {
        if ((it & 63) === 0) {
          const now = Date.now(); if (now >= tenggat) break;
          suhu = 2 * Math.pow(0.01, (now - mulai) / lama);
          // Sisipkan blok yang belum dapat jam bila kini ada tempat
          if (gagalJp) {
            let masuk = false;
            letak.forEach((l, ui) => {
              if (l) return; const u = unit[ui], a = ajar[u.ai];
              let pilih = null, bs = Infinity;
              for (const d of a.hari) for (let s = 0; s + u.L <= a.kel.maks[d]; s++) if (S.muat(ui, d, s)) { const x = S.hariAjar[u.ai][d] * B.dobel + s * 0.1 + acak(); if (x < bs) { bs = x; pilih = { d, s }; } }
              if (pilih) { S.pasang(ui, pilih.d, pilih.s); masuk = true; return; }
              // Belum ada tempat: coba geser satu blok penghalang ke tempat lain
              const calon = [];
              for (const d of a.hari) for (let s = 0; s + u.L <= a.kel.maks[d]; s++) { const hal = S.halangan(ui, d, s); if (hal && hal.size === 1) calon.push({ d, s, lain: [...hal][0] }); }
              for (let n = calon.length; n > 0; n--) {
                const c = calon.splice(Math.floor(acak() * n), 1)[0], lain = c.lain, lamaL = letak[lain];
                S.lepas(lain);
                if (!S.muat(ui, c.d, c.s)) { S.pasang(lain, lamaL.d, lamaL.s); continue; }
                S.pasang(ui, c.d, c.s);
                const ul = unit[lain], al = ajar[ul.ai]; let ke = null;
                for (const d of al.hari) { for (let s = 0; s + ul.L <= al.kel.maks[d]; s++) if (S.muat(lain, d, s)) { ke = { d, s }; break; } if (ke) break; }
                if (ke) { S.pasang(lain, ke.d, ke.s); masuk = true; break; }
                S.lepas(ui); S.pasang(lain, lamaL.d, lamaL.s);
              }
            });
            if (masuk) { daftar = terpasang(); gagalJp = S.jpGagal(); biaya = S.total(); if (lebihBaik({ gagalJp, biaya }, terbaik)) terbaik = { letak: letak.slice(), gagalJp, biaya }; }
          }
        }
        if (!daftar.length) break;
        const ui = daftar[Math.floor(acak() * daftar.length)], u = unit[ui], a = ajar[u.ai];
        let r = null;
        if (acak() < 0.5) {
          const d = a.hari[Math.floor(acak() * a.hari.length)], ruang = a.kel.maks[d] - u.L + 1;
          if (!d || ruang <= 0) continue;
          const s = Math.floor(acak() * ruang), l = letak[ui];
          if (l.d === d && l.s === s) continue;
          r = coba([ui], [{ d, s }]);
        } else {
          const kawan = perKelas[a.kelas_id], uj = kawan[Math.floor(acak() * kawan.length)];
          if (uj === ui || !letak[uj] || unit[uj].L !== u.L) continue;
          r = coba([ui, uj], [letak[uj], letak[ui]]);
        }
        if (!r) continue;
        if (r.delta <= 0 || acak() < Math.exp(-r.delta / suhu)) {
          biaya += r.delta;
          if (lebihBaik({ gagalJp, biaya }, terbaik)) terbaik = { letak: letak.slice(), gagalJp, biaya };
        } else r.kembali();
      }
      return terbaik;
    }

    // ----- Jalankan -----
    let unit = buatUnit(null);
    let best = unit.length ? cari(unit, mulaiWaktu + batasWaktu * 0.5) : { letak: [], gagalJp: 0, biaya: 0 };
    // Tahap 2 — memaksimalkan: blok diperkecil (2 JP → 1 + 1, 3 → 2 + 1 …). Pertama blok yang tidak muat; bila
    // belum cukup, juga blok lain di kelas yang sama dan blok guru yang sama (mis. Informatika 2 JP dipecah
    // ke dua hari agar mapel lain mendapat jam kosongnya).
    // (sebelumnya: poles singkat — sering sudah cukup untuk menyisipkan sisa blok tanpa memecah apa pun)
    if (best.gagalJp && unit.length) best = poles(unit, best, Date.now() + batasWaktu * 0.1);
    const kecil = new Map();
    let unitK = unit, dipecah = 0;
    for (let tahap = 0; best.gagalJp && tahap < 4 && Date.now() < mulaiWaktu + batasWaktu * 0.8; tahap++) {
      const gagalU = best.letak.map((l, ui) => l ? -1 : ui).filter(ui => ui >= 0);
      const perkecil = (ai) => { const b = Math.max(0, ...unitK.filter(u => u.ai === ai).map(u => u.L)); if (b > 1) { kecil.set(ai, b - 1); return true; } return false; };
      let ada = false;
      gagalU.forEach(ui => { if (unit[ui].L > 1 && perkecil(unit[ui].ai)) ada = true; });
      if (!ada) {
        const kelasG = new Set(gagalU.map(ui => ajar[unit[ui].ai].kelas_id)), guruG = new Set(gagalU.map(ui => ajar[unit[ui].ai].guru_id));
        ajar.forEach((a, ai) => { if ((kelasG.has(a.kelas_id) || guruG.has(a.guru_id)) && perkecil(ai)) ada = true; });
      }
      if (!ada) break;
      unitK = buatUnit(kecil);
      const r2 = cari(unitK, Math.min(mulaiWaktu + batasWaktu * 0.8, Date.now() + batasWaktu * 0.2));
      // Blok asli lebih disukai: hasil pecahan dipakai hanya bila JP terjadwal bertambah
      if (r2 && r2.gagalJp < best.gagalJp) { best = r2; unit = unitK; dipecah = kecil.size; }
    }
    // Tahap 3 — memoles sisa waktu
    if (unit.length) best = poles(unit, best, tenggatAkhir);

    // ----- Susun hasil -----
    const jadwal = {};
    ajar.forEach(a => { jadwal[a.id] = a.tetap.map(e => Object.assign({}, e)); });
    best.letak.forEach((l, ui) => {
      if (!l) return;
      const u = unit[ui], a = ajar[u.ai], kel = a.kel, g = kel.G(l.d);
      jadwal[a.id].push({ hari: l.d, mulai: g ? keTeks(kel.P[l.s].m1 + g) : kel.P[l.s].mulai, selesai: g ? keTeks(kel.P[l.s + u.L - 1].m2 + g) : kel.P[l.s + u.L - 1].selesai, ruang: a.ruang || '', jp: u.L });
    });
    Object.keys(jadwal).forEach(id => jadwal[id].sort((x, y) => x.hari - y.hari || menit(x.mulai) - menit(y.mulai)));
    const sisa = {};
    best.letak.forEach((l, ui) => { if (l) return; const id = ajar[unit[ui].ai].id; sisa[id] = (sisa[id] || 0) + unit[ui].L; });
    // Keadaan akhir, untuk menjelaskan mengapa sisa JP tidak muat
    const akhir = Object.keys(sisa).length ? buatKeadaan(unit) : null;
    if (akhir) best.letak.forEach((l, ui) => { if (l) akhir.pasang(ui, l.d, l.s); });
    const gagal = Object.keys(sisa).map(id => ({ id, sisa: sisa[id], alasan: alasan(ajar.find(x => x.id === id)) }));
    function alasan(a) {
      if (!a.kel.NP) return 'Jam pelajaran belum diatur.';
      if (!a.hari.length) return 'Hari mengajar guru tidak ada yang cocok dengan hari sekolah.';
      // Jam kosong kelas ini: guru sedang apa?
      const kosong = [], olehKunci = [];
      a.kel.hari.forEach(d => {
        const k = akhir.Kk[a.kelas_id][d]; if (!k) return;
        for (let p = 0; p < a.kel.maks[d]; p++) {
          if (k[p]) continue;
          const nama = NAMA_HARI[d] + ' JP ' + (p + 1);
          kosong.push(nama);
          if (!a.boleh[d]) continue;
          const g = akhir.Gg[a.guru_id][d], [c1, c2] = a.kel.sel(d, p, 1);
          let kunci = false; for (let c = c1; c < c2; c++) if (g[c] === -1) kunci = true;
          if (kunci) olehKunci.push(nama);
        }
      });
      if (!kosong.length) return 'Semua jam pelajaran kelas ini sudah terisi: JP per pekan kelas ini melebihi jumlah jam pelajarannya.';
      if (olehKunci.length) return 'Jam kosong kelas ini (' + olehKunci.join(', ') + ') bertepatan dengan jam mengajar guru ini yang dikunci 🔒 (atau di program lain). Buka kunci jam itu atau pindahkan manual, lalu klik "Susun ulang semua".';
      return 'Jam kosong kelas ini (' + kosong.join(', ') + ') bertepatan dengan jam mengajar guru ini di kelas lain. Tambah hari mengajar guru, buka kunci 🔒 jadwal yang menghalangi, atau tukar manual di tab Jadwal.';
    }
    return { jadwal, gagal, unit: unit.length, ditempatkan: best.letak.filter(Boolean).length, dipecah, mutu: mutu(jadwal), ms: Date.now() - mulaiWaktu };

    // Ringkasan mutu (untuk laporan): jam kosong di tengah hari kelas & mapel dobel sehari
    function mutu(jdw) {
      let lubang = 0, dobel = 0;
      const perKD = {};
      ajar.forEach(a => {
        const hariN = {};
        (jdw[a.id] || []).forEach(e => {
          const d = Number(e.hari); hariN[d] = (hariN[d] || 0) + 1;
          const kel = a.kel, m1 = menit(e.mulai), m2 = menit(e.selesai), x = perKD[a.kelas_id + '|' + d] = perKD[a.kelas_id + '|' + d] || { kel, d, isi: new Uint8Array(kel.NP) };
          for (let p = 0; p < kel.NP; p++) if (iris(m1, m2, kel.P[p].m1 + kel.G(d), kel.P[p].m2 + kel.G(d))) x.isi[p] = 1;
        });
        Object.values(hariN).forEach(n => { if (n > 1) dobel += n - 1; });
      });
      Object.values(perKD).forEach(x => { const i = [...x.isi]; const a1 = i.indexOf(1), a2 = i.lastIndexOf(1); if (a1 >= 0) for (let p = a1; p <= a2; p++) if (!i[p]) lubang++; });
      return { lubangKelas: lubang, mapelDobel: dobel };
    }
  }

  // Bentrokan satu entri dengan semua jadwal lain (untuk atur manual). semua = [{id, guru_id, kelas_id, jadwal:[...]}]
  function cariBentrok(semua, calon, e, kecualiIndex) {
    const m1 = menit(e.mulai), m2 = menit(e.selesai), hasil = [];
    for (const a of semua) {
      if (a.guru_id !== calon.guru_id && a.kelas_id !== calon.kelas_id) continue;
      (a.jadwal || []).forEach((x, i) => {
        if (a.id === calon.id && i === kecualiIndex) return;
        if (Number(x.hari) === Number(e.hari) && iris(m1, m2, menit(x.mulai), menit(x.selesai)))
          hasil.push({ ajar: a, entri: x, jenis: a.guru_id === calon.guru_id ? 'guru' : 'kelas' });
      });
    }
    return hasil;
  }

  const NAMA_HARI = ['', 'Senin', 'Selasa', 'Rabu', 'Kamis', "Jum'at", 'Sabtu', 'Ahad'];
  const api = { susun, jpEntri, cariBentrok, menit, NAMA_HARI };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.Penjadwal = api;
})(typeof window !== 'undefined' ? window : this);
