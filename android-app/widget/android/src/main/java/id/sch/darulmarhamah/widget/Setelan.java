package id.sch.darulmarhamah.widget;

import android.content.Context;
import android.content.SharedPreferences;

/** Pilihan pengguna, berlaku untuk semua widget: kota, geser tanggal Hijriah (hari), geser tiap waktu (menit). */
final class Setelan {
    static final int BATAS_HARI = 3;
    static final int BATAS_MENIT = 60;
    private static final String BERKAS = "widget_waktu_shalat";

    Kota kota = Kota.DAFTAR[0];
    int geserHari = 0;
    final int[] geserMenit = new int[6];

    static Setelan baca(Context c) {
        SharedPreferences p = c.getSharedPreferences(BERKAS, Context.MODE_PRIVATE);
        Setelan s = new Setelan();
        s.kota = Kota.cari(p.getString("kota", ""));
        s.geserHari = p.getInt("hari", 0);
        for (int i = 0; i < 6; i++) s.geserMenit[i] = p.getInt("menit" + i, 0);
        return s;
    }

    void simpan(Context c) {
        SharedPreferences.Editor e = c.getSharedPreferences(BERKAS, Context.MODE_PRIVATE).edit();
        e.putString("kota", kota.nama).putInt("hari", geserHari);
        for (int i = 0; i < 6; i++) e.putInt("menit" + i, geserMenit[i]);
        e.apply();
    }

    static String tanda(int n) {
        return n > 0 ? "+" + n : n < 0 ? "−" + -n : "0";
    }
}
