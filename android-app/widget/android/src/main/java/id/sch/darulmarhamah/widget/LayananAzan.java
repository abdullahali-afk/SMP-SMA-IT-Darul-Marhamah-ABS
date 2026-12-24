package id.sch.darulmarhamah.widget;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.Service;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.IntentFilter;
import android.content.pm.ServiceInfo;
import android.media.AudioAttributes;
import android.media.AudioFocusRequest;
import android.media.AudioManager;
import android.media.MediaPlayer;
import android.net.Uri;
import android.os.Build;
import android.os.IBinder;
import android.os.PowerManager;
import android.util.Log;
import androidx.core.app.NotificationCompat;
import androidx.core.app.ServiceCompat;
import androidx.core.content.ContextCompat;
import java.io.File;
import java.io.IOException;

/** Memutar azan sampai selesai, juga saat layar mati. Berhenti lewat pemberitahuan atau tombol volume. */
public class LayananAzan extends Service {
    private static final int NOMOR = 1449;
    private static final String SALURAN_AZAN = "azan", SALURAN_TEKS = "waktu_shalat";
    /** Aksi sistem yang tidak punya konstanta umum. */
    private static final String VOLUME = "android.media.VOLUME_CHANGED_ACTION";
    private static final String VOLUME_BARU = "android.media.EXTRA_VOLUME_STREAM_VALUE";
    private static final String VOLUME_LAMA = "android.media.EXTRA_PREV_VOLUME_STREAM_VALUE";

    private static final AudioAttributes SIFAT = new AudioAttributes.Builder()
        .setUsage(AudioAttributes.USAGE_ALARM)
        .setContentType(AudioAttributes.CONTENT_TYPE_SPEECH)
        .build();

    private MediaPlayer pemutar;
    private Object fokus;
    private boolean mendengarVolume;

    private final AudioManager.OnAudioFocusChangeListener pendengarFokus = ubah -> {
        if (ubah == AudioManager.AUDIOFOCUS_LOSS || ubah == AudioManager.AUDIOFOCUS_LOSS_TRANSIENT) stopSelf();
    };

    private final BroadcastReceiver penerimaVolume = new BroadcastReceiver() {
        @Override
        public void onReceive(Context c, Intent i) {
            if (i.getIntExtra(VOLUME_BARU, -1) != i.getIntExtra(VOLUME_LAMA, -1)) stopSelf();
        }
    };

    @Override
    public int onStartCommand(Intent i, int bendera, int id) {
        int jenisLayanan = Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q ? ServiceInfo.FOREGROUND_SERVICE_TYPE_MEDIA_PLAYBACK : 0;
        try {
            ServiceCompat.startForeground(this, NOMOR, pemberitahuan(this, i, true), jenisLayanan);
        } catch (IllegalStateException e) {
            Log.w("Azan", "Android menolak memutar suara di latar", e);
            ingatkan(this, i);
            stopSelf();
            return START_NOT_STICKY;
        }
        lepas();
        int jenis = Azan.jenis(i.getIntExtra(Azan.SHALAT, -1));
        String suara = i.getStringExtra(Azan.SUARA);
        if (!mintaFokus()) {
            ingatkan(this, i);
            stopSelf();
            return START_NOT_STICKY;
        }
        try {
            putar(suara, jenis);
        } catch (IOException | RuntimeException e) {
            Log.w("Azan", "Rekaman pilihan tidak bisa diputar", e);
            try {
                putar(Azan.MAKKAH, jenis);
            } catch (IOException | RuntimeException lagi) {
                stopSelf();
                return START_NOT_STICKY;
            }
        }
        ContextCompat.registerReceiver(this, penerimaVolume, new IntentFilter(VOLUME), ContextCompat.RECEIVER_NOT_EXPORTED);
        mendengarVolume = true;
        return START_NOT_STICKY;
    }

    private void putar(String suara, int jenis) throws IOException {
        if (pemutar != null) pemutar.release();
        pemutar = siapkan(this, suara, jenis);
        pemutar.setWakeMode(this, PowerManager.PARTIAL_WAKE_LOCK);
        pemutar.setOnCompletionListener(p -> stopSelf());
        pemutar.setOnErrorListener((p, a, b) -> {
            stopSelf();
            return true;
        });
        pemutar.start();
    }

    /** Pemutar yang siap dibunyikan dengan volume alarm. */
    static MediaPlayer siapkan(Context c, String suara, int jenis) throws IOException {
        MediaPlayer p = new MediaPlayer();
        try {
            p.setAudioAttributes(SIFAT);
            File f = Azan.rekaman(c, jenis);
            if (Azan.BERKAS.equals(suara)) p.setDataSource(f.getPath());
            else p.setDataSource(c, Uri.parse("android.resource://" + c.getPackageName() + "/" + Azan.bawaan(suara, jenis)));
            p.prepare();
            return p;
        } catch (IOException | RuntimeException e) {
            p.release();
            throw e;
        }
    }

    private boolean mintaFokus() {
        AudioManager m = getSystemService(AudioManager.class);
        int hasil;
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            AudioFocusRequest r = new AudioFocusRequest.Builder(AudioManager.AUDIOFOCUS_GAIN_TRANSIENT)
                .setAudioAttributes(SIFAT).setOnAudioFocusChangeListener(pendengarFokus).build();
            fokus = r;
            hasil = m.requestAudioFocus(r);
        } else {
            hasil = m.requestAudioFocus(pendengarFokus, AudioManager.STREAM_ALARM, AudioManager.AUDIOFOCUS_GAIN_TRANSIENT);
        }
        return hasil == AudioManager.AUDIOFOCUS_REQUEST_GRANTED;
    }

    private void lepas() {
        if (mendengarVolume) unregisterReceiver(penerimaVolume);
        mendengarVolume = false;
        if (pemutar != null) pemutar.release();
        pemutar = null;
        AudioManager m = getSystemService(AudioManager.class);
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            if (fokus != null) m.abandonAudioFocusRequest((AudioFocusRequest) fokus);
            fokus = null;
        } else {
            m.abandonAudioFocus(pendengarFokus);
        }
    }

    @Override
    public void onDestroy() {
        lepas();
        ServiceCompat.stopForeground(this, ServiceCompat.STOP_FOREGROUND_REMOVE);
        super.onDestroy();
    }

    @Override
    public IBinder onBind(Intent i) {
        return null;
    }

    /** Pemberitahuan tanpa azan, saat HP senyap atau sedang menelepon. */
    static void ingatkan(Context c, Intent i) {
        try {
            c.getSystemService(NotificationManager.class).notify(NOMOR + 1, pemberitahuan(c, i, false));
        } catch (SecurityException e) {
            Log.w("Azan", "Pemberitahuan tidak diizinkan", e);
        }
    }

    private static Notification pemberitahuan(Context c, Intent i, boolean bersuara) {
        String saluran = bersuara ? SALURAN_AZAN : SALURAN_TEKS;
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            NotificationChannel s = new NotificationChannel(saluran,
                c.getString(bersuara ? R.string.az_saluran_azan : R.string.az_saluran_teks), NotificationManager.IMPORTANCE_HIGH);
            if (bersuara) s.setSound(null, null); // suaranya azan itu sendiri
            s.setLockscreenVisibility(Notification.VISIBILITY_PUBLIC);
            c.getSystemService(NotificationManager.class).createNotificationChannel(s);
        }
        Setelan s = Setelan.baca(c);
        int shalat = i.getIntExtra(Azan.SHALAT, -1);
        String judul = shalat < 0 ? c.getString(R.string.az_uji_judul) : c.getString(R.string.az_masuk, s.bahasa.shalat[shalat]);
        long menit = Math.floorDiv(i.getLongExtra(Azan.SAAT, 0) + s.kota.zona * 3600000L, 60000L);
        String isi = s.bahasa.jam((int) Math.floorMod(menit, 1440L)) + " · " + s.bahasa.kota(s.kota);
        int tetap = PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE;
        NotificationCompat.Builder b = new NotificationCompat.Builder(c, saluran)
            .setSmallIcon(R.drawable.az_lonceng)
            .setColor(c.getColor(R.color.ws_laut))
            .setContentTitle(judul)
            .setContentText(isi)
            .setCategory(NotificationCompat.CATEGORY_ALARM)
            .setPriority(NotificationCompat.PRIORITY_HIGH)
            .setVisibility(NotificationCompat.VISIBILITY_PUBLIC)
            .setContentIntent(PendingIntent.getActivity(c, 7,
                new Intent(c, PengaturanWidget.class).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK), tetap));
        if (bersuara) {
            PendingIntent henti = PendingIntent.getBroadcast(c, 8, new Intent(c, PenerimaAzan.class).setAction(PenerimaAzan.HENTI), tetap);
            b.addAction(0, c.getString(R.string.az_hentikan), henti).setDeleteIntent(henti).setOngoing(true).setSilent(false)
                .setForegroundServiceBehavior(NotificationCompat.FOREGROUND_SERVICE_IMMEDIATE);
        } else {
            b.setAutoCancel(true).setTimeoutAfter(30 * 60000L).setDefaults(NotificationCompat.DEFAULT_ALL);
        }
        return b.build();
    }
}
