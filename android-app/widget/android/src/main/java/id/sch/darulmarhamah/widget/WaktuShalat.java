package id.sch.darulmarhamah.widget;

/**
 * Hitungan waktu shalat dengan kriteria Kementerian Agama RI: Subuh 20°, Isya 18°, Ashar bayangan 1x,
 * ditambah ihtiyat 2 menit (untuk terbit dikurangi). Dihitung di HP, jadi tidak butuh internet.
 */
final class WaktuShalat {
    static final int SUBUH = 0, TERBIT = 1, DZUHUR = 2, ASHAR = 3, MAGHRIB = 4, ISYA = 5;
    static final String[] NAMA = {"Subuh", "Terbit", "Dzuhur", "Ashar", "Maghrib", "Isya"};
    private static final double IHTIYAT = 2;

    private WaktuShalat() {}

    /** Enam waktu dalam menit sejak tengah malam waktu setempat. {@code hari} = jumlah hari sejak 1-1-1970. */
    static int[] hitung(long hari, Kota k) {
        double siang = siang(hari, k);
        double terbit = sudut(hari, k, siang, -0.8333, true);
        double maghrib = sudut(hari, k, siang, -0.8333, false);
        return new int[] {
            bulat(sudut(hari, k, siang, -20, true) + IHTIYAT),
            bulat(terbit - IHTIYAT),
            bulat(siang + IHTIYAT),
            bulat(ashar(hari, k, siang) + IHTIYAT),
            bulat(maghrib + IHTIYAT),
            bulat(sudut(hari, k, siang, -18, false) + IHTIYAT),
        };
    }

    private static int bulat(double menit) {
        return (int) Math.round(menit);
    }

    private static double siang(long hari, Kota k) {
        double t = 720;
        for (int i = 0; i < 2; i++) t = 720 - 4 * (k.bujur - 15 * k.zona) - matahari(hari, t, k)[1];
        return t;
    }

    /** Saat matahari berada pada ketinggian tertentu, sebelum (pagi) atau sesudah tengah hari. */
    private static double sudut(long hari, Kota k, double siang, double tinggi, boolean pagi) {
        double t = siang;
        for (int i = 0; i < 3; i++) {
            double[] m = matahari(hari, t, k);
            double tengah = 720 - 4 * (k.bujur - 15 * k.zona) - m[1];
            double jarak = 4 * sudutJam(tinggi, m[0], k.lintang);
            t = pagi ? tengah - jarak : tengah + jarak;
        }
        return t;
    }

    private static double ashar(long hari, Kota k, double siang) {
        double deklinasi = matahari(hari, siang + 200, k)[0];
        double bayangan = 1 + Math.tan(Math.toRadians(Math.abs(k.lintang - deklinasi)));
        return sudut(hari, k, siang, Math.toDegrees(Math.atan(1 / bayangan)), false);
    }

    private static double sudutJam(double tinggi, double deklinasi, double lintang) {
        double l = Math.toRadians(lintang), d = Math.toRadians(deklinasi);
        double c = (Math.sin(Math.toRadians(tinggi)) - Math.sin(l) * Math.sin(d)) / (Math.cos(l) * Math.cos(d));
        return Math.toDegrees(Math.acos(Math.max(-1, Math.min(1, c))));
    }

    /** {deklinasi (derajat), perata waktu (menit)} pada menit ke-t waktu setempat. */
    private static double[] matahari(long hari, double menit, Kota k) {
        double d = hari - 10957.5 + (menit / 60 - k.zona) / 24; // hari sejak J2000 (1-1-2000 12.00 UTC)
        double g = Math.toRadians(357.529 + 0.98560028 * d);
        double q = 280.459 + 0.98564736 * d;
        double l = Math.toRadians(q + 1.915 * Math.sin(g) + 0.020 * Math.sin(2 * g));
        double e = Math.toRadians(23.439 - 0.00000036 * d);
        double ra = Math.toDegrees(Math.atan2(Math.cos(e) * Math.sin(l), Math.cos(l)));
        double selisih = (q - ra) % 360;
        if (selisih > 180) selisih -= 360;
        if (selisih < -180) selisih += 360;
        return new double[] {Math.toDegrees(Math.asin(Math.sin(e) * Math.sin(l))), 4 * selisih};
    }

    static String jam(int menit) {
        int m = Math.floorMod(menit, 1440);
        return (m / 60 < 10 ? "0" : "") + m / 60 + ":" + (m % 60 < 10 ? "0" : "") + m % 60;
    }
}
