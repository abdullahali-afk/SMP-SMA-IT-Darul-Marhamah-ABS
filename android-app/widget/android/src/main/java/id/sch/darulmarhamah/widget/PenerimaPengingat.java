package id.sch.darulmarhamah.widget;

import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.os.Build;
import android.util.Log;
import androidx.core.app.NotificationCompat;
import java.util.List;

/** Menampilkan pengingat pada saatnya. Bunyi dan getarnya mengikuti HP: HP senyap berarti pengingat senyap. */
public class PenerimaPengingat extends BroadcastReceiver {
    private static final int NOMOR = 1451;
    private static final String SALURAN = "pengingat_shalat";
    private static final long TERLAMBAT_MS = 5 * 60000L;

    @Override
    public void onReceive(Context c, Intent i) {
        long saat = i.getLongExtra(Pengingat.SAAT, 0), kini = System.currentTimeMillis();
        boolean sudah = saat == Pengingat.berkas(c).getLong("terakhir", 0);
        if (!sudah) Pengingat.berkas(c).edit().putLong("terakhir", saat).commit();
        Setelan s = Setelan.baca(c);
        Pengingat.jadwalkan(c, s);
        if (sudah || kini - saat > TERLAMBAT_MS) return;
        List<Pengingat> d = Pengingat.pada(saat, s, Pengingat.baca(c));
        if (!d.isEmpty()) tampilkan(c, d, s);
    }

    private static void tampilkan(Context c, List<Pengingat> d, Setelan s) {
        NotificationManager m = c.getSystemService(NotificationManager.class);
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            m.createNotificationChannel(new NotificationChannel(SALURAN, c.getString(R.string.ly_pengingat), NotificationManager.IMPORTANCE_HIGH));
        }
        StringBuilder judul = new StringBuilder(), isi = new StringBuilder();
        for (Pengingat p : d) {
            String ket = p.keterangan(c, s.bahasa);
            judul.append(judul.length() == 0 ? "" : " · ").append(p.catatan.isEmpty() ? ket : p.catatan);
            if (!p.catatan.isEmpty()) isi.append(isi.length() == 0 ? "" : " · ").append(ket);
        }
        try {
            m.notify(NOMOR, new NotificationCompat.Builder(c, SALURAN)
                .setSmallIcon(R.drawable.ly_lonceng)
                .setColor(c.getColor(R.color.ws_laut))
                .setContentTitle(judul)
                .setContentText(isi)
                .setCategory(NotificationCompat.CATEGORY_REMINDER)
                .setPriority(NotificationCompat.PRIORITY_HIGH)
                .setDefaults(NotificationCompat.DEFAULT_ALL)
                .setAutoCancel(true)
                .setContentIntent(PendingIntent.getActivity(c, 10,
                    new Intent(c, LayarShalat.class).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK),
                    PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE))
                .build());
        } catch (SecurityException e) {
            Log.w("Pengingat", "Pemberitahuan tidak diizinkan", e);
        }
    }
}
