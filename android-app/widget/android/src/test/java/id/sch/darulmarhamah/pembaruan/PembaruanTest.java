package id.sch.darulmarhamah.pembaruan;

import static org.junit.Assert.assertEquals;
import static org.junit.Assert.assertFalse;
import static org.junit.Assert.assertNull;
import static org.junit.Assert.assertThrows;
import static org.junit.Assert.assertTrue;

import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.content.IntentSender;
import java.io.IOException;
import java.security.MessageDigest;
import java.util.ArrayList;
import java.util.List;
import okhttp3.mockwebserver.Dispatcher;
import okhttp3.mockwebserver.MockResponse;
import okhttp3.mockwebserver.MockWebServer;
import okhttp3.mockwebserver.RecordedRequest;
import okio.Buffer;
import org.junit.After;
import org.junit.Before;
import org.junit.Test;
import org.junit.runner.RunWith;
import org.robolectric.RobolectricTestRunner;
import org.robolectric.RuntimeEnvironment;
import org.robolectric.annotation.Config;

/** Memakai server HTTP sungguhan di komputer penguji sebagai pengganti GitHub Releases. */
@RunWith(RobolectricTestRunner.class)
@Config(sdk = 34)
public class PembaruanTest {
    private final byte[] apk = new byte[300_000];
    private final MockWebServer server = new MockWebServer();
    private Pengunduh pengunduh;
    private String keterangan;
    private Context c;

    @Before
    public void siapkan() throws Exception {
        new java.util.Random(7).nextBytes(apk);
        c = RuntimeEnvironment.getApplication();
        server.setDispatcher(new Dispatcher() {
            @Override
            public MockResponse dispatch(RecordedRequest t) {
                String jalur = t.getPath();
                MockResponse jawaban = new MockResponse();
                if (keterangan != null) {
                    // GitHub mengalihkan ke alamat rilisnya
                    if (jalur.equals("/latest/download/versi.json")) {
                        return jawaban.setResponseCode(302).setHeader("Location", "/download/android-v1.0.12/versi.json");
                    }
                    if (jalur.equals("/download/android-v1.0.12/versi.json")) return jawaban.setBody(keterangan);
                }
                if (jalur.equals("/download/android-v1.0.12/DarulMarhamah.apk")) return jawaban.setBody(new Buffer().write(apk));
                return jawaban.setResponseCode(404);
            }
        });
        server.start();
        pengunduh = new Pengunduh("http://127.0.0.1:" + server.getPort());
    }

    @After
    public void tutup() throws Exception {
        server.shutdown();
    }

    private static String sha(byte[] b) throws Exception {
        StringBuilder s = new StringBuilder();
        for (byte x : MessageDigest.getInstance("SHA-256").digest(b)) s.append(String.format("%02x", x));
        return s.toString();
    }

    private static String json(String versi, String sha, long ukuran) {
        return "{\"versi\":\"" + versi + "\",\"kode\":12,\"sha256\":\"" + sha + "\",\"ukuran\":" + ukuran + ",\"catatan\":\"Widget baru\"}";
    }

    private IntentSender hasil() {
        return PendingIntent.getBroadcast(c, 0, new Intent("uji").setPackage(c.getPackageName()), PendingIntent.FLAG_MUTABLE).getIntentSender();
    }

    private int jumlahSesi() {
        return c.getPackageManager().getPackageInstaller().getMySessions().size();
    }

    @Test
    public void membacaVersiTerbaruLewatPengalihan() throws Exception {
        assertNull("rilis lama tanpa versi.json", pengunduh.terbaru());
        keterangan = json("1.0.12", sha(apk), apk.length);
        Versi v = pengunduh.terbaru();
        assertEquals("1.0.12", v.nama);
        assertEquals(12, v.kode);
        assertEquals("Widget baru", v.catatan);
    }

    @Test
    public void menolakKeteranganYangTidakSah() {
        String sah = "a".repeat(64);
        assertThrows(IOException.class, () -> Versi.baca("bukan json"));
        assertThrows(IOException.class, () -> Versi.baca(json("../../lain", sah, 5)));
        assertThrows(IOException.class, () -> Versi.baca(json("1.0.12", "pendek", 5)));
        assertThrows(IOException.class, () -> Versi.baca(json("1.0.12", sah, 0)));
    }

    @Test
    public void mengunduhLaluMenyerahkanKePemasang() throws Exception {
        List<Integer> persen = new ArrayList<>();
        Versi v = Versi.baca(json("1.0.12", sha(apk), apk.length));
        assertTrue(pengunduh.pasang(c, v, p -> persen.add(p), hasil()));
        assertEquals(100, (int) persen.get(persen.size() - 1));
    }

    @Test
    public void tidakMemasangBilaIsiBerbedaAtauDibatalkan() throws Exception {
        Versi salah = Versi.baca(json("1.0.12", "a".repeat(64), apk.length));
        assertThrows(IOException.class, () -> pengunduh.pasang(c, salah, p -> true, hasil()));
        Versi kurang = Versi.baca(json("1.0.12", sha(apk), apk.length + 1));
        assertThrows(IOException.class, () -> pengunduh.pasang(c, kurang, p -> true, hasil()));
        Versi hilang = Versi.baca(json("1.0.13", sha(apk), apk.length));
        assertThrows(IOException.class, () -> pengunduh.pasang(c, hilang, p -> true, hasil()));
        Versi benar = Versi.baca(json("1.0.12", sha(apk), apk.length));
        assertFalse(pengunduh.pasang(c, benar, p -> p < 40, hasil()));
        assertEquals("sesi yang gagal harus dibuang", 0, jumlahSesi());
    }

    @Test
    public void kapanPembaruanDitawarkan() {
        long kini = 1_000_000_000_000L, jam = 3600000L;
        assertFalse("sama", PembaruanPlugin.perluTampil(12, 12, 0, 0, kini, false));
        assertFalse("lebih lama", PembaruanPlugin.perluTampil(11, 12, 0, 0, kini, true));
        assertTrue("baru", PembaruanPlugin.perluTampil(13, 12, 0, 0, kini, false));
        assertFalse("baru saja memilih Nanti", PembaruanPlugin.perluTampil(13, 12, 13, kini - jam, kini, false));
        assertTrue("sehari sesudah Nanti", PembaruanPlugin.perluTampil(13, 12, 13, kini - 24 * jam, kini, false));
        assertTrue("ada yang lebih baru lagi", PembaruanPlugin.perluTampil(14, 12, 13, kini - jam, kini, false));
        assertTrue("melanjutkan sesudah izin", PembaruanPlugin.perluTampil(13, 12, 13, kini - jam, kini, true));
    }
}
