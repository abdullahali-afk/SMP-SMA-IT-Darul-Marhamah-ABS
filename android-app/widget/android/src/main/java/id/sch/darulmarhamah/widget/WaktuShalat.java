package id.sch.darulmarhamah.widget;

/**
 * Hitungan waktu shalat yang sama dengan salat.dewansyariah.com, termasuk pembulatannya (selalu ke menit berikutnya).
 * Dihitung di HP, jadi tidak butuh internet; sudut dan ihtiyatnya dari {@link Aturan}.
 */
final class WaktuShalat {
    static final int SUBUH = 0, DHUHA = 1, DZUHUR = 2, ASHAR = 3, MAGHRIB = 4, ISYA = 5;
    private static final double TERBIT = -0.833;

    private WaktuShalat() {}

    /** Enam waktu dalam menit sejak tengah malam waktu setempat. {@code hari} = jumlah hari sejak 1-1-1970. */
    static int[] hitung(long hari, Kota k, Aturan a) {
        return hitung(hari, k, a.sudutSubuh, a.sudutIsya, a.duhaSetelahTerbit, a.ihtiyat);
    }

    static int[] hitung(long hari, Kota k, double sudutSubuh, double sudutIsya, int duhaSetelahTerbit, int[] ihtiyat) {
        Matahari m = new Matahari(hari, k);
        double bayangan = 1 + Math.tan(Math.abs(m.lintang - m.deklinasi));
        int[] w = {
            bulat(m.siang - m.jarak(-sudutSubuh)),
            bulat(m.siang - m.jarak(TERBIT)) + duhaSetelahTerbit,
            bulat(m.siang),
            bulat(m.siang + m.jarak(Math.toDegrees(Math.atan(1 / bayangan)))),
            bulat(m.siang + m.jarak(TERBIT)),
            bulat(m.siang + m.jarak(-sudutIsya)),
        };
        for (int i = 0; i < 6; i++) w[i] += ihtiyat[i];
        return w;
    }

    /** Matahari terbit, yaitu akhir waktu Subuh (menit sejak tengah malam). */
    static int terbit(long hari, Kota k) {
        Matahari m = new Matahari(hari, k);
        return (int) Math.floor((m.siang - m.jarak(TERBIT)) * 60);
    }

    /** Dari jam desimal ke menit: dibulatkan ke detik terdekat, lalu ke atas ke menit berikutnya. */
    private static int bulat(double jam) {
        return (int) Math.ceil(Math.round(jam * 3600) / 60.0);
    }

    /** Kedudukan matahari pada satu tanggal (algoritma NOAA). Sudut dalam radian, waktu dalam jam setempat. */
    private static final class Matahari {
        final double lintang;
        final double deklinasi;
        final double siang;

        Matahari(long hari, Kota k) {
            double e = (hari + 2440588 - 2451545) / 36525.0;
            double m = Math.toRadians(357.52911 + e * (35999.05029 - 0.0001537 * e));
            double l = Math.toRadians(280.46646 + e * (36000.76983 + 0.0003032 * e));
            double c = Math.toRadians((1.914602 - e * (0.004817 + 0.000014 * e)) * Math.sin(m)
                + (0.019993 - 0.000101 * e) * Math.sin(2 * m) + 0.000289 * Math.sin(3 * m));
            double miring = Math.toRadians(23.4392911 - 0.0130042 * e - 16e-8 * e * e + 504e-9 * e * e * e);
            double y = Math.pow(Math.tan(miring / 2), 2);
            double x = 0.016708634 - e * (0.000042037 + 0.0000001267 * e);
            double perataWaktu = 4 * Math.toDegrees(y * Math.sin(2 * l) - 2 * x * Math.sin(m)
                + 4 * x * y * Math.sin(m) * Math.cos(2 * l) - 0.5 * y * y * Math.sin(4 * l)
                - 1.25 * x * x * Math.sin(2 * m));
            lintang = Math.toRadians(k.lintang);
            deklinasi = Math.asin(Math.sin(miring) * Math.sin(l + c));
            siang = 12 - k.bujur / 15 - perataWaktu / 60 + k.zona;
        }

        /** Selisih jam antara tengah hari dan saat matahari berada pada ketinggian tertentu (derajat). */
        double jarak(double tinggi) {
            return Math.toDegrees(Math.acos((Math.sin(Math.toRadians(tinggi)) - Math.sin(lintang) * Math.sin(deklinasi))
                / (Math.cos(lintang) * Math.cos(deklinasi)))) / 15;
        }
    }

    static String jam(int menit) {
        int m = Math.floorMod(menit, 1440);
        return (m / 60 < 10 ? "0" : "") + m / 60 + ":" + (m % 60 < 10 ? "0" : "") + m % 60;
    }
}
