package id.sch.darulmarhamah.pembaruan;

import android.content.Context;
import android.content.IntentSender;
import android.content.pm.PackageInstaller;
import android.os.Build;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;

/** Membaca versi terbaru dan memasang APK-nya. Semua metode memakai jaringan: jangan dipanggil di utas utama. */
final class Pengunduh {
    static final String RILIS = "https://github.com/abdullahali-afk/SMP-SMA-IT-Darul-Marhamah-ABS/releases";
    private static final int BATAS_KETERANGAN = 64 * 1024;

    interface Kemajuan {
        /** Mengembalikan false untuk membatalkan. */
        boolean maju(int persen);
    }

    private final String alamat;

    Pengunduh(String alamat) {
        this.alamat = alamat;
    }

    /** Versi terbaru, atau null bila rilis terbaru tidak punya keterangan versi. */
    Versi terbaru() throws IOException {
        HttpURLConnection h = buka(alamat + "/latest/download/versi.json");
        try {
            if (h.getResponseCode() == HttpURLConnection.HTTP_NOT_FOUND) return null;
            periksaStatus(h);
            ByteArrayOutputStream isi = new ByteArrayOutputStream();
            try (InputStream masuk = h.getInputStream()) {
                byte[] b = new byte[4096];
                for (int n; (n = masuk.read(b)) > 0; ) {
                    isi.write(b, 0, n);
                    if (isi.size() > BATAS_KETERANGAN) throw new IOException("versi.json terlalu besar");
                }
            }
            return Versi.baca(isi.toString("UTF-8"));
        } finally {
            h.disconnect();
        }
    }

    /**
     * Mengunduh APK langsung ke pemasang Android lalu meminta pemasangan. Pemasangan hanya diminta bila isi berkas
     * cocok dengan sha256; Android sendiri menolak APK yang kunci tanda tangannya berbeda.
     *
     * @return false bila dibatalkan pengguna
     */
    boolean pasang(Context c, Versi v, Kemajuan kemajuan, IntentSender hasil) throws IOException {
        PackageInstaller pemasang = c.getPackageManager().getPackageInstaller();
        PackageInstaller.SessionParams p = new PackageInstaller.SessionParams(PackageInstaller.SessionParams.MODE_FULL_INSTALL);
        p.setAppPackageName(c.getPackageName());
        p.setSize(v.ukuran);
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
            p.setRequireUserAction(PackageInstaller.SessionParams.USER_ACTION_NOT_REQUIRED);
        }
        int id = pemasang.createSession(p);
        boolean diserahkan = false;
        try (PackageInstaller.Session sesi = pemasang.openSession(id)) {
            if (!unduh(v, sesi, kemajuan)) return false;
            sesi.commit(hasil);
            diserahkan = true;
            return true;
        } finally {
            if (!diserahkan) pemasang.abandonSession(id);
        }
    }

    private boolean unduh(Versi v, PackageInstaller.Session sesi, Kemajuan kemajuan) throws IOException {
        HttpURLConnection h = buka(alamat + "/download/android-v" + v.nama + "/DarulMarhamah.apk");
        try {
            periksaStatus(h);
            MessageDigest sidik = MessageDigest.getInstance("SHA-256");
            long total = 0;
            int terakhir = -1;
            try (InputStream masuk = h.getInputStream(); OutputStream keluar = sesi.openWrite("aplikasi.apk", 0, v.ukuran)) {
                byte[] b = new byte[64 * 1024];
                for (int n; (n = masuk.read(b)) > 0; ) {
                    total += n;
                    if (total > v.ukuran) throw new IOException("Ukuran APK tidak cocok");
                    keluar.write(b, 0, n);
                    sidik.update(b, 0, n);
                    int persen = (int) (total * 100 / v.ukuran);
                    if (persen != terakhir && !kemajuan.maju(terakhir = persen)) return false;
                }
                sesi.fsync(keluar);
            }
            StringBuilder heks = new StringBuilder();
            for (byte x : sidik.digest()) heks.append(String.format(java.util.Locale.ROOT, "%02x", x));
            if (total != v.ukuran || !heks.toString().equals(v.sha256)) throw new IOException("Isi APK tidak cocok");
            return true;
        } catch (NoSuchAlgorithmException e) {
            throw new IOException(e);
        } finally {
            h.disconnect();
        }
    }

    private static HttpURLConnection buka(String url) throws IOException {
        HttpURLConnection h = (HttpURLConnection) new URL(url).openConnection();
        h.setConnectTimeout(15000);
        h.setReadTimeout(30000);
        h.setUseCaches(false);
        return h;
    }

    private static void periksaStatus(HttpURLConnection h) throws IOException {
        if (h.getResponseCode() != HttpURLConnection.HTTP_OK) throw new IOException("HTTP " + h.getResponseCode());
    }
}
