package id.sch.darulmarhamah.widget;

import android.app.AlarmManager;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.media.AudioManager;
import android.os.Build;
import java.io.File;

/** Pilihan azan otomatis dan penjadwalannya. Waktunya sama persis dengan yang tampil di widget. */
final class Azan {
    /** Urutan pilihan suara di layar pengaturan. */
    static final String MAKKAH = "makkah", MADINAH = "madinah", BERKAS = "berkas";
    /** Subuh memakai rekaman tersendiri karena azannya berisi "ash-shalatu khairun minan-naum". */
    static final int UMUM = 0, SUBUH = 1;

    /** Alarm yang terlewat sedikit (HP baru menyala, jam baru diubah) masih dibunyikan. */
    static final long TOLERANSI_MS = 2 * 60000L;
    /** Dua azan tidak mungkin sedekat ini; mencegah azan berulang bila jadwal bergeser satu-dua menit. */
    static final long JEDA_MS = 10 * 60000L;
    private static final long HARI_MS = 86400000L;

    static final String SHALAT = "shalat", SAAT = "saat", SUARA = "suara", UJI = "uji";

    boolean aktif;
    /** Menurut nomor kolom {@link WaktuShalat}; Dhuha tidak dipakai. */
    final boolean[] shalat = {true, false, true, true, true, true};
    /** Pilihan suara untuk {@link #UMUM} dan {@link #SUBUH}. */
    final String[] suara = {MAKKAH, MAKKAH};
    boolean subuhSaatSenyap;

    static Azan baca(Context c) {
        SharedPreferences p = berkas(c);
        Azan a = new Azan();
        a.aktif = p.getBoolean("aktif", false);
        for (int i = 0; i < 6; i++) if (i != WaktuShalat.DHUHA) a.shalat[i] = p.getBoolean("shalat" + i, true);
        for (int i = 0; i < 2; i++) a.suara[i] = p.getString("suara" + i, MAKKAH);
        a.subuhSaatSenyap = p.getBoolean("subuh_senyap", false);
        return a;
    }

    void simpan(Context c) {
        SharedPreferences.Editor e = berkas(c).edit();
        // Baru dinyalakan: waktu yang sudah masuk tidak ikut dibunyikan.
        if (aktif && !berkas(c).getBoolean("aktif", false)) e.putLong("terakhir", System.currentTimeMillis() - JEDA_MS);
        e.putBoolean("aktif", aktif).putBoolean("subuh_senyap", subuhSaatSenyap).putBoolean("ditawarkan", true);
        for (int i = 0; i < 6; i++) e.putBoolean("shalat" + i, shalat[i]);
        for (int i = 0; i < 2; i++) e.putString("suara" + i, suara[i]);
        e.apply();
    }

    static SharedPreferences berkas(Context c) {
        return c.getSharedPreferences("azan", Context.MODE_PRIVATE);
    }

    static int jenis(int shalat) {
        return shalat == WaktuShalat.SUBUH ? SUBUH : UMUM;
    }

    /** Rekaman pilihan pengguna, disalin ke dalam aplikasi supaya tetap ada walau berkas aslinya dihapus. */
    static File rekaman(Context c, int jenis) {
        return new File(c.getFilesDir(), "azan-" + jenis);
    }

    static int bawaan(String suara, int jenis) {
        if (MADINAH.equals(suara)) return jenis == SUBUH ? R.raw.azan_madinah_subuh : R.raw.azan_madinah;
        return jenis == SUBUH ? R.raw.azan_makkah_subuh : R.raw.azan_makkah;
    }

    /**
     * Azan berikutnya sebagai {saat (epoch ms), nomor shalat}, atau null bila tidak ada.
     * {@code terakhir} = saat azan terakhir yang sudah ditangani.
     */
    static long[] berikut(long kini, long terakhir, Setelan s, Azan a) {
        if (!a.aktif) return null;
        long batas = kini - TOLERANSI_MS;
        // Bila jam HP dimundurkan jauh, catatan lama tidak berlaku lagi.
        if (terakhir <= kini + JEDA_MS) batas = Math.max(batas, terakhir + JEDA_MS);
        long geserZona = s.kota.zona * 3600000L;
        long hari = Math.floorDiv(kini + geserZona, HARI_MS);
        for (long h = hari; h <= hari + 1; h++) {
            int[] w = Keadaan.hitung(h, s);
            long[] hasil = null;
            for (int i = 0; i < 6; i++) {
                if (i == WaktuShalat.DHUHA || !a.shalat[i]) continue;
                long saat = h * HARI_MS - geserZona + w[i] * 60000L;
                if (saat > batas && (hasil == null || saat < hasil[0])) hasil = new long[] {saat, i};
            }
            if (hasil != null) return hasil;
        }
        return null;
    }

    static void jadwalkan(Context c, Setelan s) {
        long[] b = berikut(System.currentTimeMillis(), berkas(c).getLong("terakhir", 0), s, baca(c));
        Intent i = new Intent(c, PenerimaAzan.class);
        if (b != null) i.putExtra(SAAT, b[0]).putExtra(SHALAT, (int) b[1]);
        PendingIntent p = PendingIntent.getBroadcast(c, 4, i, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
        if (b == null) c.getSystemService(AlarmManager.class).cancel(p);
        else pasang(c, b[0], p);
    }

    /** Membunyikan azan sebentar lagi lewat jalur yang sama dengan azan sungguhan, untuk memeriksa izin di HP. */
    static void jadwalkanUji(Context c, String suara, long saat) {
        Intent i = new Intent(c, PenerimaAzan.class).putExtra(UJI, true).putExtra(SUARA, suara).putExtra(SAAT, saat);
        pasang(c, saat, PendingIntent.getBroadcast(c, 5, i, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE));
    }

    /** Dipasang sebagai jam weker, satu-satunya alarm yang tidak ditunda Android saat HP lama tidak dipakai. */
    private static void pasang(Context c, long saat, PendingIntent p) {
        AlarmManager a = c.getSystemService(AlarmManager.class);
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.S || a.canScheduleExactAlarms()) {
            PendingIntent buka = PendingIntent.getActivity(c, 6, new Intent(c, PengaturanWidget.class)
                .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK), PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
            a.setAlarmClock(new AlarmManager.AlarmClockInfo(saat, buka), p);
        } else {
            a.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, saat, p);
        }
    }

    /** Azan diam bila HP senyap, bergetar, atau "Jangan ganggu" (misalnya di kelas), dan selama menelepon. */
    static boolean bolehBersuara(Context c, boolean abaikanSenyap) {
        AudioManager m = c.getSystemService(AudioManager.class);
        if (m.getMode() != AudioManager.MODE_NORMAL) return false;
        if (abaikanSenyap) return true;
        int saring = c.getSystemService(NotificationManager.class).getCurrentInterruptionFilter();
        return m.getRingerMode() == AudioManager.RINGER_MODE_NORMAL
            && (saring == NotificationManager.INTERRUPTION_FILTER_ALL || saring == NotificationManager.INTERRUPTION_FILTER_UNKNOWN);
    }
}
