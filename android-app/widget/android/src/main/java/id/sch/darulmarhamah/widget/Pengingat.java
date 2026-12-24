package id.sch.darulmarhamah.widget;

import android.app.AlarmManager;
import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.os.Build;
import java.util.ArrayList;
import java.util.List;
import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

/**
 * Pengingat buatan pengguna: beberapa menit sebelum atau sesudah waktu shalat.
 */
final class Pengingat {
    static final String SAAT = "saat";
    private static final long HARI_MS = 86400000L;

    final int shalat;
    /** Negatif = sebelum waktu shalat. */
    final int menit;
    final String catatan;

    Pengingat(int shalat, int menit, String catatan) {
        this.shalat = shalat;
        this.menit = menit;
        this.catatan = catatan;
    }

    static List<Pengingat> baca(Context c) {
        List<Pengingat> d = new ArrayList<>();
        try {
            JSONArray a = new JSONArray(berkas(c).getString("daftar", "[]"));
            for (int i = 0; i < a.length(); i++) {
                JSONObject o = a.getJSONObject(i);
                d.add(new Pengingat(o.getInt("shalat"), o.getInt("menit"), o.optString("catatan")));
            }
        } catch (JSONException e) {
            d.clear();
        }
        return d;
    }

    static void simpan(Context c, List<Pengingat> d) {
        JSONArray a = new JSONArray();
        try {
            for (Pengingat p : d) a.put(new JSONObject().put("shalat", p.shalat).put("menit", p.menit).put("catatan", p.catatan));
        } catch (JSONException e) {
            throw new IllegalStateException(e);
        }
        berkas(c).edit().putString("daftar", a.toString()).apply();
        jadwalkan(c, Setelan.baca(c));
    }

    static SharedPreferences berkas(Context c) {
        return c.getSharedPreferences("pengingat", Context.MODE_PRIVATE);
    }

    /** Saat pengingat ini pada {@code hari} (hari shalatnya, bukan hari pengingatnya). */
    long saat(long hari, int[] waktu, Setelan s) {
        return hari * HARI_MS - s.kota.zona * 3600000L + (waktu[shalat] + menit) * 60000L;
    }

    /** Saat pengingat terdekat sesudah {@code batas}, atau -1. */
    static long berikut(long batas, Setelan s, List<Pengingat> d) {
        long hari = Math.floorDiv(batas + s.kota.zona * 3600000L, HARI_MS), hasil = -1;
        for (long h = hari - 1; h <= hari + 2; h++) {
            int[] w = Keadaan.hitung(h, s);
            for (Pengingat p : d) {
                long saat = p.saat(h, w, s);
                if (saat > batas && (hasil < 0 || saat < hasil)) hasil = saat;
            }
        }
        return hasil;
    }

    /** Semua pengingat yang jatuh pada {@code saat}. */
    static List<Pengingat> pada(long saat, Setelan s, List<Pengingat> d) {
        List<Pengingat> hasil = new ArrayList<>();
        long hari = Math.floorDiv(saat + s.kota.zona * 3600000L, HARI_MS);
        for (long h = hari - 1; h <= hari + 1; h++) {
            int[] w = Keadaan.hitung(h, s);
            for (Pengingat p : d) if (p.saat(h, w, s) == saat) hasil.add(p);
        }
        return hasil;
    }

    static void jadwalkan(Context c, Setelan s) {
        long kini = System.currentTimeMillis(), terakhir = berkas(c).getLong("terakhir", 0);
        // Alarm yang jatuh pada saat ini juga, tetapi belum diterima, tidak ikut terhapus.
        long batas = kini - 60000L;
        if (terakhir <= kini + 60000L) batas = Math.max(batas, terakhir);
        long saat = berikut(batas, s, baca(c));
        AlarmManager a = c.getSystemService(AlarmManager.class);
        PendingIntent p = PendingIntent.getBroadcast(c, 9, new Intent(c, PenerimaPengingat.class).putExtra(SAAT, saat),
            PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
        if (saat < 0) a.cancel(p);
        else if (Build.VERSION.SDK_INT < Build.VERSION_CODES.S || a.canScheduleExactAlarms()) a.setExactAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, saat, p);
        else a.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, saat, p);
    }

    /** Misalnya "10 menit sebelum Ashar". */
    String keterangan(Context c, Bahasa b) {
        int n = Math.abs(menit);
        String lama = c.getResources().getQuantityString(R.plurals.ly_menit, n, b.angka("" + n));
        return c.getString(menit < 0 ? R.string.ly_sebelum_n : R.string.ly_sesudah_n, lama, b.shalat[shalat]);
    }
}
