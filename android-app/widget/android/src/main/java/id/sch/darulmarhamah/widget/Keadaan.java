package id.sch.darulmarhamah.widget;

/** Semua yang ditampilkan widget pada satu saat. Tidak memakai API layar, supaya mudah diuji. */
final class Keadaan {
    private static final long HARI_MS = 86400000L, MENIT_MS = 60000L;
    private static final String[] HARI = {"Ahad", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"};
    private static final String[] BULAN = {
        "Januari", "Februari", "Maret", "April", "Mei", "Juni",
        "Juli", "Agustus", "September", "Oktober", "November", "Desember",
    };

    /** Saat keadaan ini dihitung (epoch ms). */
    final long kini;
    final Kota kota;
    final Hijriah hijriah;
    final String masehi;
    /** Waktu yang ditampilkan di tiap kolom (menit). Sesudah Isya, kolom Subuh berisi Subuh besok. */
    final int[] waktu;
    /** Shalat yang waktunya sedang berjalan, atau -1 (antara terbit dan Dzuhur). */
    final int sekarang;
    final int berikut;
    /** Saat shalat berikutnya masuk (epoch ms). */
    final long target;
    /** Saat tampilan harus diperbarui lagi (epoch ms): waktu berikutnya atau pergantian hari. */
    final long pembaruan;
    final String pesan;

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
            long saat = awalHari + waktu[i] * MENIT_MS;
            if (saat <= kini) {
                kiniKolom = i == WaktuShalat.TERBIT ? -1 : i;
            } else {
                ganti = Math.min(ganti, saat);
                if (nextKolom < 0 && i != WaktuShalat.TERBIT) nextKolom = i;
            }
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

        hijriah = Hijriah.dari(hari + s.geserHari);
        masehi = masehi(hari);
        boolean lewatMaghrib = kini >= awalHari + waktu[WaktuShalat.MAGHRIB] * MENIT_MS;
        pesan = pesan(hari, s.geserHari, lewatMaghrib);
    }

    static int[] hitung(long hari, Setelan s) {
        int[] w = WaktuShalat.hitung(hari, s.kota);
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

    private static String pesan(long hari, int geser, boolean lewatMaghrib) {
        Hijriah kini = Hijriah.dari(hari + geser), besok = Hijriah.dari(hari + geser + 1);
        if (kini.bulan == Hijriah.SYAWAL && kini.tanggal == 1) return "Selamat Hari Raya Idulfitri";
        if (kini.bulan == Hijriah.ZULHIJAH && kini.tanggal == 10) return "Selamat Hari Raya Iduladha";
        if (!lewatMaghrib) {
            if (kini.bulan == Hijriah.RAMADAN) return "Ramadan hari ke-" + kini.tanggal + ", semangat berpuasa!";
            String puasa = puasaSunnah(kini, namaHari(hari));
            if (puasa != null) return "Hari ini puasa sunnah " + puasa;
            if (namaHari(hari) == 5) return "Jumat: perbanyak shalawat dan baca Al-Kahfi";
        }
        if (besok.bulan == Hijriah.RAMADAN) return "Besok insyaallah " + besok.tanggal + " Ramadan";
        String puasa = puasaSunnah(besok, namaHari(hari + 1));
        if (puasa != null) return "Besok puasa sunnah " + puasa;
        return "Semangat shalat di awal waktu!";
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
