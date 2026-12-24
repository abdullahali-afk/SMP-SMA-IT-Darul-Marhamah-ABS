package id.sch.darulmarhamah.widget;

import static org.junit.Assert.assertEquals;
import static org.junit.Assert.assertNotNull;
import static org.junit.Assert.assertNull;
import static org.junit.Assert.assertThrows;
import static org.junit.Assert.assertTrue;

import android.app.job.JobScheduler;
import android.content.Context;
import java.io.IOException;
import okhttp3.mockwebserver.MockResponse;
import okhttp3.mockwebserver.MockWebServer;
import org.junit.After;
import org.junit.Before;
import org.junit.Test;
import org.junit.runner.RunWith;
import org.robolectric.RobolectricTestRunner;
import org.robolectric.RuntimeEnvironment;
import org.robolectric.annotation.Config;

@RunWith(RobolectricTestRunner.class)
@Config(sdk = 34)
public class PembaruJadwalTest {
    private final Context c = RuntimeEnvironment.getApplication();
    private final MockWebServer situs = new MockWebServer();
    private String alamat;
    private String cfg;

    @Before
    public void mulai() throws IOException {
        situs.start();
        alamat = situs.url("/").toString();
        cfg = WaktuShalatTest.berkas("dewan-syariah-cfg.txt");
    }

    @After
    public void selesai() throws IOException {
        situs.shutdown();
    }

    @Test
    public void aturanBaruDisimpanLaluHanyaDicek() throws Exception {
        situs.enqueue(new MockResponse().setHeader("ETag", "\"a1\"").setBody("<html>" + cfg.replace("17.5", "18") + "</html>"));
        situs.enqueue(new MockResponse().setResponseCode(304));
        PembaruJadwal.periksa(c, alamat);
        assertEquals(18, Setelan.baca(c).aturan.sudutSubuh, 0);
        assertNull(situs.takeRequest().getHeader("If-None-Match"));
        PembaruJadwal.periksa(c, alamat);
        assertEquals("\"a1\"", situs.takeRequest().getHeader("If-None-Match"));
        assertEquals(18, Setelan.baca(c).aturan.sudutSubuh, 0);
    }

    @Test
    public void gangguanSitusTidakMengubahJadwal() {
        situs.enqueue(new MockResponse().setResponseCode(503));
        assertThrows(IOException.class, () -> PembaruJadwal.periksa(c, alamat));
        assertEquals(0, Setelan.terakhirDicek(c));
        assertEquals(17.5, Setelan.baca(c).aturan.sudutSubuh, 0);
    }

    @Test
    public void halamanTakDikenalTidakMengubahJadwal() throws Exception {
        situs.enqueue(new MockResponse().setBody("<html>Tampilan baru</html>"));
        PembaruJadwal.periksa(c, alamat);
        assertTrue(Setelan.terakhirDicek(c) > 0);
        assertEquals(17.5, Setelan.baca(c).aturan.sudutSubuh, 0);
    }

    @Test
    public void koreksiPenggunaTetapSaatAturanBerubah() throws Exception {
        Setelan s = Setelan.baca(c);
        s.geserHari = 1;
        s.geserMenit[WaktuShalat.ASHAR] = 2;
        s.simpan(c);
        situs.enqueue(new MockResponse().setBody(cfg.replace("asar:0", "asar:1")));
        PembaruJadwal.periksa(c, alamat);
        Setelan t = Setelan.baca(c);
        assertEquals(1, t.aturan.ihtiyat[WaktuShalat.ASHAR]);
        assertEquals(1, t.geserHari);
        assertEquals(2, t.geserMenit[WaktuShalat.ASHAR]);
    }

    @Test
    public void dicekPalingBanyakSekaliSehari() {
        JobScheduler j = c.getSystemService(JobScheduler.class);
        Setelan.sudahDicek(c);
        PembaruJadwal.jadwalkanBilaPerlu(c);
        assertTrue(j.getAllPendingJobs().isEmpty());
        c.getSharedPreferences("widget_waktu_shalat", Context.MODE_PRIVATE).edit().clear().commit();
        PembaruJadwal.jadwalkanBilaPerlu(c);
        assertNotNull(j.getAllPendingJobs().get(0));
    }
}
