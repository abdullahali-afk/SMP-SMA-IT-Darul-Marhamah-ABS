package id.sch.darulmarhamah.widget;

import android.app.job.JobInfo;
import android.app.job.JobParameters;
import android.app.job.JobScheduler;
import android.app.job.JobService;
import android.content.ComponentName;
import android.content.Context;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.URL;

/**
 * Membaca {@link Aturan} terbaru dari situs Dewan Syariah sekali sehari, saat ada internet. Bila situs tidak bisa
 * dibuka atau isinya tidak dikenali, aturan terakhir yang tersimpan tetap dipakai.
 */
public class PembaruJadwal extends JobService {
    static final String SITUS = "https://salat.dewansyariah.com/";
    private static final int NOMOR = 1448;
    private static final long JARAK_MS = 20 * 3600000L;
    private static final long ULANG_MS = 30 * 60000L;
    private static final int BATAS_HALAMAN = 3 * 1024 * 1024;

    private volatile Thread utas;

    /** Dipanggil setiap widget digambar ulang (beberapa kali sehari). */
    static void jadwalkanBilaPerlu(Context c) {
        long lalu = System.currentTimeMillis() - Setelan.terakhirDicek(c);
        if (lalu >= 0 && lalu < JARAK_MS) return;
        JobScheduler j = c.getSystemService(JobScheduler.class);
        if (j.getPendingJob(NOMOR) != null) return;
        j.schedule(new JobInfo.Builder(NOMOR, new ComponentName(c, PembaruJadwal.class))
            .setRequiredNetworkType(JobInfo.NETWORK_TYPE_ANY)
            .setBackoffCriteria(ULANG_MS, JobInfo.BACKOFF_POLICY_EXPONENTIAL)
            .setPersisted(true)
            .build());
    }

    @Override
    public boolean onStartJob(JobParameters p) {
        utas = new Thread(() -> {
            boolean ulang = false;
            try {
                periksa(this, SITUS);
            } catch (IOException e) {
                ulang = true;
            }
            if (utas != Thread.currentThread()) return; // dihentikan Android
            if (!ulang) Tampilan.perbaruiSemua(this);
            jobFinished(p, ulang);
        });
        utas.start();
        return true;
    }

    @Override
    public boolean onStopJob(JobParameters p) {
        utas = null;
        return true;
    }

    /** @throws IOException bila situs tidak bisa dibuka, sehingga perlu dicoba lagi nanti */
    static void periksa(Context c, String alamat) throws IOException {
        HttpURLConnection h = (HttpURLConnection) new URL(alamat).openConnection();
        try {
            h.setConnectTimeout(15000);
            h.setReadTimeout(30000);
            h.setUseCaches(false);
            String etag = Setelan.etag(c);
            if (!etag.isEmpty()) h.setRequestProperty("If-None-Match", etag);
            int status = h.getResponseCode();
            if (status == HttpURLConnection.HTTP_NOT_MODIFIED) {
                Setelan.sudahDicek(c);
                return;
            }
            if (status != HttpURLConnection.HTTP_OK) throw new IOException("HTTP " + status);
            Aturan a = Aturan.baca(isi(h));
            if (a == null) {
                Setelan.sudahDicek(c);
            } else {
                Setelan.simpanAturan(c, a, h.getHeaderField("ETag"));
            }
        } finally {
            h.disconnect();
        }
    }

    private static String isi(HttpURLConnection h) throws IOException {
        ByteArrayOutputStream isi = new ByteArrayOutputStream();
        try (InputStream masuk = h.getInputStream()) {
            byte[] b = new byte[16 * 1024];
            for (int n; (n = masuk.read(b)) > 0; ) {
                isi.write(b, 0, n);
                if (isi.size() > BATAS_HALAMAN) throw new IOException("Halaman terlalu besar");
            }
        }
        return isi.toString("UTF-8");
    }
}
