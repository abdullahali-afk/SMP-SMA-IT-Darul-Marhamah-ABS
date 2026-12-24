package id.sch.darulmarhamah.widget;

import android.Manifest;
import android.app.Activity;
import android.app.NotificationManager;
import android.content.ActivityNotFoundException;
import android.content.Context;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.database.Cursor;
import android.media.MediaPlayer;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.PowerManager;
import android.provider.OpenableColumns;
import android.provider.Settings;
import android.view.LayoutInflater;
import android.view.View;
import android.view.ViewGroup;
import android.widget.CompoundButton;
import android.widget.ImageView;
import android.widget.TextView;
import android.widget.Toast;
import java.io.File;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;

/** Bagian "Azan otomatis" di layar {@link PengaturanWidget}. */
final class BagianAzan {
    private static final String[] PILIHAN = {Azan.MAKKAH, Azan.MADINAH, Azan.BERKAS};
    private static final int MINTA_BERKAS = 20, MINTA_IZIN = 30;
    private static final long BATAS_BERKAS = 30L * 1024 * 1024;
    private static final long JEDA_UJI = 60000L;

    private final Activity layar;
    private final Azan azan;
    private final CompoundButton[][] tombol = new CompoundButton[2][PILIHAN.length];
    private final TextView[][] putar = new TextView[2][PILIHAN.length];
    private final ImageView[] lonceng = new ImageView[6];
    private MediaPlayer pemutar;
    private TextView sedangDiputar;

    BagianAzan(Activity layar, Bundle b) {
        this.layar = layar;
        azan = Azan.baca(layar);
        if (b == null) {
            azan.aktif |= layar.getIntent().getBooleanExtra("nyalakan_azan", false);
        } else {
            azan.aktif = b.getBoolean("azan");
            azan.subuhSaatSenyap = b.getBoolean("azan_senyap");
            System.arraycopy(b.getBooleanArray("azan_shalat"), 0, azan.shalat, 0, 6);
            System.arraycopy(b.getStringArray("azan_suara"), 0, azan.suara, 0, 2);
        }
    }

    void pasang() {
        CompoundButton aktif = layar.findViewById(R.id.az_aktif), senyap = layar.findViewById(R.id.az_subuh_senyap);
        aktif.setChecked(azan.aktif);
        aktif.setOnCheckedChangeListener((v, ya) -> {
            azan.aktif = ya;
            if (!ya) berhenti();
            if (ya) mintaIzinPemberitahuan();
            tampilkan();
        });
        senyap.setChecked(azan.subuhSaatSenyap);
        senyap.setOnCheckedChangeListener((v, ya) -> azan.subuhSaatSenyap = ya);
        for (int jenis = 0; jenis < 2; jenis++) {
            ViewGroup induk = layar.findViewById(jenis == Azan.SUBUH ? R.id.az_suara_subuh : R.id.az_suara_umum);
            for (int n = 0; n < PILIHAN.length; n++) tambahSuara(induk, jenis, n);
        }
        layar.findViewById(R.id.az_uji).setOnClickListener(v -> {
            Azan.jadwalkanUji(layar, azan.suara[Azan.UMUM], System.currentTimeMillis() + JEDA_UJI);
            Toast.makeText(layar, R.string.az_uji_ket, Toast.LENGTH_LONG).show();
        });
        layar.findViewById(R.id.az_izin_pemberitahuan).setOnClickListener(v -> bukaSetelanPemberitahuan());
        layar.findViewById(R.id.az_izin_latar).setOnClickListener(v -> mintaJalanDiLatar());
        layar.findViewById(R.id.az_mulai_otomatis).setOnClickListener(v -> bukaRincianAplikasi());
        tampilkan();
        if (azan.aktif) mintaIzinPemberitahuan();
    }

    private void tambahSuara(ViewGroup induk, int jenis, int n) {
        View baris = LayoutInflater.from(layar).inflate(R.layout.az_suara, induk, false);
        // Id dari layout sama di semua baris; Android tidak boleh memulihkan centangnya sendiri.
        CompoundButton pilih = baris.findViewById(R.id.az_pilih);
        pilih.setSaveEnabled(false);
        TextView dengar = baris.findViewById(R.id.az_dengar);
        tombol[jenis][n] = pilih;
        putar[jenis][n] = dengar;
        pilih.setOnClickListener(v -> {
            berhenti();
            if (n == 2) pilihBerkas(jenis);
            else azan.suara[jenis] = PILIHAN[n];
            tampilkan();
        });
        dengar.setOnClickListener(v -> {
            boolean sama = sedangDiputar == dengar;
            berhenti();
            if (!sama) dengarkan(jenis, n);
        });
        induk.addView(baris);
    }

    /** Lonceng di baris waktu shalat: azan untuk shalat itu dibunyikan atau tidak. */
    void pasangLonceng(ImageView v, int shalat) {
        lonceng[shalat] = v;
        v.setOnClickListener(x -> {
            azan.shalat[shalat] = !azan.shalat[shalat];
            tampilkan();
        });
    }

    private void tampilkan() {
        layar.findViewById(R.id.az_isi).setVisibility(azan.aktif ? View.VISIBLE : View.GONE);
        for (int i = 0; i < 6; i++) {
            if (lonceng[i] == null) continue;
            lonceng[i].setVisibility(!azan.aktif ? View.GONE : i == WaktuShalat.DHUHA ? View.INVISIBLE : View.VISIBLE);
            lonceng[i].setImageResource(azan.shalat[i] ? R.drawable.az_lonceng : R.drawable.az_lonceng_mati);
            lonceng[i].setColorFilter(layar.getColor(azan.shalat[i] ? R.color.ws_laut : R.color.az_redup));
            lonceng[i].setContentDescription(layar.getString(azan.shalat[i] ? R.string.az_lonceng_nyala : R.string.az_lonceng_mati,
                Bahasa.dari(layar).shalat[i]));
        }
        int[] nama = {R.string.az_makkah, R.string.az_madinah, R.string.az_berkas};
        for (int jenis = 0; jenis < 2; jenis++) {
            for (int n = 0; n < PILIHAN.length; n++) {
                boolean berkasAda = n != 2 || Azan.rekaman(layar, jenis).exists();
                String judul = layar.getString(nama[n]);
                if (n == 2 && berkasAda) judul += "\n" + Azan.berkas(layar).getString("nama" + jenis, "");
                tombol[jenis][n].setText(judul);
                tombol[jenis][n].setChecked(PILIHAN[n].equals(azan.suara[jenis]));
                putar[jenis][n].setVisibility(berkasAda ? View.VISIBLE : View.INVISIBLE);
                putar[jenis][n].setText(sedangDiputar == putar[jenis][n] ? R.string.az_berhenti : R.string.az_dengarkan);
            }
        }
        boolean diberitahu = layar.getSystemService(NotificationManager.class).areNotificationsEnabled();
        layar.findViewById(R.id.az_izin_pemberitahuan).setVisibility(diberitahu ? View.GONE : View.VISIBLE);
        boolean bebas = layar.getSystemService(PowerManager.class).isIgnoringBatteryOptimizations(layar.getPackageName());
        layar.findViewById(R.id.az_izin_latar).setVisibility(bebas ? View.GONE : View.VISIBLE);
        layar.findViewById(R.id.az_mulai_otomatis).setVisibility(perluMulaiOtomatis(Build.MANUFACTURER) ? View.VISIBLE : View.GONE);
    }

    /** Merek yang mematikan aplikasi di latar kecuali "Mulai otomatis" diizinkan sendiri oleh pengguna. */
    static boolean perluMulaiOtomatis(String merek) {
        return merek != null && merek.toLowerCase(java.util.Locale.ROOT)
            .matches("vivo|iqoo|xiaomi|redmi|poco|oppo|realme|oneplus|huawei|honor|infinix.*|tecno.*|itel.*|transsion.*");
    }

    private void dengarkan(int jenis, int n) {
        try {
            layar.stopService(new Intent(layar, LayananAzan.class));
            pemutar = LayananAzan.siapkan(layar, PILIHAN[n], jenis);
            pemutar.setOnCompletionListener(p -> berhenti());
            pemutar.start();
            sedangDiputar = putar[jenis][n];
        } catch (IOException | RuntimeException e) {
            berhenti();
            Toast.makeText(layar, R.string.az_gagal_putar, Toast.LENGTH_LONG).show();
        }
        tampilkan();
    }

    void berhenti() {
        if (pemutar != null) pemutar.release();
        pemutar = null;
        if (sedangDiputar != null) {
            sedangDiputar = null;
            tampilkan();
        }
    }

    void lanjut() {
        tampilkan(); // izin mungkin baru diubah di Setelan
    }

    void simpan() {
        azan.simpan(layar);
    }

    void catat(Bundle b) {
        b.putBoolean("azan", azan.aktif);
        b.putBoolean("azan_senyap", azan.subuhSaatSenyap);
        b.putBooleanArray("azan_shalat", azan.shalat);
        b.putStringArray("azan_suara", azan.suara);
    }

    private void pilihBerkas(int jenis) {
        Intent i = new Intent(Intent.ACTION_OPEN_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType("audio/*");
        try {
            layar.startActivityForResult(i, MINTA_BERKAS + jenis);
        } catch (ActivityNotFoundException e) {
            Toast.makeText(layar, R.string.az_gagal_putar, Toast.LENGTH_LONG).show();
        }
    }

    void hasilBerkas(int minta, int hasil, Intent data) {
        int jenis = minta - MINTA_BERKAS;
        if (jenis < 0 || jenis > 1 || hasil != Activity.RESULT_OK || data == null || data.getData() == null) return;
        Uri u = data.getData();
        Context c = layar.getApplicationContext();
        new Thread(() -> {
            String nama = salin(c, u, jenis);
            layar.runOnUiThread(() -> {
                if (nama == null) {
                    Toast.makeText(c, R.string.az_gagal_putar, Toast.LENGTH_LONG).show();
                } else {
                    azan.suara[jenis] = Azan.BERKAS;
                }
                if (!layar.isDestroyed()) tampilkan();
            });
        }).start();
    }

    /** Menyalin rekaman pengguna ke dalam aplikasi. Hasilnya nama berkas, atau null bila bukan suara yang bisa diputar. */
    static String salin(Context c, Uri u, int jenis) {
        File baru = new File(c.getFilesDir(), "azan-baru-" + jenis);
        try (InputStream masuk = c.getContentResolver().openInputStream(u); OutputStream keluar = new FileOutputStream(baru)) {
            byte[] b = new byte[64 * 1024];
            long jumlah = 0;
            for (int n; (n = masuk.read(b)) > 0; ) {
                keluar.write(b, 0, n);
                if ((jumlah += n) > BATAS_BERKAS) throw new IOException("Berkas terlalu besar");
            }
            keluar.close();
            MediaPlayer coba = new MediaPlayer();
            try {
                coba.setDataSource(baru.getPath());
                coba.prepare();
            } finally {
                coba.release();
            }
            if (!baru.renameTo(Azan.rekaman(c, jenis))) throw new IOException("Tidak bisa disimpan");
            String nama = nama(c, u);
            Azan.berkas(c).edit().putString("nama" + jenis, nama).apply();
            return nama;
        } catch (IOException | RuntimeException e) {
            baru.delete();
            return null;
        }
    }

    private static String nama(Context c, Uri u) {
        try (Cursor k = c.getContentResolver().query(u, new String[] {OpenableColumns.DISPLAY_NAME}, null, null, null)) {
            if (k != null && k.moveToFirst() && k.getString(0) != null) return k.getString(0);
        } catch (RuntimeException e) {
            // Nama hanya untuk ditampilkan.
        }
        return "";
    }

    private void mintaIzinPemberitahuan() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU
            && layar.checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS) != PackageManager.PERMISSION_GRANTED) {
            layar.requestPermissions(new String[] {Manifest.permission.POST_NOTIFICATIONS}, MINTA_IZIN);
        }
    }

    private void bukaSetelanPemberitahuan() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            buka(new Intent(Settings.ACTION_APP_NOTIFICATION_SETTINGS).putExtra(Settings.EXTRA_APP_PACKAGE, layar.getPackageName()));
        } else {
            bukaRincianAplikasi();
        }
    }

    private void mintaJalanDiLatar() {
        if (!buka(new Intent(Settings.ACTION_REQUEST_IGNORE_BATTERY_OPTIMIZATIONS, paket()))) {
            buka(new Intent(Settings.ACTION_IGNORE_BATTERY_OPTIMIZATION_SETTINGS));
        }
    }

    private void bukaRincianAplikasi() {
        buka(new Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS, paket()));
    }

    private Uri paket() {
        return Uri.parse("package:" + layar.getPackageName());
    }

    private boolean buka(Intent i) {
        try {
            layar.startActivity(i);
            return true;
        } catch (ActivityNotFoundException | SecurityException e) {
            return false;
        }
    }
}
