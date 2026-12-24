package id.sch.darulmarhamah.widget;

import android.app.AlarmManager;
import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.os.Build;
import android.os.Bundle;
import android.os.SystemClock;
import android.util.TypedValue;
import android.view.View;
import android.widget.RemoteViews;

/** Menggambar kedua widget serta menjadwalkan pembaruan dan pengingat berikutnya. */
final class Tampilan {
    private static final int[] KOLOM = {R.id.ws_k0, R.id.ws_k1, R.id.ws_k2, R.id.ws_k3, R.id.ws_k4, R.id.ws_k5};
    private static final int[] NAMA = {R.id.ws_n0, R.id.ws_n1, R.id.ws_n2, R.id.ws_n3, R.id.ws_n4, R.id.ws_n5};
    private static final int[] JAM = {R.id.ws_j0, R.id.ws_j1, R.id.ws_j2, R.id.ws_j3, R.id.ws_j4, R.id.ws_j5};

    /** Nama shalat dalam huruf Arab, menurut urutan kolom (Dhuha tidak pernah menjadi shalat berikutnya). */
    static final int[] KALIGRAFI = {
        R.drawable.ws_kaligrafi_subuh, 0, R.drawable.ws_kaligrafi_dzuhur,
        R.drawable.ws_kaligrafi_ashar, R.drawable.ws_kaligrafi_maghrib, R.drawable.ws_kaligrafi_isya,
    };

    private Tampilan() {}

    static void perbaruiSemua(Context c) {
        Setelan s = Setelan.baca(c);
        Pengingat.jadwalkan(c, s);
        boolean pengingat = !Pengingat.baca(c).isEmpty();
        if (pengingat) PembaruJadwal.jadwalkanBilaPerlu(c);
        AppWidgetManager m = AppWidgetManager.getInstance(c);
        if (m == null) return;
        Keadaan k = new Keadaan(System.currentTimeMillis(), s);
        int[] besar = m.getAppWidgetIds(new ComponentName(c, WidgetBesar.class));
        int[] kecil = m.getAppWidgetIds(new ComponentName(c, WidgetKecil.class));
        for (int id : besar) m.updateAppWidget(id, besar(c, k, tinggi(m, id)));
        for (int id : kecil) m.updateAppWidget(id, kecil(c, k, tinggi(m, id)));
        boolean aktif = besar.length + kecil.length > 0;
        jadwalkan(c, k.pembaruan, aktif);
        if (aktif && !pengingat) PembaruJadwal.jadwalkanBilaPerlu(c);
    }

    /** Tinggi widget dalam dp saat HP tegak, atau 0 bila belum diketahui. */
    private static int tinggi(AppWidgetManager m, int id) {
        Bundle b = m.getAppWidgetOptions(id);
        return b == null ? 0 : b.getInt(AppWidgetManager.OPTION_APPWIDGET_MAX_HEIGHT);
    }

    static RemoteViews besar(Context c, Keadaan k, int tinggi) {
        RemoteViews v = new RemoteViews(c.getPackageName(), R.layout.ws_besar);
        isiUmum(c, v, k, true);
        v.setTextViewText(R.id.ws_masehi, k.masehi);
        // Tulisan Arab tidak dimiringkan, jadi memakai kotak teks tersendiri.
        int pesan = k.bahasa.arab ? R.id.ws_pesan_arab : R.id.ws_pesan;
        v.setTextViewText(pesan, k.pesan);
        v.setTextViewText(R.id.ws_sumber, k.sumber);
        // Pada ukuran pendek, ayat lalu nama shalat disembunyikan agar waktu shalat tetap terbaca utuh.
        boolean ayat = tinggi == 0 || tinggi >= 184;
        v.setViewVisibility(R.id.ws_pesan, View.GONE);
        v.setViewVisibility(R.id.ws_pesan_arab, View.GONE);
        v.setViewVisibility(pesan, ayat ? View.VISIBLE : View.GONE);
        v.setViewVisibility(R.id.ws_sumber, ayat && !k.sumber.isEmpty() ? View.VISIBLE : View.GONE);
        boolean pendek = tinggi > 0 && tinggi < 150;
        v.setViewVisibility(R.id.ws_berikut, pendek ? View.GONE : View.VISIBLE);
        v.setTextViewTextSize(R.id.ws_mundur, TypedValue.COMPLEX_UNIT_DIP, pendek ? 22 : 31);
        for (int i = 0; i < 6; i++) {
            boolean berikut = i == k.berikut, kini = i == k.sekarang;
            v.setTextViewText(NAMA[i], k.bahasa.shalat[i]);
            v.setTextViewText(JAM[i], k.bahasa.jam(k.waktu[i]));
            v.setInt(KOLOM[i], "setBackgroundResource",
                berikut ? R.drawable.ws_kolom_berikut : kini ? R.drawable.ws_kolom_kini : 0);
            int warna = c.getColor(berikut ? R.color.ws_gelap : R.color.ws_putih);
            v.setTextColor(NAMA[i], warna);
            v.setTextColor(JAM[i], warna);
        }
        return v;
    }

    static RemoteViews kecil(Context c, Keadaan k, int tinggi) {
        RemoteViews v = new RemoteViews(c.getPackageName(), R.layout.ws_kecil);
        boolean kaligrafi = tinggi == 0 || tinggi >= 160;
        isiUmum(c, v, k, kaligrafi);
        v.setViewVisibility(R.id.ws_kaligrafi, kaligrafi ? View.VISIBLE : View.GONE);
        return v;
    }

    private static void isiUmum(Context c, RemoteViews v, Keadaan k, boolean kaligrafi) {
        v.setInt(R.id.ws_akar, "setLayoutDirection", k.bahasa.arah());
        v.setTextViewText(R.id.ws_hijriah, k.bahasa.tanggal(k.hijriah));
        v.setTextViewText(R.id.ws_kota, k.bahasa.kota(k.kota));
        v.setImageViewResource(R.id.ws_kaligrafi, KALIGRAFI[k.berikut]);
        v.setTextViewText(R.id.ws_berikut, k.bahasa.berikut(k, kaligrafi));
        // Chronometer berdetak sendiri di layar utama, tanpa membangunkan aplikasi.
        long dasar = SystemClock.elapsedRealtime() + k.target - k.kini;
        v.setChronometerCountDown(R.id.ws_mundur, true);
        v.setChronometer(R.id.ws_mundur, dasar, null, true);

        Intent buka = new Intent(c, LayarShalat.class).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
        int bendera = PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE;
        v.setOnClickPendingIntent(R.id.ws_akar, PendingIntent.getActivity(c, 1, buka, bendera));
        Intent atur = new Intent(c, PengaturanWidget.class).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
        v.setOnClickPendingIntent(R.id.ws_atur, PendingIntent.getActivity(c, 2, atur, bendera));
    }

    /** RTC (bukan RTC_WAKEUP): bila layar mati, pembaruan menunggu HP dipakai lagi sehingga hemat baterai. */
    private static void jadwalkan(Context c, long saat, boolean aktif) {
        AlarmManager a = c.getSystemService(AlarmManager.class);
        PendingIntent p = PendingIntent.getBroadcast(c, 3, new Intent(c, PenerimaWaktu.class),
            PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
        if (!aktif) {
            a.cancel(p);
        } else if (Build.VERSION.SDK_INT < Build.VERSION_CODES.S || a.canScheduleExactAlarms()) {
            a.setExact(AlarmManager.RTC, saat, p);
        } else {
            a.set(AlarmManager.RTC, saat, p);
        }
    }
}
