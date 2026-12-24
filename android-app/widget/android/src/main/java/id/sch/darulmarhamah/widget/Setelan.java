package id.sch.darulmarhamah.widget;

import android.content.Context;
import android.content.SharedPreferences;

/** Pilihan pengguna, berlaku untuk semua widget: kota, geser tanggal Hijriah (hari), geser tiap waktu (menit). */
final class Setelan {
    static final int BATAS_HARI = 3;
    static final int BATAS_MENIT = 60;
    private static final String BERKAS = "widget_waktu_shalat";
    /** Geseran versi 1.0.15 ke bawah ("hari", "menit0") dibuat untuk jadwal Kemenag, jadi tidak dipakai lagi. */
    private static final String HARI = "geser_hari", MENIT = "geser_menit";

    /** Mengikuti bahasa HP, tidak disimpan. */
    Bahasa bahasa = Bahasa.INDONESIA;
    Aturan aturan = Aturan.BAWAAN;
    Kota kota = Kota.DAFTAR[0];
    int geserHari = 0;
    final int[] geserMenit = new int[6];

    static Setelan baca(Context c) {
        SharedPreferences p = berkas(c);
        Setelan s = new Setelan();
        s.bahasa = Bahasa.dari(c);
        s.kota = Kota.cari(p.getString("kota", ""));
        Aturan a = Aturan.baca(p.getString("aturan", ""));
        if (a != null) s.aturan = a;
        s.geserHari = p.getInt(HARI, 0);
        for (int i = 0; i < 6; i++) s.geserMenit[i] = p.getInt(MENIT + i, 0);
        return s;
    }

    void simpan(Context c) {
        SharedPreferences.Editor e = berkas(c).edit();
        e.putString("kota", kota.nama).putInt(HARI, geserHari);
        for (int i = 0; i < 6; i++) e.putInt(MENIT + i, geserMenit[i]);
        e.apply();
    }

    private static SharedPreferences berkas(Context c) {
        return c.getSharedPreferences(BERKAS, Context.MODE_PRIVATE);
    }

    static void simpanAturan(Context c, Aturan a, String etag) {
        berkas(c).edit().putString("aturan", a.teks).putString("etag", etag == null ? "" : etag).apply();
        sudahDicek(c);
    }

    static String etag(Context c) {
        return berkas(c).getString("etag", "");
    }

    static void sudahDicek(Context c) {
        berkas(c).edit().putLong("dicek", System.currentTimeMillis()).apply();
    }

    static long terakhirDicek(Context c) {
        return berkas(c).getLong("dicek", 0);
    }

    static String tanda(int n) {
        return n > 0 ? "+" + n : n < 0 ? "−" + -n : "0";
    }
}
