/* Data contoh. Semua nama dan angka di sini KARANGAN, bukan data santri sebenarnya. */
(function (DM) {
  'use strict';
  DM.SURAH = "Al-Fatihah,Al-Baqarah,Ali 'Imran,An-Nisa',Al-Ma'idah,Al-An'am,Al-A'raf,Al-Anfal,At-Taubah,Yunus,Hud,Yusuf,Ar-Ra'd,Ibrahim,Al-Hijr,An-Nahl,Al-Isra',Al-Kahf,Maryam,Taha,Al-Anbiya',Al-Hajj,Al-Mu'minun,An-Nur,Al-Furqan,Asy-Syu'ara',An-Naml,Al-Qasas,Al-'Ankabut,Ar-Rum,Luqman,As-Sajdah,Al-Ahzab,Saba',Fatir,Yasin,As-Saffat,Sad,Az-Zumar,Gafir,Fussilat,Asy-Syura,Az-Zukhruf,Ad-Dukhan,Al-Jasiyah,Al-Ahqaf,Muhammad,Al-Fath,Al-Hujurat,Qaf,Az-Zariyat,At-Tur,An-Najm,Al-Qamar,Ar-Rahman,Al-Waqi'ah,Al-Hadid,Al-Mujadilah,Al-Hasyr,Al-Mumtahanah,As-Saff,Al-Jumu'ah,Al-Munafiqun,At-Tagabun,At-Talaq,At-Tahrim,Al-Mulk,Al-Qalam,Al-Haqqah,Al-Ma'arij,Nuh,Al-Jinn,Al-Muzzammil,Al-Muddassir,Al-Qiyamah,Al-Insan,Al-Mursalat,An-Naba',An-Nazi'at,'Abasa,At-Takwir,Al-Infitar,Al-Mutaffifin,Al-Insyiqaq,Al-Buruj,At-Tariq,Al-A'la,Al-Gasyiyah,Al-Fajr,Al-Balad,Asy-Syams,Al-Lail,Ad-Duha,Asy-Syarh,At-Tin,Al-'Alaq,Al-Qadr,Al-Bayyinah,Az-Zalzalah,Al-'Adiyat,Al-Qari'ah,At-Takasur,Al-'Asr,Al-Humazah,Al-Fil,Quraisy,Al-Ma'un,Al-Kausar,Al-Kafirun,An-Nasr,Al-Masad,Al-Ikhlas,Al-Falaq,An-Nas".split(',');
  DM.buatContoh = function () {
    let b = 20261223; const acak = () => { b = (b * 1103515245 + 12345) % 2147483648; return b / 2147483648; };
    const bil = (a, z) => a + Math.floor(acak() * (z - a + 1)), dari = a => a[Math.floor(acak() * a.length)];
    const kini = DM.tgl(), g = n => DM.geser(kini, n), bln = kini.slice(0, 7);
    const T = {}; let no = 0;
    const isi = (t, a) => { T[t] = a.map(r => Object.assign({ id: t[0] + (++no).toString(36) + 'x' }, r)); return T[t]; };
    const D1 = ['Aisyah', 'Khadijah', 'Hafshah', 'Maryam', 'Zahra', 'Naila', 'Salma', 'Rahma', 'Asma', 'Sumayyah', 'Hanifah', 'Nabila', 'Syifa', 'Alya', 'Kayla', 'Raihanah', 'Shafiyyah', 'Ruqayyah', 'Nusaibah', 'Atikah'];
    const D2 = ['Putri Ramadhani', 'Nur Azizah', 'Salsabila', 'Az-Zahra', 'Mufidah', 'Khairunnisa', 'Humaira', 'Amalia', 'Rizqiyah', 'Fauziyah', 'Inayah', 'Maulida', 'Qonita'];
    const pg = isi('pegawai', [['Ustadzah Ummu Habibah, S.Pd.', 'Kepala Sekolah'], ['Ustadzah Lathifah, S.Pd.I.', 'Musyrifah Tahfidz'], ['Ustadzah Sakinah, Lc.', 'Musyrifah Tahfidz'], ['Ustadzah Mawaddah, S.Ag.', 'Musyrifah Tahfidz'], ['Ustadzah Karimah', 'Musyrifah Tahfidz'], ['Ustadzah Hasanah, S.Pd.', 'Guru'], ['Ustadzah Wardah, S.Si.', 'Guru'], ['Ustadzah Najwa, S.S.', 'Guru'], ['Ustadzah Rofiah', 'Musyrifah Asrama'], ['Ustadzah Tsuraya', 'Musyrifah Asrama'], ['Ibu Marwah, S.E.', 'Bendahara'], ['Ibu Shofia, A.Md.Kep.', 'Petugas UKS'], ['Ustadzah Dzakiyyah, S.Psi.', 'Konselor'], ['Ibu Halimah', 'Dapur']].map(([nama, jabatan], i) => ({ nama, jabatan, program: DM.PROG[i % 2], hp: '0812555010' + (10 + i), pendidikan: 'S1', hafalan: i > 0 && i < 5 ? 30 : bil(2, 15), masuk: (2017 + i % 7) + '-07-10', status: 'Aktif' })));
    const kls = isi('kelas', [['VII', 'SMP'], ['VIII', 'SMP'], ['IX', 'SMP'], ['X', 'SMA'], ['XI', 'SMA'], ['XII', 'SMA']].map(([n, j], i) => ({ nama: n + ' ' + DM.PROG[i % 2], program: DM.PROG[i % 2], jenjang: j, wali: pg[5 + i % 3].id })));
    const hl = isi('halaqah', ['Abu Bakar', 'Umar', 'Utsman', 'Ali'].map((n, i) => ({ nama: 'Halaqah ' + n, program: DM.PROG[i % 2], guru: pg[1 + i].id, ruang: dari(['Masjid', 'Aula', 'Ruang 2', 'Teras utara']), jam: '05.30 - 07.00' })));
    const km = isi('kamar', ['Firdaus 1', 'Firdaus 2', "Na'im 1", "Na'im 2", 'Salam 1', 'Salam 2'].map((n, i) => ({ nama: n, lantai: String(1 + (i >> 1)), program: DM.PROG[i % 2], isi: 12, musyrifah: pg[8 + i % 2].id })));
    const nama = new Set(); while (nama.size < 60) nama.add(dari(D1) + ' ' + dari(D2));
    const sn = isi('santri', [...nama].map((n, i) => {
      const k = kls[i % 6], p = i % 2;
      return { nama: n, nis: '26' + String(1001 + i), nisn: '00' + bil(10000000, 99999999), program: k.program, jenjang: k.jenjang, kelas: k.id, halaqah: hl[p + 2 * ((i >> 1) % 2)].id, kamar: km[p + 2 * ((i >> 1) % 3)].id, status: 'Aktif', tmpt: dari(['Makassar', 'Gowa', 'Maros', 'Bone', 'Parepare']), lahir: (2014 - i % 6) + '-' + DM.pad(bil(1, 12)) + '-' + DM.pad(bil(1, 28)), alamat: 'Alamat contoh', wali: 'Bapak ' + dari(['Hamzah', 'Salman', 'Bilal', 'Zaid', 'Anas', 'Umair', 'Mush‘ab']), hp: '0813555' + String(1000 + i), awal: bil(20, 260), alergi: i % 13 === 0 ? 'Alergi udang' : '' };
    }));
    isi('mapel', [["Fiqih", 'Diniyah', 75], ['Aqidah Akhlak', 'Diniyah', 75], ['Bahasa Arab', 'Bahasa', 75], ['Bahasa Indonesia', 'Umum', 75], ['Matematika', 'Umum', 70], ['IPA', 'Umum', 70], ['Bahasa Inggris', 'Bahasa', 70]].map(([nama, kel, kkm]) => ({ nama, kel, kkm })));
    isi('target', sn.map(s => ({ santri: s.id, mulai: g(-30), akhir: g(60), hlm: dari([20, 30, 40]) })));
    // Setoran 24 hari terakhir
    const sesi = [], rajin = Object.fromEntries(sn.map(s => [s.id, .15 + acak() * .85])), letak = Object.fromEntries(sn.map(s => [s.id, [bil(17, 60), 1]]));
    for (let n = 24; n >= 0; n--) {
      const t = g(-n); if (DM.keTgl(t).getDay() === 0) continue;
      for (const [hi, q] of hl.entries()) for (const jenis of ['ziyadah', 'murojaah', 'tahsin', 'bahasa']) {
        if ((jenis === 'tahsin' && n % 3) || (jenis === 'bahasa' && n % 2) || (n === 0 && (hi > 1 || jenis !== 'ziyadah'))) continue;
        const o = {};
        for (const s of sn.filter(s => s.halaqah === q.id)) {
          const x = acak(), hd = x > .07 ? 'H' : x > .045 ? 'S' : x > .02 ? 'I' : 'A', r = rajin[s.id], c = { h: hd };
          if (hd === 'H') {
            if (jenis === 'ziyadah' && acak() < .45 + r * .5) { const L = letak[s.id], pj = bil(6, 14); c.surah = DM.SURAH[L[0] - 1]; c.ayat = L[1] + '-' + (L[1] + pj); L[1] += pj + 1; if (L[1] > 40) { L[0]++; L[1] = 1; } c.hlm = r > .6 ? dari([.5, 1, 1]) : .5; c.n = r > .5 ? dari(['A', 'A', 'B']) : dari(['B', 'C', 'A']); }
            if (jenis === 'murojaah') { c.juz = String(bil(1, Math.max(1, Math.floor(s.awal / 20)))); c.hlm = bil(2, 10); c.n = dari(['A', 'A', 'B', 'C']); }
            if (jenis === 'tahsin') { c.jilid = 'Jilid ' + bil(3, 6); c.hlm = bil(1, 3); c.n = dari(['A', 'B', 'B']); }
            if (jenis === 'bahasa') { c.kata = bil(4, 10); c.n = dari(['A', 'B', 'B']); }
          }
          o[s.id] = c;
        }
        sesi.push({ jenis, tgl: t, halaqah: q.id, isi: o });
      }
    }
    isi('sesi', sesi);
    const S = i => sn[i % 60].id;
    isi('tasmi', Array.from({ length: 9 }, (_, i) => ({ tgl: g(-3 * i - 1), santri: S(i * 7), juz: 'Juz ' + (30 - i % 4), penguji: pg[1 + i % 4].id, tajwid: bil(75, 96), lancar: bil(70, 97), hasil: i === 4 ? 'Mengulang' : 'Lulus' })));
    isi('jilid', Array.from({ length: 5 }, (_, i) => ({ tgl: g(-4 * i - 2), santri: S(i * 5 + 1), jilid: 'Jilid ' + (3 + i % 3), penguji: pg[1 + i % 4].id, fashahah: bil(75, 90), tajwid: bil(72, 92), suara: bil(75, 90), lancar: bil(74, 95), hasil: 'Naik' })));
    isi('kosakata', [['Sekolah', 'مَدْرَسَة', 'sekolah'], ['Sekolah', 'كِتَاب', 'buku'], ['Sekolah', 'قَلَم', 'pena'], ['Asrama', 'غُرْفَة', 'kamar'], ['Asrama', 'سَرِير', 'tempat tidur']].map(([tema, kata, arti]) => ({ tema, bahasa: 'Arab', kata, arti })));
    const ek = isi('ekskul', [['Memanah', 6, '16:00'], ['Tata Boga', 5, '16:00'], ['Kaligrafi', 3, '15:45']].map(([nama, d, jam], i) => ({ nama, hari: DM.HARI[d], jam, pembina: pg[5 + i].id, kuota: 20 })));
    isi('anggota_ekskul', Array.from({ length: 24 }, (_, i) => ({ santri: S(i * 2), ekskul: ek[i % 3].id, nilai: dari(['A', 'B']) })));
    isi('dokumentasi', [{ tgl: g(-6), judul: 'Praktik salat jenazah', jenis: 'Praktik', kelas: kls[2].id, guru: pg[5].id }]);
    isi('izin', [[2, -3, -1, 'Disetujui', 'Rumah', 'Menghadiri walimah kakak'], [9, 0, 2, 'Diajukan', 'Klinik gigi', 'Kontrol gigi'], [17, 1, 3, 'Diajukan', 'Rumah', 'Keluarga sakit'], [24, -1, 1, 'Disetujui', 'Rumah', 'Acara keluarga'], [31, -9, -7, 'Sudah kembali', 'Rumah', 'Perpanjangan paspor']].map(([i, a, z, status, tujuan, alasan]) => ({ santri: S(i), keluar: g(a), jam: '09:00', kembali: g(z), tujuan, alasan, jemput: sn[i].wali, status, tibaTgl: status === 'Sudah kembali' ? g(z) : '' })));
    isi('poin', [[-1, 5, 'Pelanggaran', 'Kedisiplinan', 'Terlambat salat berjamaah', 5, 'Menunggu'], [-2, 12, 'Prestasi', 'Lomba', 'Juara 2 MHQ 5 juz tingkat kota', 40, 'Disahkan'], [-4, 5, 'Pelanggaran', 'Kebersihan', 'Tidak piket kamar', 5, 'Disahkan'], [-5, 20, 'Pelanggaran', 'Kedisiplinan', 'Kembali asrama lewat batas waktu', 15, 'Disahkan'], [-8, 33, 'Prestasi', 'Tahfidz', "Tasmi' 3 juz sekali duduk", 30, 'Disahkan'], [-10, 5, 'Pelanggaran', 'Adab', 'Berkata kurang sopan', 10, 'Disahkan'], [-12, 41, 'Prestasi', 'Akademik', 'Nilai tertinggi matematika', 20, 'Disahkan']].map(([d, i, jenis, kategori, uraian, nilai, status]) => ({ tgl: g(d), santri: S(i), jenis, kategori, uraian, nilai, status })));
    isi('jenguk', [3, 8, 22].map((i, n) => ({ tgl: g(-n * 2 - 1), santri: S(i), tamu: sn[i].wali, hub: 'Ayah', datang: '09:30', pulang: '11:00' })));
    isi('kiriman', [4, 15, 28].map((i, n) => ({ tgl: g(-n), santri: S(i), barang: dari(['Makanan ringan', 'Pakaian', 'Buku']), petugas: pg[8].id, status: n ? 'Diserahkan' : 'Di pos' })));
    isi('telepon', [6, 7, 11].map((i, n) => ({ tgl: g(n), jam: '16:' + (10 + n * 15), santri: S(i), tujuan: 'Ibu', menit: 15 })));
    isi('laundry', [1, 10, 19, 27].map((i, n) => ({ tgl: g(-n), santri: S(i), jumlah: bil(6, 14), ket: 'Seragam dan gamis', status: ['Diterima', 'Dicuci', 'Selesai', 'Diambil'][n] })));
    isi('karakter', [[5, 'Tanggung jawab', 'Perlu bimbingan', 'Beberapa kali lupa jadwal piket.', 'Dipantau'], [14, 'Kepedulian', 'Berkembang baik', 'Menemani teman yang sakit di UKS.', 'Selesai']].map(([i, aspek, sifat, uraian, status], n) => ({ tgl: g(-n * 3 - 2), santri: S(i), aspek, sifat, uraian, status })));
    const ob = isi('obat', [['Parasetamol 500 mg', 'Tablet', 100, 20, 300], ['Oralit', 'Tablet', 22, 20, 200], ['Minyak kayu putih', 'Alat', 12, 5, 400], ['Salep luka', 'Salep', 8, 3, 18]].map(([nama, jenis, stok, min, e]) => ({ nama, jenis, stok, min, exp: g(e) })));
    isi('uks', [[0, 13, 'Demam dan pusing', 38.2, 'Demam', 0, 6, 'Istirahat'], [0, 26, 'Sakit perut', 36.8, 'Diare ringan', 1, 4, 'Istirahat'], [-1, 40, 'Luka lecet', 36.5, 'Luka ringan', 3, 1, 'Kembali belajar'], [-3, 8, 'Demam tiga hari', 39, 'Observasi', 0, 6, 'Dirujuk']].map(([d, i, keluhan, suhu, diagnosa, o, jml, status]) => ({ tgl: g(d), santri: S(i), keluhan, suhu, diagnosa, obat: ob[o].id, jml, aturan: '3 x 1', status, petugas: pg[11].id })));
    isi('konseling', [[5, 'Belajar', 'Berjalan'], [20, 'Rutin', 'Terjadwal'], [36, 'Pertemanan', 'Selesai']].map(([i, kategori, status], n) => ({ tgl: g(2 - n * 3), santri: S(i), konselor: pg[12].id, kategori, catatan: 'Catatan contoh.', status })));
    const bl = n => { const d = DM.keTgl(bln + '-01'); d.setMonth(d.getMonth() + n); return DM.tgl(d).slice(0, 7); };
    const tg = []; for (let n = -5; n <= 0; n++) sn.forEach((s, i) => { const lunas = n < 0 ? acak() > (i % 9 === 0 ? .6 : .05) : acak() > .45, seb = !lunas && acak() < .25; tg.push({ santri: s.id, jenis: 'Infaq bulanan', bulan: bl(n), nominal: 1200000, dibayar: lunas ? 1200000 : seb ? 600000 : 0, tglBayar: lunas || seb ? (d => d > kini ? kini : d)(bl(n) + '-' + DM.pad(bil(1, 20))) : '', cara: lunas ? dari(['Transfer', 'Tunai']) : '' }); });
    isi('tagihan', tg);
    isi('kas', [[-1, 'Keluar', 'Dapur', 'Belanja sayur dan lauk', 1850000], [-2, 'Masuk', 'Donasi', 'Donasi hamba Allah', 5000000], [-4, 'Keluar', 'Operasional', 'Listrik dan air', 3200000], [-7, 'Keluar', 'Sarpras', 'Perbaikan pompa air', 750000]].map(([d, jenis, pos, uraian, nominal]) => ({ tgl: g(d), jenis, pos, uraian, nominal })));
    isi('absen', Array.from({ length: 24 }, (_, n) => ({ tgl: g(-n - 1), isi: Object.fromEntries(pg.map(p => { const x = acak(), s = x > .06 ? 'H' : x > .03 ? 'I' : 'S'; return [p.id, s === 'H' ? { s, m: acak() > .12 ? '06:' + bil(40, 59) : '07:' + bil(10, 35), p: '15:' + bil(10, 50) } : { s }]; })) })).filter(r => DM.keTgl(r.tgl).getDay()));
    isi('cuti', [{ pegawai: pg[6].id, jenis: 'Izin', mulai: g(1), akhir: g(2), alasan: 'Urusan keluarga', status: 'Diajukan' }, { pegawai: pg[9].id, jenis: 'Sakit', mulai: g(-6), akhir: g(-5), status: 'Disetujui' }]);
    isi('kerja', [{ tgl: kini, pegawai: pg[10].id, uraian: 'Rekap infaq bulan ini', jenis: 'Utama', status: 'Dikerjakan' }, { tgl: g(-1), pegawai: pg[13].id, uraian: 'Belanja mingguan dapur', jenis: 'Utama', status: 'Selesai' }]);
    isi('pengembangan', [{ tgl: g(-20), pegawai: pg[1].id, jenis: 'Pelatihan', nama: 'Pelatihan metode tahsin', tingkat: 'Kota' }]);
    isi('saran', [{ tgl: g(-1), dari: 'Wali santri', judul: 'Jadwal kunjungan', isi: 'Mohon jadwal kunjungan dibagikan lebih awal.', status: 'Baru' }]);
    const br = isi('barang', [['INV-001', 'Proyektor', 'Elektronik', 3, 'Ruang TU'], ['INV-002', 'Meja belajar', 'Mebel', 80, 'Kelas'], ['INV-003', 'Busur panah', 'Olahraga', 10, 'Gudang'], ['INV-004', 'Mesin cuci', 'Elektronik', 4, 'Laundry']].map(([kode, nama, kategori, jml, lokasi], i) => ({ kode, nama, kategori, jml, lokasi, kondisi: i === 3 ? 'Rusak ringan' : 'Baik', asal: 'Pembelian', tahun: 2023 + i % 3 })));
    isi('pinjam', [{ tgl: g(-5), barang: br[0].id, peminjam: 'Panitia daurah', jml: 1, kembali: g(-2), status: 'Dipinjam' }]);
    isi('rusak', [{ tgl: g(-3), barang: br[3].id, ket: 'Pengering tidak berputar', status: 'Dilaporkan' }]);
    isi('pengadaan', [{ tgl: g(-2), nama: "Mushaf Al-Qur'an", jml: 30, harga: 95000, toko: 'Toko buku', status: 'Diusulkan' }]);
    const bh = isi('bahan', [['Beras', 'Pokok', 'kg', 300, 100, 25], ['Telur', 'Lauk', 'butir', 600, 200, 60], ['Minyak goreng', 'Pokok', 'liter', 60, 20, 5], ['Bawang merah', 'Bumbu', 'kg', 25, 5, 1.5], ['Gas', 'Lainnya', 'tabung', 12, 3, .7]].map(([nama, kategori, satuan, awal, min, _p]) => ({ nama, kategori, satuan, awal, min, _p })));
    const mt = []; for (let n = 9; n >= 1; n--) bh.forEach((x, i) => { if (n === 5 && i < 2) mt.push({ tgl: g(-n), bahan: x.id, jenis: 'Masuk', jml: x._p * 6, harga: i ? 720000 : 2100000, ket: 'Belanja pasar' }); mt.push({ tgl: g(-n), bahan: x.id, jenis: 'Keluar', jml: Math.round(x._p * (.8 + acak() * .4) * 10) / 10, ket: 'Masak harian' }); });
    bh.forEach(x => delete x._p); isi('mutasi', mt.reverse());
    isi('pendaftar', ['Mendaftar', 'Mendaftar', 'Berkas lengkap', 'Berkas lengkap', 'Tes', 'Tes', 'Tes', 'Lulus', 'Lulus', 'Daftar ulang', 'Tidak lulus'].map((tahap, i) => ({ nama: D1[19 - i] + ' ' + D2[i], daftar: g(-i * 2), jenjang: DM.JENJANG[i % 2], program: DM.PROG[(i >> 1) % 2], asal: 'Sekolah contoh ' + (i + 1), wali: 'Wali contoh', hp: '08135552' + (100 + i), quran: i > 5 ? bil(70, 95) : '', akademik: i > 5 ? bil(65, 92) : '', wawancara: i > 6 ? bil(75, 95) : '', tahap })));
    isi('agenda', [["Tasmi' akbar", 3, 3, 'Tahfidz', 'Masjid'], ['Rapat evaluasi bulanan', 5, 5, 'Rapat', 'Ruang guru'], ['Pembagian rapor', 8, 8, 'Akademik', 'Aula'], ['Libur semester', 9, 20, 'Libur', ''], ['Kerja bakti asrama', -4, -4, 'Asrama', 'Asrama']].map(([nama, a, z, jenis, tempat]) => ({ nama, mulai: g(a), akhir: g(z), jenis, tempat })));
    isi('proker', [['Wisuda tahfidz', 'Tahfidz', 1, 60, 25000000, 35], ['Perpustakaan digital', 'Kurikulum', 5, 90, 12000000, 15], ['Pembaruan kamar mandi', 'Sarpras', 8, -4, 18000000, 80]].map(([nama, bidang, p, d, anggaran, progres]) => ({ nama, bidang, pj: pg[p].id, akhir: g(d), anggaran, progres })));
    const al = isi('alumni', [['Fathimah Contoh', 2024, 'Kuliah'], ['Zainab Contoh', 2025, 'Mengajar'], ['Hindun Contoh', 2026, 'Belum terdata']].map(([nama, lulus, kegiatan]) => ({ nama, lulus, jenjang: 'SMA', hafalan: bil(10, 30), kegiatan })));
    isi('ijazah', [{ alumni: al[2].id, pustaka: 'Ya', lunas: 'Belum', status: 'Diproses' }]);
    isi('pengabdian', [{ alumni: al[1].id, lokasi: 'TPA binaan', peran: 'Pengajar tahsin', mulai: g(-100), status: 'Bertugas' }]);
    isi('amalan', ['Tahajud', 'Duha', 'Tilawah 1 juz', 'Zikir pagi', 'Zikir petang', 'Puasa sunah'].map(nama => ({ nama })));
    isi('mutabaah', [].concat(...Array.from({ length: 8 }, (_, n) => km.map(k => ({ tgl: g(-n - 1), kamar: k.id, isi: Object.fromEntries(sn.filter(s => s.kamar === k.id).map(s => [s.id, T.amalan.filter((a, i) => acak() < (i === 5 ? .25 : .55 + rajin[s.id] * .4)).map(a => a.id)])) })))));
    // Santri baru yang belum dibagi, untuk mencoba Bagi kelas dan Bagi halaqah
    T.kelas.push({ id: 'k-viib', nama: 'VII B Takhassus', program: 'Takhassus', jenjang: 'SMP', wali: pg[6].id });
    [...D1].reverse().slice(0, 14).forEach((n, i) => { let nm = n + ' Wardatul Jannah'; if (i % 2) nm = n + ' Nurul Izzah'; sn.push({ id: 'sb' + i, nama: nm, nis: String(261061 + i), program: i < 9 ? 'Takhassus' : 'Tahfizh', jenjang: 'SMP', kelas: '', halaqah: '', kamar: '', status: 'Aktif', lahir: '2014-0' + (1 + i % 9) + '-12', wali: 'Bapak Contoh', hp: '0813555' + (2000 + i), awal: bil(0, 60) }); });
    akademik(T, { bil, dari, acak, rajin, g, kini });
    return { tabel: T, catatan: [], dibuat: kini };
  };

  // Pembagian mengajar, jadwal, RPS, daftar hadir, dan nilai contoh
  const MATERI = {
    'Fiqih': ['Thaharah', 'Wudu dan tayamum', 'Mandi wajib', 'Syarat dan rukun salat', 'Salat berjamaah', 'Salat jamak dan qasar', 'Salat jenazah'], 'Aqidah Akhlak': ['Makna akidah', 'Iman kepada Allah', 'Asmaul husna', 'Iman kepada malaikat', 'Akhlak kepada orang tua', 'Adab menuntut ilmu', 'Adab bergaul'],
    'Bahasa Arab': ['Perkenalan', 'Lingkungan sekolah', 'Isim dan fi\'il', 'Mubtada dan khabar', 'Keluarga', 'Kegiatan harian', 'Angka dan waktu'], 'Bahasa Indonesia': ['Teks deskripsi', 'Teks prosedur', 'Teks laporan', 'Puisi', 'Surat resmi', 'Ringkasan buku', 'Teks berita'],
    'Matematika': ['Bilangan bulat', 'Pecahan', 'Himpunan', 'Bentuk aljabar', 'Persamaan linear', 'Perbandingan', 'Garis dan sudut'], 'IPA': ['Metode ilmiah', 'Besaran dan satuan', 'Zat dan perubahannya', 'Suhu dan kalor', 'Sel dan jaringan', 'Klasifikasi makhluk hidup', 'Ekosistem'], 'Bahasa Inggris': ['Greeting', 'Daily activity', 'Describing people', 'Asking direction', 'Recount text', 'Procedure text', 'Announcement']
  };
  function akademik(T, { bil, dari, acak, rajin, g, kini }) {
    const PEKAN = 16, JALAN = 6, periode = DM.periodeKini(), gr = T.pegawai.filter(p => p.jabatan === 'Guru'); let no = 0; const id = h => h + (++no).toString(36) + 'y';
    ['Ustadzah Rahimah, S.Pd.', 'Ustadzah Zulfa, S.Pd.', 'Ustadzah Ihsani, Lc.', 'Ustadzah Mardiyah, S.Si.'].forEach((nama, i) => { const p = { id: id('g'), nama, jabatan: 'Guru', program: '', hp: '081255502' + (10 + i), pendidikan: 'S1', hafalan: 5, masuk: '2024-07-10', status: 'Aktif' }; T.pegawai.push(p); gr.push(p); });
    const JP = { 'Fiqih': 2, 'Aqidah Akhlak': 2, 'Bahasa Arab': 3, 'Bahasa Indonesia': 3, 'Matematika': 4, 'IPA': 3, 'Bahasa Inggris': 2 }, bab = n => { const m = MATERI[n], o = []; for (let i = 0; i < PEKAN; i++) o.push(i === 7 ? 'Penilaian Tengah Semester' : i === PEKAN - 1 ? 'Penilaian Akhir Semester' : m[(i > 7 ? i - 1 : i) >> 1] + ((i > 7 ? i - 1 : i) % 2 ? ' (lanjutan)' : '')); return o; };
    T.atur_akademik = [{ id: 'umum', periode }]; T.ajar = []; T.pertemuan = []; T.nilai = [];
    T.kelas.forEach((k, ki) => T.mapel.forEach((m, mi) => T.ajar.push({ id: id('a'), kelas: k.id, mapel: m.id, guru: gr[mi % gr.length].id, jp: JP[m.nama], blok: 2, ruang: '', periode, jadwal: [], rencana: { link: '', materi: bab(m.nama).slice(0, (ki + mi) % 9 === 4 ? 5 : PEKAN) } })));
    // Jadwal contoh disusun dengan penyusun yang sama seperti tombol Jadwalkan otomatis
    const petaT = new Map(T.ajar.map(a => [a.id, a])); DM.pinjam(T, () => DM.susunJadwal(T.ajar, true, 250).baris.forEach(b => { petaT.get(b.id).jadwal = b.jadwal; }));
    const senin = DM.geser(kini, 1 - DM.hariKe(kini) - 7 * JALAN);
    for (const a of T.ajar) {
      const sn = T.santri.filter(s => s.kelas === a.kelas); if (!sn.length || a.rencana.materi.length < PEKAN) continue; const jam = [].concat(...a.jadwal.slice().sort((x, y) => x.h - y.h || x.p - y.p).map(e => Array(e.n).fill(e.h))); while (jam.length < a.jp) jam.push(1);
      for (let i = 0; i < JALAN; i++) { const hadir = { _tgl: jam.map(h => DM.geser(senin, 7 * i + h - 1)) }; sn.forEach(s => { let l = ''; hadir[s.id] = jam.map((h, j) => { if (!j || jam[j - 1] !== h) { const x = acak() * (.75 + rajin[s.id] * .3); l = x > .06 ? 'H' : dari(['S', 'I', 'A']); } return l; }).join(''); }); T.pertemuan.push({ id: id('p'), ajar: a.id, ke: i + 1, hadir, materi: a.rencana.materi[i], kegiatan: dari(['Penjelasan dan latihan soal', 'Diskusi kelompok', 'Praktik dan tanya jawab']), catatan: '', tautan: [] }); }
      const data = {}; sn.forEach(s => { const d = 68 + rajin[s.id] * 20, v = () => Math.min(100, Math.round(d + bil(-6, 9))), x = { k1: v(), k2: v(), k3_1: v(), k3_2: v(), k3_3: v(), k4: v(), k5: v() }; x.k3 = Math.round((x.k3_1 + x.k3_2 + x.k3_3) / 3 * 100) / 100; data[s.id] = x; }); T.nilai.push({ id: id('n'), ajar: a.id, data, terbit: no % 2 === 0 });
    }
    T.santri.forEach((s, i) => { if (s.kelas && i % 5) s.guruWali = gr[i % gr.length].id; });
    const A = (n, k = 0) => T.ajar.filter(a => a.mapel === T.mapel.find(m => m.nama === n).id)[k];
    T.tugas = [['Fiqih', 'Praktik tata cara wudu', 'Praktik', -3, 1], ['Matematika', 'Latihan pecahan', 'Tugas', -9, -5], ['IPA', 'Ulangan harian besaran', 'Ulangan Harian', 2, '']].map(([n, judul, jenis, a, z]) => ({ id: id('t'), ajar: A(n).id, guru: A(n).guru, judul, jenis, tgl: g(a), tenggat: z === '' ? '' : g(z), isi: '', tautan: '' }));
    T.dokumen = [{ id: id('d'), judul: 'Modul ajar Fiqih semester ini', jenis: 'Modul Ajar / RPP', ajar: A('Fiqih').id, guru: A('Fiqih').guru, tautan: 'https://drive.google.com/' }];
    T.soal = [['Matematika', 'Bilangan bulat', 'Hasil dari -12 + 7 × 2 adalah …', '2\n-10\n26\n-2', 'A'], ['Matematika', 'Pecahan', 'Pecahan yang senilai dengan 3/4 adalah …', '6/10\n9/12\n12/15\n15/18', 'B'], ['Fiqih', 'Thaharah', 'Air yang suci dan menyucikan disebut air …', 'Mutlak\nMusta‘mal\nMutanajis\nMusyammas', 'A'], ['Fiqih', 'Thaharah', 'Sebutkan rukun wudu secara berurutan.', '', '', 'Niat, membasuh wajah, membasuh tangan sampai siku, mengusap kepala, membasuh kaki sampai mata kaki, tertib.']].map(([n, b, tanya, opsi, kunci, bahas]) => ({ id: id('q'), mapel: A(n).mapel, guru: A(n).guru, tingkat: 'VII', bab: b, jenis: opsi ? 'Pilihan ganda' : 'Esai', tanya, opsi, kunci, bahas: bahas || '' }));
  }
})(window.DM);
