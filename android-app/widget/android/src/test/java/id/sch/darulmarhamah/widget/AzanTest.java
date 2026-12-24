package id.sch.darulmarhamah.widget;

import static org.junit.Assert.assertArrayEquals;
import static org.junit.Assert.assertEquals;
import static org.junit.Assert.assertFalse;
import static org.junit.Assert.assertNotNull;
import static org.junit.Assert.assertNull;
import static org.junit.Assert.assertTrue;
import static org.robolectric.Shadows.shadowOf;

import android.app.AlarmManager;
import android.app.Application;
import android.app.Notification;
import android.app.NotificationManager;
import android.content.Intent;
import android.media.AudioManager;
import android.view.View;
import android.view.ViewGroup;
import android.widget.CompoundButton;
import org.junit.Before;
import org.junit.Test;
import org.junit.runner.RunWith;
import org.robolectric.Robolectric;
import org.robolectric.RobolectricTestRunner;
import org.robolectric.RuntimeEnvironment;
import org.robolectric.android.controller.ActivityController;
import org.robolectric.annotation.Config;

@RunWith(RobolectricTestRunner.class)
@Config(sdk = 34, qualifiers = "w411dp-h891dp-xxhdpi")
public class AzanTest {
    private static final long HARI = 20811, MENIT = 60000L; // 24-12-2026
    private Application c;
    private Setelan s;
    private Azan a;
    private int[] w;

    @Before
    public void siapkan() {
        c = RuntimeEnvironment.getApplication();
        org.robolectric.shadows.ShadowAlarmManager.setCanScheduleExactAlarms(true); // seperti izin USE_EXACT_ALARM di HP
        s = Setelan.baca(c);
        a = new Azan();
        a.aktif = true;
        w = Keadaan.hitung(HARI, s);
    }

    private long saat(int shalat) {
        return HARI * 86400000L - s.kota.zona * 3600000L + w[shalat] * MENIT;
    }

    @Test
    public void urutanSehari() {
        long kini = saat(WaktuShalat.SUBUH) - 30 * MENIT, terakhir = 0;
        for (int i : new int[] {0, 2, 3, 4, 5}) {
            long[] b = Azan.berikut(kini, terakhir, s, a);
            assertArrayEquals(new long[] {saat(i), i}, b);
            kini = b[0] + 50; // sesaat setelah alarm dibunyikan
            terakhir = b[0];
        }
        long[] besok = Azan.berikut(kini, terakhir, s, a);
        assertEquals(WaktuShalat.SUBUH, besok[1]);
        assertEquals(HARI * 86400000L + 86400000L - s.kota.zona * 3600000L + Keadaan.hitung(HARI + 1, s)[0] * MENIT, besok[0]);
    }

    @Test
    public void alarmYangBaruLewatTidakHilang() {
        long ashar = saat(WaktuShalat.ASHAR);
        // Widget diperbarui pada detik yang sama, sebelum alarm azan sempat diterima.
        assertEquals(ashar, Azan.berikut(ashar + 40, saat(WaktuShalat.DZUHUR), s, a)[0]);
        assertEquals(WaktuShalat.MAGHRIB, Azan.berikut(ashar + 3 * MENIT, saat(WaktuShalat.DZUHUR), s, a)[1]);
        // Jadwal bergeser satu menit sesudah azan: tidak berulang.
        s.geserMenit[WaktuShalat.ASHAR] = 1;
        assertEquals(WaktuShalat.MAGHRIB, Azan.berikut(ashar + 40, ashar, s, a)[1]);
    }

    @Test
    public void koreksiDanLoncengDiikuti() {
        a.shalat[WaktuShalat.ASHAR] = false;
        s.geserMenit[WaktuShalat.MAGHRIB] = 3;
        long[] b = Azan.berikut(saat(WaktuShalat.DZUHUR) + 30 * MENIT, 0, s, a);
        assertArrayEquals(new long[] {saat(WaktuShalat.MAGHRIB) + 3 * MENIT, WaktuShalat.MAGHRIB}, b);
        java.util.Arrays.fill(a.shalat, false);
        assertNull(Azan.berikut(b[0], 0, s, a));
        a.aktif = false;
        assertNull(Azan.berikut(b[0], 0, s, a));
    }

    @Test
    public void jamDimundurkanTidakMenghentikanAzan() {
        assertEquals(saat(WaktuShalat.ASHAR), Azan.berikut(saat(WaktuShalat.DZUHUR) + 30 * MENIT, saat(WaktuShalat.ISYA), s, a)[0]);
    }

    private void terima(int shalat, long saat) {
        new PenerimaAzan().onReceive(c, new Intent(c, PenerimaAzan.class).putExtra(Azan.SHALAT, shalat).putExtra(Azan.SAAT, saat));
    }

    private Intent layanan() {
        return shadowOf(c).getNextStartedService();
    }

    @Test
    public void membunyikanSekaliDanMenjadwalkanBerikutnya() {
        a.suara[Azan.SUBUH] = Azan.MADINAH;
        a.simpan(c);
        long kini = System.currentTimeMillis();
        terima(WaktuShalat.SUBUH, kini);
        assertEquals(Azan.MADINAH, layanan().getStringExtra(Azan.SUARA));
        assertNotNull(c.getSystemService(AlarmManager.class).getNextAlarmClock());
        terima(WaktuShalat.SUBUH, kini);
        assertNull(layanan());
        // HP mati saat waktunya masuk, alarm datang terlambat.
        terima(WaktuShalat.DZUHUR, kini - 20 * MENIT);
        assertNull(layanan());
    }

    @Test
    public void hpSenyapHanyaMemberiTahu() {
        a.simpan(c);
        AudioManager m = c.getSystemService(AudioManager.class);
        m.setRingerMode(AudioManager.RINGER_MODE_VIBRATE);
        long kini = System.currentTimeMillis();
        terima(WaktuShalat.DZUHUR, kini);
        assertNull(layanan());
        Notification n = shadowOf(c.getSystemService(NotificationManager.class)).getAllNotifications().get(0);
        assertEquals("Waktu Dzuhur telah masuk", n.extras.getString(Notification.EXTRA_TITLE));
        a.subuhSaatSenyap = true;
        a.simpan(c);
        terima(WaktuShalat.ASHAR, kini - 1);
        assertNull(layanan());
        terima(WaktuShalat.SUBUH, kini - 2);
        assertNotNull(layanan());
        m.setMode(AudioManager.MODE_IN_COMMUNICATION); // sedang menelepon
        terima(WaktuShalat.SUBUH, kini - 3);
        assertNull(layanan());
    }

    @Test
    public void pengaturanMenyimpanPilihan() {
        ActivityController<PengaturanWidget> p = Robolectric.buildActivity(PengaturanWidget.class).setup();
        PengaturanWidget l = p.get();
        assertEquals(View.GONE, l.findViewById(R.id.az_isi).getVisibility());
        ((CompoundButton) l.findViewById(R.id.az_aktif)).setChecked(true);
        assertEquals(View.VISIBLE, l.findViewById(R.id.az_isi).getVisibility());
        ((ViewGroup) l.findViewById(R.id.az_suara_umum)).getChildAt(1).findViewById(R.id.az_pilih).performClick();
        ((ViewGroup) l.findViewById(R.id.ws_baris_waktu)).getChildAt(3).findViewById(R.id.ws_lonceng).performClick();
        p.recreate(); // layar diputar
        p.get().findViewById(R.id.ws_simpan).performClick();
        Azan b = Azan.baca(c);
        assertTrue(b.aktif);
        assertEquals(Azan.MADINAH, b.suara[Azan.UMUM]);
        assertEquals(Azan.MAKKAH, b.suara[Azan.SUBUH]);
        assertFalse(b.shalat[WaktuShalat.ASHAR]);
        assertTrue(b.shalat[WaktuShalat.MAGHRIB]);
        assertNotNull(shadowOf(c.getSystemService(AlarmManager.class)).getNextScheduledAlarm());
    }

    @Test
    public void merekYangPerluMulaiOtomatis() {
        assertTrue(BagianAzan.perluMulaiOtomatis("vivo"));
        assertTrue(BagianAzan.perluMulaiOtomatis("Xiaomi"));
        assertFalse(BagianAzan.perluMulaiOtomatis("samsung"));
    }
}
