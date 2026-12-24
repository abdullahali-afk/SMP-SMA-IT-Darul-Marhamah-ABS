package id.sch.darulmarhamah.widget;

/** Semua yang ditampilkan widget pada satu saat. Tidak memakai API layar, supaya mudah diuji. */
final class Keadaan {
    private static final long HARI_MS = 86400000L, MENIT_MS = 60000L;
    private static final String[] HARI = {"Ahad", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"};
    private static final String[] BULAN = {
        "Januari", "Februari", "Maret", "April", "Mei", "Juni",
        "Juli", "Agustus", "September", "Oktober", "November", "Desember",
    };

    /** Penggalan terjemahan Kemenag untuk shalat berikutnya, menurut urutan kolom. */
    private static final String[][] AYAT = {
        {"“Sungguh, salat Subuh itu disaksikan (oleh malaikat).”", "QS. Al-Isra: 78"},
        null, // Dhuha tidak dihitung mundur
        {"“Tegakkanlah salat untuk mengingat-Ku.”", "QS. Thaha: 14"},
        {"“Peliharalah semua salat (fardu) dan salat Wusta.”", "QS. Al-Baqarah: 238"},
        {"“Hanya dengan mengingat Allah hati akan selalu tenteram.”", "QS. Ar-Ra‘d: 28"},
        {"“Berdirilah karena Allah (dalam salat) dengan khusyuk.”", "QS. Al-Baqarah: 238"},
    };

    /** Saat keadaan ini dihitung (epoch ms). */
    final long kini;
    final Kota kota;
    final Hijriah hijriah;
    final String masehi;
    /** Waktu yang ditampilkan di tiap kolom (menit). Sesudah Isya, kolom Subuh berisi Subuh besok. */
    final int[] waktu;
    /** Shalat yang waktunya sedang berjalan, atau -1 (antara matahari terbit dan Dzuhur). */
    final int sekarang;
    final int berikut;
    /** Saat shalat berikutnya masuk (epoch ms). */
    final long target;
    /** Saat tampilan harus diperbarui lagi (epoch ms): waktu berikutnya atau pergantian hari. */
    final long pembaruan;
    final String pesan;
    /** Sumber ayat, atau kosong. */
    final String sumber;

    Keadaan(long kini, Setelan s) {
        this.kini = kini;
        kota = s.kota;
        long geserZona = kota.zona * 3600000L;
        long hari = Math.floorDiv(kini + geserZona, HARI_MS);
        long awalHari = hari * HARI_MS - geserZona;

        waktu = hitung(hari, s);
        int kiniKolom = WaktuShalat.ISYA, nextKolom = -1;
        long ganti = awalHari + HARI_MS;
        for (int i = 0; i < 6; i++) {
            if (i == WaktuShalat.DHUHA) continue;
            long saat = awalHari + waktu[i] * MENIT_MS;
            if (saat <= kini) {
                kiniKolom = i;
            } else {
                ganti = Math.min(ganti, saat);
                if (nextKolom < 0) nextKolom = i;
            }
        }
        if (kiniKolom == WaktuShalat.SUBUH) {
            long terbit = awalHari + WaktuShalat.terbit(hari, kota) * MENIT_MS;
            if (terbit <= kini) kiniKolom = -1;
            else ganti = Math.min(ganti, terbit);
        }
        long saatNext;
        if (nextKolom < 0) {
            nextKolom = WaktuShalat.SUBUH;
            waktu[nextKolom] = hitung(hari + 1, s)[nextKolom];
            saatNext = awalHari + HARI_MS + waktu[nextKolom] * MENIT_MS;
        } else {
            saatNext = awalHari + waktu[nextKolom] * MENIT_MS;
        }
        sekarang = kiniKolom;
        berikut = nextKolom;
        target = saatNext;
        pembaruan = ganti;

        hijriah = Hijriah.dari(hari + s.geserHari, s.aturan);
        masehi = masehi(hari);
        boolean lewatMaghrib = kini >= awalHari + waktu[WaktuShalat.MAGHRIB] * MENIT_MS;
        String[] p = pesan(hijriah, Hijriah.dari(hari + s.geserHari + 1, s.aturan), hari, lewatMaghrib);
        pesan = p[0];
        sumber = p[1];
    }

    static int[] hitung(long hari, Setelan s) {
        int[] w = WaktuShalat.hitung(hari, s.kota, s.aturan);
        for (int i = 0; i < 6; i++) w[i] += s.geserMenit[i];
        return w;
    }

    private static int namaHari(long hari) {
        return (int) Math.floorMod(hari + 4, 7L); // 1-1-1970 = Kamis
    }

    private static String masehi(long hari) {
        java.util.Calendar c = java.util.Calendar.getInstance(java.util.TimeZone.getTimeZone("UTC"));
        c.setTimeInMillis(hari * HARI_MS);
        return HARI[namaHari(hari)] + ", " + c.get(java.util.Calendar.DAY_OF_MONTH) + " "
            + BULAN[c.get(java.util.Calendar.MONTH)] + " " + c.get(java.util.Calendar.YEAR);
    }

    /**
     * Kalimat di bagian bawah widget dan sumbernya. Biasanya ayat tentang shalat; malam sebelum puasa sunnah
     * sampai Subuh berisi pengingat puasa, dan pada hari raya berisi ucapan selamat.
     */
    private String[] pesan(Hijriah kini, Hijriah besok, long hari, boolean lewatMaghrib) {
        if (kini.bulan == Hijriah.SYAWAL && kini.tanggal == 1) return new String[] {"Selamat Hari Raya Idulfitri", ""};
        if (kini.bulan == Hijriah.ZULHIJAH && kini.tanggal == 10) return new String[] {"Selamat Hari Raya Iduladha", ""};
        if (lewatMaghrib) {
            String puasa = puasaSunnah(besok, namaHari(hari + 1));
            if (puasa != null) return new String[] {"Besok puasa sunnah " + puasa, ""};
        } else if (berikut == WaktuShalat.SUBUH) {
            String puasa = puasaSunnah(kini, namaHari(hari));
            if (puasa != null) return new String[] {"Hari ini puasa sunnah " + puasa, ""};
        }
        return AYAT[berikut];
    }

    /** Nama puasa sunnah pada hari itu, atau null. Hari raya dan hari tasyrik tidak pernah disebut. */
    static String puasaSunnah(Hijriah h, int namaHari) {
        if (h.bulan == Hijriah.RAMADAN || (h.bulan == Hijriah.SYAWAL && h.tanggal == 1)) return null;
        if (h.bulan == Hijriah.ZULHIJAH && h.tanggal >= 10 && h.tanggal <= 13) return null;
        if (h.bulan == Hijriah.ZULHIJAH && h.tanggal == 9) return "Arafah";
        if (h.bulan == Hijriah.MUHARRAM && h.tanggal == 9) return "Tasu'a";
        if (h.bulan == Hijriah.MUHARRAM && h.tanggal == 10) return "Asyura";
        if (h.tanggal >= 13 && h.tanggal <= 15) return "Ayyamul Bidh";
        return namaHari == 1 ? "Senin" : namaHari == 4 ? "Kamis" : null;
    }
}
