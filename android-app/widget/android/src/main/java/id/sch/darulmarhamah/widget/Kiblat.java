package id.sch.darulmarhamah.widget;

/** Hitungan arah kiblat dan arah hadap HP. Semua sudut dalam derajat dari utara sejati, searah jarum jam. */
final class Kiblat {
    private static final double LINTANG = Math.toRadians(21.422487), BUJUR = Math.toRadians(39.826206);
    /** Selisih terbesar yang masih disebut menghadap kiblat. */
    static final double TEPAT = 3;

    private Kiblat() {}

    /** Arah lingkaran besar (jarak terdekat) dari sebuah tempat ke Ka'bah. */
    static double arah(double lintang, double bujur) {
        double l = Math.toRadians(lintang), d = BUJUR - Math.toRadians(bujur);
        return bulatkan(Math.toDegrees(Math.atan2(Math.sin(d), Math.cos(l) * Math.tan(LINTANG) - Math.sin(l) * Math.cos(d))));
    }

    /**
     * Arah hadap sebagai vektor {timur, utara} dari matriks rotasi SensorManager. Sisi atas HP dan arah kamera belakang
     * dijumlahkan, sehingga hasilnya sama saat HP mendatar, miring, maupun tegak.
     */
    static double[] hadap(float[] r) {
        return new double[] {r[1] - r[2], r[4] - r[5]};
    }

    static double sudut(double timur, double utara) {
        return bulatkan(Math.toDegrees(Math.atan2(timur, utara)));
    }

    /** Berapa derajat harus berputar dari {@code dari} ke {@code ke}: positif = ke kanan, -180 sampai 180. */
    static double selisih(double dari, double ke) {
        double s = bulatkan(ke - dari);
        return s > 180 ? s - 360 : s;
    }

    /** Ke rentang 0 sampai 360. */
    static double bulatkan(double s) {
        double b = s % 360;
        return b < 0 ? b + 360 : b;
    }
}
