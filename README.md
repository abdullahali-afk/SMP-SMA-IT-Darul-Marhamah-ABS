# Website SMP & SMA Islam Terpadu Darul Marhamah Al-Qur'an Boarding School

Alamat website: https://darulmarhamahabs.my.id/ (alamat lama https://abdullahali-afk.github.io/SMP-SMA-IT-Darul-Marhamah-ABS/ otomatis diarahkan ke domain ini)

Website ini gratis di GitHub Pages dan dibangun otomatis (Jekyll) setiap kali ada perubahan.

## Panel admin (tanpa coding)

Alamat panel: **https://darulmarhamahabs.my.id/admin/**

Panel memakai database Supabase (gratis). Setiap akun punya **peran** (Admin, Guru, Pegawai, atau peran buatan sendiri), dan setiap peran hanya bisa membuka bagian yang dicentang admin.

### Menyiapkan pertama kali (sekali saja)
1. Buka Supabase → project ini → **SQL Editor** → **New query**. Tempel seluruh isi file `supabase/setup.sql`, lalu klik **Run**.
2. **Authentication → Sign In / Providers → Email**: matikan **Confirm email**, lalu Save. (Email bawaan Supabase hanya terkirim ke anggota tim Supabase, jadi konfirmasi email untuk guru tidak akan sampai.)
3. **Authentication → URL Configuration**: isi **Site URL** dan **Redirect URLs** dengan alamat panel di atas.
4. Buka alamat panel, klik **Daftar**. **Akun pertama yang mendaftar otomatis menjadi Admin**, jadi segera daftar setelah langkah 1.

### Sehari-hari
- **Pengguna**: buat akun guru/pegawai langsung (nama, email, password awal, peran), setujui akun yang mendaftar sendiri, ganti password, nonaktifkan, atau hapus akun.
- **Peran & Hak Akses**: centang/hapus centang bagian yang boleh dikelola setiap peran (buka/tutup akses), tambah atau hapus peran.
- **Menu Website**: tambah, hapus, urutkan menu dan submenu.
- **Berita**, **Artikel**, **Beranda**, **Data Sekolah**, **PPDB**, **Guru & Staf**, **Struktur**, **Galeri**, **Video**, **Testimoni**, **Fasilitas**, **Program**, **Download**.
- **Pengaturan Akun**: ganti nama tampilan dan password sendiri.

Perubahan di panel disalin ke website oleh GitHub Actions (`.github/workflows/sinkron.yml` + `scripts/pantau.sh`). Workflow ini terus memantau database 24 jam dan menerbitkan perubahan ±2–3 menit setelah tombol Simpan diklik, tanpa perlu token apa pun (sejak 3 Des 2026; sebelumnya hanya 05.00–23.00 WITA, sehingga simpanan larut malam baru tampil 1–2 jam kemudian). Jadwal per jam hanya cadangan bila rantai pemantauan terputus. **Penerbitan otomatis** di bawah bersifat tambahan (opsional). Untuk menyalin segera secara manual: tab **Actions → Sinkron panel admin → Run workflow**.

### Penerbitan otomatis (sekali pasang)
1. Buat token GitHub: https://github.com/settings/personal-access-tokens/new
   - Token name: `Panel admin website`; Expiration: pilih yang paling lama.
   - Repository access: **Only select repositories** → `SMP-SMA-IT-Darul-Marhamah-ABS`.
   - Permissions → Repository permissions → **Actions: Read and write**.
   - Klik **Generate token**, lalu salin tokennya (diawali `github_pat_`).
2. Supabase → **SQL Editor → New query** → tempel seluruh isi `supabase/terbit-otomatis.sql` tanpa diubah → **Run** (jika muncul peringatan, klik **Run this query**).
3. **New query** lagi, ketik satu baris berikut dengan token Anda di antara tanda kutip, lalu **Run**:
   `select public.atur_token_terbit('github_pat_...');`
4. Jika token kedaluwarsa, buat token baru dan ulangi langkah 3 saja. Jangan kirim token ke siapa pun.

## Portal Guru (sejak 7 Des 2026)

Alamat: **https://darulmarhamahabs.my.id/guru/** · coba tanpa akun: **https://darulmarhamahabs.my.id/guru/?coba**

Aplikasi harian untuk guru mata pelajaran umum (tampilan meniru portal dosen: kartu sapaan, angka ringkas, Menu Cepat, menu samping). Guru masuk dengan akun yang sama dengan Panel Admin. Guru (bukan admin) yang masuk lewat `/aplikasi/` atau APK langsung dibawa ke Portal Guru.

**Menu**: Jadwal Mengajar · Daftar Hadir & Jurnal (per pertemuan, H/T/S/I/A, materi terisi otomatis dari rencana) · Rencana Pembelajaran (materi per pertemuan + tautan modul ajar) · Dokumen Elektronik (tautan Drive) · Input Nilai (komponen berbobot, total & huruf otomatis, Berita Acara, Terbitkan = kunci) · Tugas & Ujian · Bank Soal (PG/esai → naskah ujian siap cetak + kunci) · Kelas Ajar Saya · Kelas & Santri (unduh templat Excel lalu unggah .xlsx/.csv, atau tempel dari Excel; diisi admin/wali kelas) · Rekap Wali Kelas · Akun (nama, ganti password).

**Membagi tugas mengajar (admin)**: Panel Admin → **Pembagian Mengajar** (`#/mengajar`). (1) tambah kelas (bisa tempel banyak) dan pilih wali kelas, (2) pilih guru + mata pelajaran + centang kelas → Simpan pembagian, (3) atur jam mengajar tiap kelas lewat "Jadwal / Ubah". Hasilnya langsung muncul di Portal Guru guru tersebut. Tabel "Beban mengajar" menampilkan jumlah kelas & jam per pekan setiap guru.

**Akun guru banyak sekaligus**: Panel Admin → **Pengguna** → "Buat banyak akun guru sekaligus". Tempel dari Excel (Nama; Email; Password opsional, password kosong dibuat otomatis), pilih peran Guru → Buat semua akun → **Salin daftar akun & password** untuk dibagikan. Bila Supabase membatasi pendaftaran beruntun, proses berhenti dan baris yang belum berhasil bisa diulang 5–10 menit kemudian.

**Pasang sekali**: Supabase → SQL Editor → jalankan `supabase/aplikasi-guru.sql` (sudah termasuk di `setup.sql`). File ini membuat tabel `ag_*`, memberi peran **Guru** akses `aplikasi_guru`, dan mengatur keamanan (guru hanya bisa mengubah datanya sendiri; kelas & santri dipakai bersama). Peran lain dibuka di Panel Admin → **Peran & Hak Akses** → kolom **Portal Guru**.

**Batas akses akun guru (sejak 7 Des 2026)**: peran **Guru** hanya punya akses Portal Guru. Akun guru yang membuka Panel Admin langsung dialihkan ke `/guru/`, dan menu "Panel Admin Website" tidak tampil baginya. Di database (RLS): kelas hanya bisa ditambah/diubah admin; daftar santri hanya oleh admin atau wali kelasnya; data mengajar hanya oleh pemiliknya. Untuk instalasi yang sudah berjalan, jalankan sekali `supabase/guru-hanya-portal.sql` (aman diulang). Bila suatu saat guru perlu menulis Berita, centang aksesnya di Peran & Hak Akses (guru itu lalu bisa membuka Panel Admin untuk bagian tersebut).

**Lancar walau sinyal lemah**: setiap isian langsung tersimpan di perangkat (localStorage), lalu dikirim ke Supabase otomatis saat online (status di kanan atas: Tersimpan / n menunggu / Offline). Tampilan portal disimpan oleh `sw.js`, jadi tetap terbuka tanpa internet. Sebelum SQL dijalankan, data tetap tersimpan di perangkat dan terkirim setelah tabel dibuat.

**Catatan**: tahun ajaran & semester dipilih dari tombol hijau di kanan atas; "Salin ke semester ini" di Kelas Ajar Saya menyalin kelas ajar semester sebelumnya. Huruf nilai: A ≥ 90, B ≥ 80, C ≥ 70, D ≥ 60, E < 60 (di `guru/app.js`, fungsi `huruf`).

### Bidang Kurikulum & jadwal otomatis (sejak 8 Des 2026)
Jalankan sekali `supabase/kurikulum.sql` di Supabase → SQL Editor (setelah `aplikasi-guru.sql`; aman diulang).

- **Akun kurikulum per program**: di Panel Admin → Pengguna, beri peran **Bidang Kurikulum** dan pilih kolom Program (Program Tahfizh / Program Takhassus). Akun itu hanya mengatur kelas, pembagian, jadwal, dan bobot nilai program tersebut. "Semua program" = keduanya.
- **Kurikulum & Jadwal** (`#/mengajar`): Pembagian Mengajar (pilih nama guru, mapel, JP/pekan, kelas → langsung terjadwal otomatis), Jadwal (lengkapi/susun ulang otomatis, atur manual dengan klik sel, kunci 🔒, per kelas/per guru/jadwal induk, cetak), Kelas & Wali, Jam Pelajaran, Guru & Akun (akun guru program + hari mengajar), Bobot Nilai per mapel.
- **Tidak ada bentrok**: database menolak jadwal yang membuat guru atau kelas terpakai dua kali pada jam yang sama (juga lintas program). Penyusun otomatis ada di `admin/penjadwal.js`.
- **RPS dulu**: guru tidak bisa mengisi daftar hadir sebelum materi semua pertemuan di RPS terisi (dijaga aplikasi dan database).
- Guru hanya bisa mengubah RPS di kelas ajarnya; jadwal, target pertemuan, KKM, dan bobot nilai dikunci untuk Bidang Kurikulum.
- **Daftar santri**: Kurikulum & Jadwal → Kelas & Wali → **Unduh templat santri semua kelas** (Excel, kolom Kelas berpilihan) → isi → **Unggah daftar santri**. Ringkasan per kelas tampil sebelum disimpan; nama yang sudah ada tidak digandakan, kelas yang tidak dikenal dilewati. Per kelas: tombol **👥 santri** (unduh templat, unggah .xlsx/.csv, atau tempel). Pembaca/penulis Excel ada di `assets/lembar.js` (tanpa pustaka luar; file .xls lama perlu disimpan ulang sebagai .xlsx).
- **Akun guru oleh Bidang Kurikulum** (jalankan sekali `supabase/kurikulum-akun.sql`): Kurikulum & Jadwal → **Guru & Akun** → buat banyak akun guru (templat/unggah Excel atau tempel). Akun selalu berperan Guru (hanya Portal Guru) dan tercatat di program pembuatnya. Bidang Kurikulum hanya bisa mengganti password dan mengaktifkan/menonaktifkan akun guru programnya; tidak bisa membuat admin, mengubah peran, atau menyentuh akun program lain (dijaga fungsi database `ag_kurikulum_*`).
- **Kosongkan data program**: tab Pembagian → bagian bawah **⚠️ Kosongkan data [program]**: (1) kosongkan jadwal (pembagian tetap), (2) hapus semua pembagian mengajar periode itu, (3) hapus permanen akun guru yang tercatat di program itu (`ag_kurikulum_hapus_akun`; guru yang masih mengajar di program lain dilewati). Tiap tombol minta mengetik nama program. Butuh versi terbaru `supabase/kurikulum-akun.sql` (jalankan ulang).
- **Hanya akun Guru yang dihitung guru**: daftar guru (hari mengajar, pilihan guru di pembagian, wali kelas, jadwal) hanya berisi akun berperan **Guru**. Admin dan Bidang Kurikulum tidak termasuk (fungsi `ag_daftar_guru` di `supabase/kurikulum-akun.sql`; jalankan ulang file itu). Pembagian yang terlanjur dipegang akun bukan guru ditandai ⚠ di tab Pembagian; klik Ubah lalu pilih guru pengganti.
- **Pembagian dari Excel**: tab Pembagian → **Unduh templat pembagian** (Nama Guru, Mata Pelajaran, Kelas, JP per Pekan, Maks JP Berurutan, Target; daftar pilihan guru/kelas/mapel di lembar "Daftar") → isi → **Unggah pembagian**. Satu baris boleh beberapa kelas ("VII A, VII B" atau "Semua"). Pratinjau menandai baris baru, yang sudah ada/dipegang guru lain (dilewati), dan yang bermasalah (guru belum punya akun, kelas tidak dikenal, JP bukan angka); setelah disimpan jadwal langsung disusun otomatis. Akun guru juga bisa dibuat dari Excel: Pengguna → **Unduh templat akun guru** → isi Nama Lengkap & Email → **Unggah file** → Buat semua akun → **Unduh daftar akun (Excel)**.

## Struktur file
| File / folder | Isi |
|---|---|
| `guru/` | Portal Guru (`app.js`, `guru.css`, `manifest.webmanifest`); tabel di `supabase/aplikasi-guru.sql` |
| `admin/` | Panel admin (`konfigurasi.json` berisi Project URL & publishable key Supabase) |
| `supabase/setup.sql` | Tabel, peran, hak akses, dan isi awal database (gabungan `skema.sql`, isi awal, `ppdb-online.sql`, `tim-media.sql`, `artikel.sql`) |
| `scripts/sinkron.mjs` | Menyalin isi database ke `_data/`, `_posts/`, dan `_artikel/` |
| `_data/*.json` / `*.yml` | Isi halaman (dibuat otomatis dari panel, jangan diubah manual) |
| `_posts/` | Berita (dibuat otomatis dari panel) |
| `_artikel/` | Artikel (dibuat otomatis dari panel; halaman daftar `artikel.html`, tampilan `_layouts/artikel.html`) |
| `_layouts/`, `_includes/`, `*.html`, `assets/style.css` | Tampilan |

### Pendaftaran PPDB di web lain (sejak 5 Des 2026)
- Panel Admin → **Info PPDB** → **Alamat pendaftaran di web lain**. Untuk TA 2027/2028 diisi `https://ppdb.darulmarhamah-makassar.sch.id/` (pendaftaran sebagian besar sudah berjalan di sana; nilai awal juga ada di `scripts/bawaan.json`).
- Bila diisi, semua tombol Daftar/Login PPDB (kepala website, menu Info PPDB → Daftar Sekarang, beranda, halaman PPDB beserta langkah-langkahnya, halaman program, samping berita/artikel) membuka alamat itu (`_includes/ppdb-tujuan.html`). Halaman `/pendaftaran/` menampilkan pemberitahuan + tombol ke web tersebut, tetapi login PPDB Online di website ini tetap bisa dipakai bagi yang sudah terlanjur membuat akun.
- Kosongkan isian itu lalu Simpan untuk kembali memakai PPDB Online di website ini.

### Logo & nama di kiri atas (sejak 5 Des 2026)
- Panel Admin → **Logo & Nama Sekolah** (kunci `identitas`, `_data/identitas.json`; hanya admin, bisa dibuka untuk peran lain di **Peran & Hak Akses**).
- **Gambar kiri atas**: satu file berisi logo + nama. Jika diisi, gambar ini menggantikan logo + tulisan. Saat diunggah, pinggiran kosong (putih/transparan) dipotong otomatis dan PNG transparan tetap transparan. Gambar awal: `assets/header-darul-marhamah.png`.
- **Logo**, **Nama sekolah**, **Keterangan**: dipakai bila gambar kiri atas dikosongkan; logo juga tampil di bagian bawah website.
- Sebelum bagian ini disimpan dari panel, isinya diambil dari `_data/identitas.json` di repo. Setelah disimpan, file itu ditimpa dari database.

### Artikel (sejak 4 Des 2026)
- Aktifkan sekali: jalankan `supabase/artikel.sql` di Supabase → SQL Editor (sudah termasuk di `setup.sql`). File ini membuat tabel `artikel`, memberi akses **Artikel** ke semua peran yang sudah boleh menulis Berita (Guru, Pegawai, Tim Media), dan menyisipkan menu **Artikel** tepat setelah **Berita**. Aman dijalankan ulang.
- Menulis: Panel Admin → **Artikel** → **+ Tulis artikel baru**. Isinya judul, tanggal, kategori, nama penulis, foto utama, ringkasan, dan isi. Tombol **📷 Foto** di editor menyisipkan foto di dalam tulisan (disimpan di folder `artikel/` pada Storage). Hilangkan centang **Terbitkan** untuk menyimpan sebagai draf.
- Jumlah dibaca & dibagikan (sejak 4 Des 2026): jalankan sekali `supabase/statistik.sql` (setelah `artikel.sql`; sudah termasuk di `setup.sql`). Angka 👁 dibaca dan ↗ dibagikan tampil di bawah setiap artikel dan berita (`_includes/bagikan.html`, `assets/script.js`) dan di daftar Panel Admin → Artikel/Berita. Angka diambil langsung dari tabel `statistik_tulisan` (tanpa menunggu website diperbarui) dan ditambah lewat fungsi `catat_tulisan()` yang hanya menerima tulisan yang terbit. Satu perangkat dihitung sekali sehari sebagai pembaca; tombol WhatsApp, Facebook, Salin link, dan Lainnya menambah angka dibagikan (paling sering sekali per 30 detik per perangkat). Tidak ada data pribadi yang disimpan.
- Website: daftar di `/artikel.html`, tiap artikel di `/artikel/<slug>.html`. Alamat tidak berubah walau judul diedit. Artikel juga muncul di pencarian. Bila ringkasan kosong, ringkasan dibuat otomatis dari awal isi.

## Domain sendiri: darulmarhamahabs.my.id
Domain dibeli di Rumahweb (2026-12-03); website tetap di GitHub Pages.
1. DNS di Rumahweb (Member Area → Domain → DNS Management):
   - 4 record `A` untuk `@` → `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153`
   - `CNAME` `www` → `abdullahali-afk.github.io`
2. File `CNAME` di repo berisi `darulmarhamahabs.my.id` (memasang custom domain GitHub Pages). Setelah sertifikat terbit, centang **Enforce HTTPS** di GitHub → Settings → Pages.
3. `_config.yml`: `url: "https://darulmarhamahabs.my.id"`, `baseurl: ""`. Semua tautan memakai `relative_url`, jadi tidak ada alamat lain yang perlu diubah.
4. Supabase → Authentication → URL Configuration: **Site URL** `https://darulmarhamahabs.my.id`, dan **Redirect URLs** tambahkan `https://darulmarhamahabs.my.id/**` (alamat lama boleh tetap ada).
5. Aplikasi Android (`android-app/capacitor.config.json`) membuka `https://darulmarhamahabs.my.id/aplikasi/`. APK lama membuka alamat lama yang dialihkan ke domain ini, sehingga bisa terbuka di browser; pasang APK terbaru.
6. Sesi login tersimpan per alamat, jadi setelah pindah domain semua pengguna perlu masuk sekali lagi.

### Widget waktu shalat (aplikasi Android)
Kode widget ada di `android-app/widget/` (modul Android asli, ikut terpasang saat `npx cap add android`). Dua widget: **Waktu Shalat** (lebar) dan **Shalat Berikutnya** (kecil). Tetap jalan tanpa internet; pilihan pengguna hanya tersimpan di HP-nya.

- Jadwal dan tanggal Hijriah sama dengan https://salat.dewansyariah.com (Dewan Syariah Wahdah Islamiyah). Rumusnya disalin ke `WaktuShalat.java` dan `Hijriah.java`, titik acuan kota di `Kota.java`.
- Sudut, ihtiyat, dan awal bulan menurut SK dibaca sekali sehari dari blok `const CFG={...};` di halaman situs itu (`PembaruJadwal.java`, `Aturan.java`). Tanpa internet, atau bila bloknya tidak dikenali lagi, aturan terakhir tetap dipakai. Perubahan rumus atau titik kota di situs perlu APK baru.
- `src/test/resources/dewan-syariah.txt` berisi hasil kode asli situs sebagai pembanding.
- Nama shalat berhuruf Arab (`ws_kaligrafi_*.xml`) digambar dari huruf Amiri Bold (lisensi SIL OFL). Penggalan ayat memakai terjemahan Kemenag; daftarnya di `Keadaan.java`.
- HP berbahasa Arab mendapat widget berbahasa Arab dari kanan ke kiri, bahasa lain mendapat bahasa Indonesia (`Bahasa.java`). Lambang satu warna `ws_logo.png` disederhanakan dari logo sekolah.
- Ikon pengatur di widget membuka tombol + dan − untuk tanggal Hijriah (hari) dan tiap waktu (menit).
- Widget adalah bagian dari APK, jadi perubahannya baru sampai ke pengguna setelah APK baru dipasang.
- Izin `USE_EXACT_ALARM` dipakai agar widget berganti tepat waktu. Bila aplikasi kelak masuk Play Store, izin ini perlu ditinjau lagi.
- Uji: `./gradlew :darul-marhamah-widget:testReleaseUnitTest` di `android-app/android` (`GAMBAR_WIDGET=/folder` menyimpan gambar widget).

### Pembaruan dari dalam aplikasi
Setiap aplikasi dibuka, versi terpasang dibandingkan dengan `versi.json` pada rilis terbaru. Bila ada yang lebih baru, muncul tawaran **Perbarui sekarang** yang mengunduh dan memasang APK tanpa keluar dari aplikasi. Kode: `android-app/widget/android/src/main/java/id/sch/darulmarhamah/pembaruan/`. Tombol **Periksa pembaruan** dan nomor versi ada di Portal Guru (Akun) dan menu Panel Admin (`assets/versi-aplikasi.js`), hanya di aplikasi Android versi 1.0.18 ke atas.

- Kalimat "yang baru" di tawaran itu diambil dari `android-app/catatan-rilis.txt`. Ubah isinya setiap ada APK baru.
- Pertama kali, Android meminta pengguna mengaktifkan "Izinkan dari sumber ini".
- Perubahan website langsung terlihat di aplikasi dan tidak butuh pembaruan APK.

APK hanya diterbitkan di Releases bila kunci tanda tangan tetap sudah disimpan di **Settings → Secrets and variables → Actions** sebagai `ANDROID_KEYSTORE_BASE64` dan `ANDROID_KEYSTORE_PASSWORD`. Tanpa kunci tetap, APK baru tidak bisa menimpa yang lama.

### Peta lokasi sekolah (Google Maps)
Panel Admin → **Data Sekolah & Kontak** → isian **Lokasi Google Maps** di bagian Data SMA dan Data SMP. Buka Google Maps, cari sekolahnya, klik **Bagikan → Salin link**, lalu tempel. Boleh juga kode **Sematkan peta**, koordinat (`-5.13, 119.49`), atau alamat. Link pendek `maps.app.goo.gl` dibuka otomatis saat penerbitan (`admin/peta.js` + `scripts/sinkron.mjs`). Jika dikosongkan, peta memakai alamat sekolah.

### Video testimoni
Panel Admin → **Testimoni** → buka satu testimoni → isian **Link video testimoni**. Tempel link YouTube (termasuk Shorts), Google Drive (dibagikan "Siapa saja yang memiliki link"), Instagram, TikTok, atau Facebook. Video YouTube diputar langsung di kartu testimoni saat diklik; platform lain memakai pemutar bawaannya. Parser: `admin/video.js` (dipakai juga oleh `scripts/sinkron.mjs`, yang membuka link pendek vt.tiktok.com / fb.watch).

### Isian baru pada bagian yang sudah ada
Jika sebuah isian ditambahkan ke `admin/skema.js` untuk bagian yang sudah tersimpan di database, isi awalnya ditaruh di `scripts/bawaan.json` (per kunci bagian). Sinkron memakai nilai itu selama isian tersebut belum pernah disimpan dari panel, dan panel menampilkannya sebagai isian awal. Contoh: `ppdb.langkah` (Alur pendaftaran 01–10).

### PPDB Online (akun & dashboard calon santri)
- Halaman calon santri: `/pendaftaran/` (`pendaftaran/index.html`, `assets/ppdb-online.js`, `assets/ppdb-online.css`). Calon santri membuat akun, lalu mengikuti 10 langkah: bayar registrasi (unggah bukti), pilih sekolah, biodata, wawancara, join grup WA, tes tahap awal, tes tahap akhir (unggah surat kesehatan), pengumuman kelulusan.
- Panitia: Panel Admin → **Pendaftar PPDB** (melihat berkas, biodata, wawancara, mengubah status, unduh CSV, link grup WA). Hak akses "Pendaftar PPDB" dibuka admin di **Peran & Hak Akses**.
- Pengaturan teks (biaya registrasi, info tes, pesan lulus, pertanyaan wawancara): Panel Admin → **Info PPDB** → bagian *PPDB Online*. Formulir biodata: `admin/ppdb-formulir.js`.
- Nilai tes: Panel Admin → Pendaftar PPDB → buka pendaftar → **Nilai tes** (Sholat, Tajwid + catatan, Pencapaian Hafalan, Tahfizh, Akademik). Tab **Rekap nilai & kelulusan**: atur komponen nilai (tambah/hapus/urutkan, bobot) dan batas lulus, urutkan tabel, unduh CSV, cetak, ubah kelulusan langsung di tabel, atau luluskan sekaligus yang mencapai batas. Nilai disimpan di tabel `pendaftar_nilai` dan hanya terlihat panitia dan penguji.
- Surah hafalan yang diujikan: Rekap nilai & kelulusan → **Pengaturan nilai** → komponen "Pencapaian Hafalan" → isian **Surah / ayat yang diujikan** dan **Nilai / jumlah maksimal**. Isian **Berlaku untuk jenjang** (Semua jenjang / SMP / SMA) dipakai jika materi tes SMP dan SMA berbeda.
- Berkas syarat lulus Tes Tahap Akhir (langkah 09): Pendaftar PPDB → tab **Berkas & tagihan** → **Pengaturan berkas syarat lulus**: tambah/hapus/urutkan berkas, unggah file format (Word/PDF) yang bisa diunduh calon santri, tandai wajib/tidak wajib. Bawaan: Surat Hasil Pemeriksaan Kesehatan, Bukti Bayar Administrasi (jenis Pembayaran, isi total biaya SMP/SMA), Surat Pernyataan Menaati Peraturan Pondok. Panitia memeriksa di halaman pendaftar (panel "09 · Berkas syarat lulus"): Terima, Tolak dengan alasan, atau untuk Pembayaran "Terima & catat pembayaran" (total + nominal dibayar). Jika belum lunas, sisanya tercatat di tabel `tagihan` (riwayat di `pembayaran`), siap dipakai modul keuangan nanti. Tab Berkas & tagihan juga menampilkan rekap per santri dan unduhan CSV tagihan. Data: `ppdb_syarat`, `pendaftar_berkas`, `tagihan`, `pembayaran`, fungsi `terima_pembayaran_ppdb()`.
- Penguji (guru yang mengisi nilai tes): Panel Admin → **Pengguna** → ubah peran akunnya menjadi **Penguji SPMB** (dibuat oleh `ppdb-online.sql`), atau centang **Input Nilai SPMB** untuk peran mana pun di **Peran & Hak Akses**. Penguji membuka menu **Input Nilai SPMB** (`#/nilai-tes`), hanya melihat nomor, nama, dan pilihan sekolah peserta (fungsi database `peserta_tes()`), dan bisa mengisi/mengubah nilai, tetapi tidak bisa melihat biodata/berkas, mengubah pengaturan nilai, menghapus nilai, atau mengubah kelulusan.
- Data per program: halaman Pendaftar PPDB (Daftar pendaftar, Rekap nilai, Berkas & tagihan) dan Input Nilai SPMB punya tombol **Program Takhassus / Program Tahfizh / Belum memilih program / Semua program**. SMP dan SMA dalam satu program digabung; pakai saringan jenjang untuk memisahkannya. Pilihan terakhir diingat di browser, dan nama file CSV diberi akhiran program (`-takhassus` / `-tahfizh`). Calon santri sekarang memilih program dulu, baru jenjang.
- Ketua Panitia PPDB per program: Panel Admin → **Pengguna** → peran **Ketua Panitia PPDB** (dibuat oleh `ppdb-online.sql`, akses Pendaftar PPDB + Input Nilai SPMB) lalu kolom **Program PPDB** = Program Tahfizh atau Program Takhassus. Akun itu (juga Penguji SPMB yang diberi program) hanya melihat dan mengubah pendaftar program tersebut serta pendaftar yang belum memilih program (agar bukti bayar registrasi tetap bisa dicek), dibatasi di database (`profil.program_ppdb`, fungsi `program_saya()`, `panitia_untuk()`). Pengaturan bersama (komponen nilai, batas lulus, berkas syarat lulus) hanya bisa diubah admin atau panitia "Semua program". Admin selalu melihat semua program.
- Grup WhatsApp Santri Baru: Pendaftar PPDB → **Link grup WhatsApp Santri Baru** (bisa per program dan per jenjang). Begitu calon santri dinyatakan lulus Tes Tahap Akhir (atau LULUS, bukan cadangan), tombol gabung grup otomatis muncul di bagian atas dashboard-nya; sebelum itu link tidak terlihat (fungsi database `grup_santri_baru()`, tabel `ppdb_grup_lulus`). Saat tombol ditekan, kolom `pendaftar.gabung_santri_baru` tercatat. Panitia bisa menyaring "Lulus tahap akhir, belum buka grup Santri Baru" dan, di halaman pendaftar, mengirim link lewat WhatsApp panitia. WhatsApp tidak mengizinkan website memasukkan nomor ke grup secara otomatis, jadi calon santri tetap menekan link undangan sendiri.
- Pemasangan database (sekali, aman diulang): jalankan `supabase/ppdb-online.sql` di Supabase → SQL Editor. File ini juga menambahkan tautan Program Tahfizh & Program Takhassus ke submenu "Sekolah". Di Supabase → Authentication → Sign In / Providers: pastikan **Allow new users to sign up** aktif, dan matikan **Confirm email** kecuali sudah memasang SMTP sendiri (email bawaan Supabase hanya terkirim ke anggota tim).

### Bagan struktur organisasi
- Halaman `struktur.html` menampilkan bagan: Yayasan → Direktur → Wakil Direktur → dua cabang (bagan SMP dan bagan SMA), masing-masing Kepala Sekolah → Wakil Kepala Sekolah → Pembantu Kepala Sekolah. Kotak Direktur dan Wakil Direktur selalu tampil (bertanda "Nama menyusul" bila belum diisi); kotak lain yang belum ada orangnya tidak ditampilkan.
- Isi dari Panel Admin → **Struktur Organisasi**: setiap orang punya Jabatan, **Posisi di bagan**, **Bagan jenjang** (SMP / SMA / SMP & SMA), Nama, dan Foto. Jika Posisi atau Jenjang dikosongkan, ditentukan dari jabatan (mis. "Wakil Kepala SMA Bidang Umum" → Wakil Kepala Sekolah, bagan SMA). Logika: `_includes/posisi-bagan.html`, kartu: `_includes/kartu-bagan.html`.

### Program Tahfizh & Program Takhassus
- Halaman: `program-tahfizh.html` dan `program-takhassus.html` (isi dari `_includes/halaman-program.html`). Data program & lokasi kampus: Panel Admin → **Program & Kampus** (nama, jenjang, kampus, alamat, Google Maps, foto sampul, visi, misi).
- Program unggulan, rincian pembelajaran, fasilitas, ekstrakurikuler, foto galeri, dan video punya isian **Program** (Kedua program / Program Tahfizh / Program Takhassus). Kosong = tampil di kedua halaman program. Halaman Program & Sekolah dan Galeri punya tombol saring per program (`?p=tahfizh`).
- Di panel admin, setiap daftar yang punya isian Program (fasilitas, ekstrakurikuler, unggulan, kurikulum, galeri, video) punya tombol **Program Takhassus / Program Tahfizh / Kedua program / Semua**. Tiap program diisi dengan itemnya sendiri: pilih tombol program, lalu **+ Tambah item** (program otomatis terisi). Tombol **Salin daftar dari program lain (tanpa foto)** menyalin nama & ikon agar tinggal mengunggah foto program itu. Item "Kedua program" (tampil di kedua halaman program) bisa dipecah dengan **Pisahkan per program** agar tiap program punya item dan foto sendiri. Jangan mengubah isian Program pada item yang sudah ada jika maksudnya menambah item untuk program lain, karena item itu akan pindah program.
- Testimoni juga punya isian **Program**. Testimoni Program Tahfizh/Takhassus tampil di halaman program itu (bagian "Kata Mereka tentang ..."), dan halaman Testimoni punya tombol saring per program. Testimoni tidak disalin atau dipisah antarprogram (satu testimoni = satu orang): cukup buka testimoninya lalu ubah isian Program (opsi skema `"salin": false`).
- Akun Tim Media: jalankan sekali `supabase/tim-media.sql` di Supabase → SQL Editor (setelah `ppdb-online.sql`; sudah termasuk di `setup.sql`). File ini membuat peran **Tim Media** yang bisa mengedit Berita, Beranda, Program & Kampus, Program Unggulan, Fasilitas & Ekstrakurikuler, Galeri, Video, Testimoni, Guru & Staf, Struktur, dan Download, serta mengunggah foto/video/file, tetapi tidak punya akses data PPDB (Pendaftar PPDB, Input Nilai SPMB), pengaturan Info PPDB, Data Sekolah & Kontak, Menu, dan Pengguna. Hak aksesnya bisa diubah di **Peran & Hak Akses**. Buat akunnya di **Pengguna** dengan peran Tim Media dan kolom **Program** = Program Takhassus atau Program Tahfizh. Akun berprogram hanya bisa mengubah, menambah, dan menghapus item programnya sendiri. Item program lain disembunyikan, dan item "Kedua program" (termasuk item tanpa isian Program) hanya bisa dilihat, karena tampil di kedua program; database menolak perubahan pada item tersebut (trigger `jaga_konten_program`, fungsi `item_terjaga()`; untuk Program & Kampus dicocokkan lewat nama program). Berita, Beranda, Guru & Staf, dan Struktur tidak punya isian program, jadi tetap dikelola bersama. Hanya admin yang bisa menghapus file yang sudah diunggah.
- Isian foto/file di panel: kotak alamat di bawah tombol **Unggah foto** hanya terisi otomatis setelah unggah, agar tidak tertimpa ketikan (sebelumnya keterangan yang diketik di kotak itu menghapus foto yang sudah diunggah). Link foto dari tempat lain ditempel lewat tombol **Tempel link** dan harus berupa alamat `https://…`. Isian **Ikon** dibatasi 8 karakter (satu emoji). Fasilitas dan ekstrakurikuler punya isian **Keterangan** yang tampil di bawah nama. Di website, isian foto yang bukan alamat foto dan ikon yang panjang diabaikan (`_includes/media.html`), sehingga tidak tampil sebagai gambar rusak. Tombol tambah menyebut jenis itemnya (mis. "+ Tambah fasilitas Program Tahfizh") agar tidak tertukar dengan daftar lain di halaman yang sama (opsi skema `"item"`).
- Nilai awal lokasi kampus ada di `scripts/bawaan.json` (kunci `@daftar`: isian baru di dalam item daftar, dicocokkan lewat nama program).
