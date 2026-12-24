package id.sch.darulmarhamah.widget;

/** Kota yang bisa dipilih di pengaturan widget. Yang pertama (Makassar, lokasi sekolah) adalah bawaan. */
final class Kota {
    static final Kota[] DAFTAR = {
        new Kota("Makassar", -5.1333, 119.4167, 8),
        new Kota("Ambon", -3.6954, 128.1814, 9),
        new Kota("Balikpapan", -1.2654, 116.8312, 8),
        new Kota("Bandung", -6.9175, 107.6191, 7),
        new Kota("Baubau", -5.4667, 122.6000, 8),
        new Kota("Bone (Watampone)", -4.5386, 120.3279, 8),
        new Kota("Bulukumba", -5.5548, 120.1953, 8),
        new Kota("Denpasar", -8.6705, 115.2126, 8),
        new Kota("Gorontalo", 0.5435, 123.0568, 8),
        new Kota("Jakarta", -6.2088, 106.8456, 7),
        new Kota("Jayapura", -2.5337, 140.7181, 9),
        new Kota("Kendari", -3.9985, 122.5130, 8),
        new Kota("Mamuju", -2.6786, 118.8933, 8),
        new Kota("Manado", 1.4748, 124.8421, 8),
        new Kota("Mataram", -8.5833, 116.1167, 8),
        new Kota("Medan", 3.5952, 98.6722, 7),
        new Kota("Palopo", -2.9925, 120.1969, 8),
        new Kota("Palu", -0.8917, 119.8707, 8),
        new Kota("Parepare", -4.0135, 119.6255, 8),
        new Kota("Samarinda", -0.5022, 117.1536, 8),
        new Kota("Sengkang", -4.1292, 120.0322, 8),
        new Kota("Sorong", -0.8762, 131.2558, 9),
        new Kota("Surabaya", -7.2575, 112.7521, 7),
        new Kota("Ternate", 0.7893, 127.3774, 9),
        new Kota("Yogyakarta", -7.7956, 110.3695, 7),
    };

    final String nama;
    final double lintang;
    final double bujur;
    /** Selisih jam dari UTC: 7 = WIB, 8 = WITA, 9 = WIT. */
    final int zona;

    private Kota(String nama, double lintang, double bujur, int zona) {
        this.nama = nama;
        this.lintang = lintang;
        this.bujur = bujur;
        this.zona = zona;
    }

    static Kota cari(String nama) {
        for (Kota k : DAFTAR) if (k.nama.equals(nama)) return k;
        return DAFTAR[0];
    }

    String namaZona() {
        return zona == 7 ? "WIB" : zona == 8 ? "WITA" : "WIT";
    }

    @Override
    public String toString() {
        return nama + " (" + namaZona() + ")";
    }
}
