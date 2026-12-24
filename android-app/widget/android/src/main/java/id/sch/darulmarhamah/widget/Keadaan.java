package id.sch.darulmarhamah.widget;

/** Semua yang ditampilkan widget pada satu saat. Tidak memakai API layar, supaya mudah diuji. */
final class Keadaan {
    private static final long HARI_MS = 86400000L, MENIT_MS = 60000L;
    private static final int PUASA_ARAFAH = 0, PUASA_TASUA = 1, PUASA_ASYURA = 2, PUASA_BIDH = 3, PUASA_SENIN = 4, PUASA_KAMIS = 5;

    /** Saat keadaan ini dihitung (epoch ms). */
    final long kini;
    final Kota kota;
    final Bahasa bahasa;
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
        bahasa = s.bahasa;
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

    /** Waktu shalat fardu yang terakhir masuk sebagai {saat (epoch ms), nomor shalat}, juga sesudah waktunya habis. */
    static long[] terakhir(long kini, Setelan s) {
        long geserZona = s.kota.zona * 3600000L;
        for (long h = Math.floorDiv(kini + geserZona, HARI_MS); ; h--) {
            int[] w = hitung(h, s);
            for (int i = 5; i >= 0; i--) {
                long saat = h * HARI_MS - geserZona + w[i] * MENIT_MS;
                if (i != WaktuShalat.DHUHA && saat <= kini) return new long[] {saat, i};
            }
        }
    }

    private static int namaHari(long hari) {
        return (int) Math.floorMod(hari + 4, 7L); // 1-1-1970 = Kamis
    }

    String masehi(long hari) {
        java.util.Calendar c = java.util.Calendar.getInstance(java.util.TimeZone.getTimeZone("UTC"));
        c.setTimeInMillis(hari * HARI_MS);
        return bahasa.angka(bahasa.hari[namaHari(hari)] + (bahasa.arab ? "، " : ", ") + c.get(java.util.Calendar.DAY_OF_MONTH) + " "
            + bahasa.bulan[c.get(java.util.Calendar.MONTH)] + " " + c.get(java.util.Calendar.YEAR) + (bahasa.arab ? " م" : ""));
    }

    /**
     * Kalimat di bagian bawah widget dan sumbernya. Biasanya ayat tentang shalat; malam sebelum puasa sunnah
     * sampai Subuh berisi pengingat puasa, dan pada hari raya berisi ucapan selamat.
     */
    private String[] pesan(Hijriah kini, Hijriah besok, long hari, boolean lewatMaghrib) {
        if (kini.bulan == Hijriah.SYAWAL && kini.tanggal == 1) return new String[] {bahasa.idulfitri, ""};
        if (kini.bulan == Hijriah.ZULHIJAH && kini.tanggal == 10) return new String[] {bahasa.iduladha, ""};
        if (lewatMaghrib) {
            int puasa = puasaSunnah(besok, namaHari(hari + 1));
            if (puasa >= 0) return new String[] {bahasa.puasaBesok + bahasa.puasa[puasa], ""};
        } else if (berikut == WaktuShalat.SUBUH) {
            int puasa = puasaSunnah(kini, namaHari(hari));
            if (puasa >= 0) return new String[] {bahasa.puasaHariIni + bahasa.puasa[puasa], ""};
        }
        return bahasa.ayat[berikut];
    }

    /** Nomor puasa sunnah pada hari itu, atau -1. Hari raya dan hari tasyrik tidak pernah disebut. */
    static int puasaSunnah(Hijriah h, int namaHari) {
        if (h.bulan == Hijriah.RAMADAN || (h.bulan == Hijriah.SYAWAL && h.tanggal == 1)) return -1;
        if (h.bulan == Hijriah.ZULHIJAH && h.tanggal >= 10 && h.tanggal <= 13) return -1;
        if (h.bulan == Hijriah.ZULHIJAH && h.tanggal == 9) return PUASA_ARAFAH;
        if (h.bulan == Hijriah.MUHARRAM && h.tanggal == 9) return PUASA_TASUA;
        if (h.bulan == Hijriah.MUHARRAM && h.tanggal == 10) return PUASA_ASYURA;
        if (h.tanggal >= 13 && h.tanggal <= 15) return PUASA_BIDH;
        return namaHari == 1 ? PUASA_SENIN : namaHari == 4 ? PUASA_KAMIS : -1;
    }
}
