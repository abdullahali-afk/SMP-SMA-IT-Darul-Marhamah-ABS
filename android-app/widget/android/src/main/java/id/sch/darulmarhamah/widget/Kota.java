package id.sch.darulmarhamah.widget;

/** Kota yang bisa dipilih di pengaturan widget, dengan titik acuan yang sama dengan salat.dewansyariah.com. Yang pertama (Makassar, lokasi sekolah) adalah bawaan. */
final class Kota {
    static final Kota[] DAFTAR = {
        new Kota("Makassar", "ماكاسار", -5.1304, 119.4197, 8),
        new Kota("Ambon", "أمبون", -3.6966, 128.1774, 9),
        new Kota("Balikpapan", "باليكبابان", -1.2768, 116.8292, 8),
        new Kota("Bandung", "باندونغ", -6.9216, 107.6060, 7),
        new Kota("Baubau", "باوباو", -5.4570, 122.6056, 8),
        new Kota("Bone (Watampone)", "بوني", -4.5343, 120.3290, 8),
        new Kota("Bulukumba", "بولوكومبا", -5.5535, 120.1930, 8),
        new Kota("Denpasar", "دينباسار", -8.6584, 115.2135, 8),
        new Kota("Gorontalo", "غورونتالو", 0.5378, 123.0603, 8),
        new Kota("Jakarta", "جاكرتا", -6.1701, 106.8310, 7),
        new Kota("Jayapura", "جايابورا", -2.5447, 140.6991, 9),
        new Kota("Kendari", "كينداري", -3.9660, 122.5166, 8),
        new Kota("Mamuju", "ماموجو", -2.6749, 118.8884, 8),
        new Kota("Manado", "مانادو", 1.4878, 124.8431, 8),
        new Kota("Mataram", "ماتارام", -8.5799, 116.1007, 8),
        new Kota("Medan", "ميدان", 3.5752, 98.6873, 7),
        new Kota("Palopo", "بالوبو", -2.9946, 120.1920, 8),
        new Kota("Palu", "بالو", -0.8940, 119.8525, 8),
        new Kota("Parepare", "باري باري", -4.0097, 119.6363, 8),
        new Kota("Samarinda", "ساماريندا", -0.5023, 117.1203, 8),
        new Kota("Sengkang", "سينغكانغ", -4.1401, 120.0313, 8),
        new Kota("Sorong", "سورونغ", -0.8820, 131.2820, 9),
        new Kota("Surabaya", "سورابايا", -7.3365, 112.7150, 7),
        new Kota("Ternate", "تيرناتي", 0.7985, 127.3854, 9),
        new Kota("Yogyakarta", "يوجياكرتا", -7.7863, 110.3692, 7),
    };

    final String nama;
    final String namaArab;
    final double lintang;
    final double bujur;
    /** Selisih jam dari UTC: 7 = WIB, 8 = WITA, 9 = WIT. */
    final int zona;

    private Kota(String nama, String namaArab, double lintang, double bujur, int zona) {
        this.nama = nama;
        this.namaArab = namaArab;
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
