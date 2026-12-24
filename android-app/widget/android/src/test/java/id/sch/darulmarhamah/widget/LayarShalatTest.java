package id.sch.darulmarhamah.widget;

import static org.junit.Assert.assertEquals;
import static org.junit.Assert.assertFalse;
import static org.junit.Assert.assertTrue;
import static org.robolectric.Shadows.shadowOf;

import android.app.AlarmManager;
import android.app.Application;
import android.app.Notification;
import android.app.NotificationManager;
import android.content.Intent;
import android.graphics.Bitmap;
import android.graphics.Canvas;
import android.hardware.Sensor;
import android.hardware.SensorManager;
import android.view.View;
import android.view.ViewGroup;
import android.widget.TextView;
import java.io.File;
import java.io.FileOutputStream;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.ZoneOffset;
import java.util.Arrays;
import java.util.Collections;
import java.util.List;
import org.junit.After;
import org.junit.Before;
import org.junit.Test;
import org.junit.runner.RunWith;
import org.robolectric.Robolectric;
import org.robolectric.RobolectricTestRunner;
import org.robolectric.RuntimeEnvironment;
import org.robolectric.android.controller.ActivityController;
import org.robolectric.annotation.Config;
import org.robolectric.annotation.GraphicsMode;
import org.robolectric.shadows.ShadowSensor;

/** Layar yang terbuka saat widget diketuk. Isi GAMBAR_WIDGET=/folder untuk menyimpan gambarnya. */
@RunWith(RobolectricTestRunner.class)
@Config(sdk = 34, qualifiers = "w360dp-h780dp-xxhdpi")
@GraphicsMode(GraphicsMode.Mode.NATIVE)
public class LayarShalatTest {
    private static final long MENIT = 60000L;
    private Application c;

    @Before
    public void siapkan() {
        c = RuntimeEnvironment.getApplication();
        c.getApplicationInfo().flags |= android.content.pm.ApplicationInfo.FLAG_SUPPORTS_RTL;
        org.robolectric.shadows.ShadowAlarmManager.setCanScheduleExactAlarms(true);
    }

    @After
    public void kembalikanJam() {
        LayarShalat.jam = System::currentTimeMillis;
    }

    private static void jamHp(String saat) {
        LayarShalat.jam = () -> wita(saat);
    }

    private static long wita(String saat) {
        return LocalDateTime.parse(saat).toInstant(ZoneOffset.ofHours(8)).toEpochMilli();
    }

    // ---------- Kiblat ----------

    @Test
    public void arahKiblat() {
        assertEquals(292.5, Kiblat.arah(-5.1304, 119.4197), 0.3); // Makassar
        assertEquals(295.1, Kiblat.arah(-6.1701, 106.8310), 0.3); // Jakarta
        assertEquals(119.0, Kiblat.arah(51.5074, -0.1278), 0.3); // London
        assertEquals(58.5, Kiblat.arah(40.7128, -74.0060), 0.3); // New York
        for (Kota k : Kota.DAFTAR) {
            double a = Kiblat.arah(k.lintang, k.bujur);
            assertTrue(k + " " + a, a > 285 && a < 300);
        }
    }

    @Test
    public void selisihMelewatiUtara() {
        assertEquals(20, Kiblat.selisih(350, 10), 1e-9);
        assertEquals(-20, Kiblat.selisih(10, 350), 1e-9);
        assertEquals(-68, Kiblat.selisih(360, 292), 1e-9);
    }

    /** Matriks HP yang menghadap {@code arah} dan ditegakkan {@code tegak} derajat dari mendatar. */
    private static float[] matriks(double arah, double tegak) {
        double a = Math.toRadians(arah), t = Math.toRadians(tegak);
        double[] kanan = {Math.cos(a), -Math.sin(a), 0};
        double[] atas = {Math.sin(a) * Math.cos(t), Math.cos(a) * Math.cos(t), Math.sin(t)};
        double[] depan = {-Math.sin(a) * Math.sin(t), -Math.cos(a) * Math.sin(t), Math.cos(t)};
        float[] r = new float[9];
        for (int i = 0; i < 3; i++) {
            r[i * 3] = (float) kanan[i];
            r[i * 3 + 1] = (float) atas[i];
            r[i * 3 + 2] = (float) depan[i];
        }
        return r;
    }

    @Test
    public void hadapSamaSaatMendatarMiringDanTegak() {
        for (double arah : new double[] {0, 45, 178, 292, 359}) {
            for (double tegak : new double[] {-20, 0, 30, 60, 90}) {
                double[] h = Kiblat.hadap(matriks(arah, tegak));
                assertEquals(arah + " " + tegak, 0, Kiblat.selisih(arah, Kiblat.sudut(h[0], h[1])), 0.01);
            }
        }
    }

    // ---------- Kota lain ----------

    private static String[] jam(int nomor, String tanggal) {
        KotaLain k = KotaLain.daftar(Collections.emptySet()).get(nomor);
        int[] w = k.waktu(LocalDate.parse(tanggal).toEpochDay(), Aturan.BAWAAN);
        String[] j = new String[6];
        for (int i = 0; i < 6; i++) j[i] = WaktuShalat.jam(w[i]);
        return j;
    }

    private static void dekat(String benar, String hasil) {
        assertEquals(benar + " / " + hasil, menit(benar), menit(hasil), 2);
    }

    private static int menit(String j) {
        return Integer.parseInt(j.substring(0, 2)) * 60 + Integer.parseInt(j.substring(3));
    }

    /** Dibandingkan dengan aplikasi lain dan jadwal setempat pada 24 Desember 2026. */
    @Test
    public void waktuTigaKotaSuci() {
        String[] makkah = jam(0, "2026-12-24"), madinah = jam(1, "2026-12-24"), quds = jam(2, "2026-12-24");
        dekat("17:45", makkah[WaktuShalat.MAGHRIB]);
        assertEquals(90, menit(makkah[WaktuShalat.ISYA]) - menit(makkah[WaktuShalat.MAGHRIB]));
        dekat("17:40", madinah[WaktuShalat.MAGHRIB]);
        dekat("05:09", quds[WaktuShalat.SUBUH]);
        dekat("11:39", quds[WaktuShalat.DZUHUR]);
        dekat("14:22", quds[WaktuShalat.ASHAR]);
        dekat("16:46", quds[WaktuShalat.MAGHRIB]);
        dekat("18:07", quds[WaktuShalat.ISYA]);
        // Ramadan: Isya 120 menit setelah Maghrib. Musim panas: jam Al-Quds maju satu jam.
        String[] ramadan = jam(0, "2027-02-20");
        assertEquals(120, menit(ramadan[WaktuShalat.ISYA]) - menit(ramadan[WaktuShalat.MAGHRIB]));
        dekat("12:41", jam(2, "2027-07-01")[WaktuShalat.DZUHUR]);
    }

    @Test
    public void shalatBerikutnyaDiKotaLain() {
        long kini = wita("2026-12-24T21:45:53");
        List<KotaLain> d = KotaLain.daftar(Collections.singleton("Jakarta"));
        assertEquals(4, d.size());
        KotaLain makkah = d.get(0);
        assertEquals(16 * 60 + 45, makkah.menit(kini));
        long[] b = makkah.berikut(kini, Aturan.BAWAAN);
        assertEquals(WaktuShalat.MAGHRIB, b[1]);
        assertEquals(59, (b[0] - kini) / MENIT, 2);
        assertEquals(20 * 60 + 45, d.get(3).menit(kini));
        assertEquals(WaktuShalat.SUBUH, d.get(3).berikut(kini, Aturan.BAWAAN)[1]);
        long musimPanas = wita("2027-07-01T12:00:00"); // 07.00 di Al-Quds
        KotaLain quds = d.get(2);
        assertEquals(7 * 60, quds.menit(musimPanas));
        b = quds.berikut(musimPanas, Aturan.BAWAAN);
        assertEquals(b[2] - 7 * 60, (b[0] - musimPanas) / MENIT);
    }

    // ---------- Pengingat ----------

    private long saat(String tanggal, int shalat, int menit) {
        Setelan s = Setelan.baca(c);
        long h = LocalDate.parse(tanggal).toEpochDay();
        return h * 86400000L - s.kota.zona * 3600000L + (Keadaan.hitung(h, s)[shalat] + menit) * MENIT;
    }

    @Test
    public void pengingatBerikutnya() {
        Setelan s = Setelan.baca(c);
        List<Pengingat> d = Arrays.asList(new Pengingat(WaktuShalat.SUBUH, -60, "Tahajud"), new Pengingat(WaktuShalat.ASHAR, 10, ""));
        long a = Pengingat.berikut(wita("2026-12-24T12:00:00"), s, d);
        assertEquals(saat("2026-12-24", WaktuShalat.ASHAR, 10), a);
        long b = Pengingat.berikut(a, s, d);
        assertEquals(saat("2026-12-25", WaktuShalat.SUBUH, -60), b);
        assertEquals("Tahajud", Pengingat.pada(b, s, d).get(0).catatan);
        assertEquals(1, Pengingat.pada(b, s, d).size());
        assertEquals(-1, Pengingat.berikut(a, s, Collections.emptyList()));
        // Dua jam sesudah Isya tetap ditemukan walau sudah dekat tengah malam.
        assertEquals(saat("2026-12-24", WaktuShalat.ISYA, 120),
            Pengingat.berikut(wita("2026-12-24T21:00:00"), s, Arrays.asList(new Pengingat(WaktuShalat.ISYA, 120, ""))));
    }

    @Test
    public void pengingatMunculSekali() {
        // Pengingat dibuat supaya jatuh pada menit ini.
        Setelan s = Setelan.baca(c);
        long kini = System.currentTimeMillis(), hari = Math.floorDiv(kini + s.kota.zona * 3600000L, 86400000L);
        int menitKini = (int) (Math.floorMod(kini + s.kota.zona * 3600000L, 86400000L) / MENIT);
        Pengingat p = new Pengingat(WaktuShalat.DZUHUR, menitKini - Keadaan.hitung(hari, s)[WaktuShalat.DZUHUR], "Bersiap");
        Pengingat.simpan(c, Collections.singletonList(p));
        assertTrue(shadowOf(c.getSystemService(AlarmManager.class)).getScheduledAlarms().size() > 0);
        Intent i = new Intent(c, PenerimaPengingat.class).putExtra(Pengingat.SAAT, p.saat(hari, Keadaan.hitung(hari, s), s));
        NotificationManager m = c.getSystemService(NotificationManager.class);
        new PenerimaPengingat().onReceive(c, i);
        Notification n = shadowOf(m).getAllNotifications().get(0);
        assertEquals("Bersiap", n.extras.getCharSequence(Notification.EXTRA_TITLE).toString());
        m.cancelAll();
        new PenerimaPengingat().onReceive(c, i);
        assertEquals(0, shadowOf(m).size());
        Pengingat.simpan(c, Collections.emptyList());
        assertEquals(0, shadowOf(c.getSystemService(AlarmManager.class)).getScheduledAlarms().size());
    }

    // ---------- Layar ----------

    @Test
    public void ketukWidgetMembukaLayar() {
        View v = Tampilan.besar(c, new Keadaan(System.currentTimeMillis(), Setelan.baca(c)), 200).apply(c, new android.widget.FrameLayout(c));
        v.findViewById(R.id.ws_akar).performClick();
        assertEquals(LayarShalat.class.getName(), shadowOf(c).getNextStartedActivity().getComponent().getClassName());
    }

    private void gambar(LayarShalat a, String nama) throws Exception {
        View v = ((ViewGroup) a.findViewById(android.R.id.content)).getChildAt(0);
        float d = a.getResources().getDisplayMetrics().density;
        int w = Math.round(a.getResources().getConfiguration().screenWidthDp * d), h = Math.round(a.getResources().getConfiguration().screenHeightDp * d);
        v.measure(View.MeasureSpec.makeMeasureSpec(w, View.MeasureSpec.EXACTLY), View.MeasureSpec.makeMeasureSpec(h, View.MeasureSpec.EXACTLY));
        v.layout(0, 0, w, h);
        periksa(v);
        String folder = System.getProperty("gambar.widget", "");
        if (folder.isEmpty()) return;
        Bitmap b = Bitmap.createBitmap(w, h, Bitmap.Config.ARGB_8888);
        Canvas k = new Canvas(b);
        android.graphics.drawable.Drawable latar = a.getDrawable(R.drawable.ly_latar);
        latar.setBounds(0, 0, w, h);
        latar.draw(k);
        v.draw(k);
        try (FileOutputStream f = new FileOutputStream(new File(folder, nama + ".png"))) {
            b.compress(Bitmap.CompressFormat.PNG, 100, f);
        }
    }

    private void periksa(View v) {
        if (v.getVisibility() != View.VISIBLE) return;
        if (v instanceof TextView && ((TextView) v).getLayout() != null) {
            TextView t = (TextView) v;
            assertTrue("tinggi kurang: " + t.getText(), t.getHeight() >= t.getLayout().getHeight());
            if (t.getMaxLines() == 1) assertTrue("terpotong: " + t.getText(), t.getLayout().getLineWidth(0) <= t.getWidth() - t.getPaddingLeft() - t.getPaddingRight() + 1);
        }
        if (v instanceof ViewGroup) for (int i = 0; i < ((ViewGroup) v).getChildCount(); i++) periksa(((ViewGroup) v).getChildAt(i));
    }

    private void tambahSensor() {
        SensorManager m = c.getSystemService(SensorManager.class);
        shadowOf(m).addSensor(ShadowSensor.newInstance(Sensor.TYPE_MAGNETIC_FIELD));
        shadowOf(m).addSensor(ShadowSensor.newInstance(Sensor.TYPE_ROTATION_VECTOR));
    }

    private static BagianKiblat kiblat(LayarShalat a) {
        LayarShalat.Bagian[] b = org.robolectric.util.ReflectionHelpers.getField(a, "bagian");
        return (BagianKiblat) b[LayarShalat.KIBLAT];
    }

    private LayarShalat buka(int tab) {
        return Robolectric.buildActivity(LayarShalat.class, new Intent().putExtra(LayarShalat.TAB, tab)).setup().get();
    }

    private void semuaTab(String awalan) throws Exception {
        jamHp("2026-12-24T16:46:13");
        tambahSensor();
        gambar(buka(LayarShalat.JAM), awalan + "1-jam");
        gambar(buka(LayarShalat.JADWAL), awalan + "2-jadwal");
        jamHp("2026-12-24T14:20:13");
        gambar(buka(LayarShalat.JAM), awalan + "1-jam-siang");
        gambar(buka(LayarShalat.JADWAL), awalan + "2-jadwal-siang");
        jamHp("2026-12-24T16:46:13");
        gambar(buka(LayarShalat.PENGINGAT), awalan + "3-pengingat-kosong");
        Pengingat.simpan(c, Arrays.asList(new Pengingat(WaktuShalat.SUBUH, -60, Bahasa.dari(c).arab ? "التهجد" : "Tahajud"),
            new Pengingat(WaktuShalat.DZUHUR, -10, ""), new Pengingat(WaktuShalat.MAGHRIB, 15, "")));
        gambar(buka(LayarShalat.PENGINGAT), awalan + "3-pengingat");
        KotaLain.simpan(c, Collections.singleton("Jakarta"));
        LayarShalat kota = buka(LayarShalat.KOTA);
        ((ViewGroup) kota.findViewById(R.id.ly_daftar)).getChildAt(0).performClick();
        gambar(kota, awalan + "4-kota");
        LayarShalat a = buka(LayarShalat.KIBLAT);
        kiblat(a).aturMutu(SensorManager.SENSOR_STATUS_ACCURACY_HIGH, 42);
        kiblat(a).tampilkan(247);
        gambar(a, awalan + "5-kiblat");
        kiblat(a).tampilkan(292);
        gambar(a, awalan + "5-kiblat-tepat");
    }

    @Test
    public void tabBahasaIndonesia() throws Exception {
        semuaTab("layar-");
    }

    @Test
    @Config(qualifiers = "ar-rEG-ldrtl-w360dp-h780dp-xxhdpi")
    public void tabBahasaArab() throws Exception {
        semuaTab("layar-arab-");
    }

    /** HP kecil dengan huruf besar. */
    @Test
    @Config(qualifiers = "w320dp-h568dp-xhdpi", fontScale = 1.3f)
    public void tabHpKecil() throws Exception {
        semuaTab("layar-kecil-");
    }

    @Test
    public void jadwalDigeserHari() {
        jamHp("2026-12-24T21:46:13");
        LayarShalat a = buka(LayarShalat.JADWAL);
        assertEquals("Kamis, 24 Desember 2026", teks(a, R.id.ly_masehi));
        // Isya sudah lewat; Subuh berikutnya baru ada di halaman besok.
        ViewGroup baris = a.findViewById(R.id.ly_daftar);
        assertTrue(teks(baris.getChildAt(6), R.id.ly_hitung_baris).contains("+02:"));
        a.findViewById(R.id.ly_berikutnya).performClick();
        assertEquals("Jumat, 25 Desember 2026", teks(a, R.id.ly_masehi));
        assertTrue(teks(baris.getChildAt(0), R.id.ly_hitung_baris).contains("−06:"));
        assertEquals("", teks(baris.getChildAt(6), R.id.ly_hitung_baris));
        a.findViewById(R.id.ly_hari_ini).performClick();
        assertEquals("Kamis, 24 Desember 2026", teks(a, R.id.ly_masehi));
    }

    private static String teks(android.app.Activity a, int id) {
        return ((TextView) a.findViewById(id)).getText().toString();
    }

    private static String teks(View v, int id) {
        return ((TextView) v.findViewById(id)).getText().toString();
    }

    @Test
    public void kiblatMengarahkanDanMemperingatkan() {
        LayarShalat tanpa = buka(LayarShalat.KIBLAT);
        assertEquals(c.getString(R.string.ly_tanpa_kompas), teks(tanpa, R.id.ly_petunjuk));
        assertEquals(View.GONE, tanpa.findViewById(R.id.ly_baris_akurasi).getVisibility());

        tambahSensor();
        ActivityController<LayarShalat> p = Robolectric.buildActivity(LayarShalat.class, new Intent().putExtra(LayarShalat.TAB, LayarShalat.KIBLAT)).setup();
        LayarShalat a = p.get();
        SensorManager m = c.getSystemService(SensorManager.class);
        assertTrue(shadowOf(m).hasListener(kiblat(a)));
        BagianKiblat k = kiblat(a);
        k.aturMutu(SensorManager.SENSOR_STATUS_ACCURACY_HIGH, 42);
        k.tampilkan(247);
        assertTrue(teks(a, R.id.ly_petunjuk), teks(a, R.id.ly_petunjuk).startsWith("Putar ke kanan \u206645°"));
        k.tampilkan(310);
        assertTrue(teks(a, R.id.ly_petunjuk).startsWith("Putar ke kiri \u206618°"));
        k.tampilkan(292.4);
        assertEquals(c.getString(R.string.ly_menghadap), teks(a, R.id.ly_petunjuk));
        k.aturMutu(SensorManager.SENSOR_STATUS_ACCURACY_LOW, 42);
        k.tampilkan(292.4);
        assertEquals(c.getString(R.string.ly_kira_kira), teks(a, R.id.ly_petunjuk));
        k.aturMutu(SensorManager.SENSOR_STATUS_ACCURACY_HIGH, 120);
        k.tampilkan(292.4);
        assertEquals(c.getString(R.string.ly_ada_logam), teks(a, R.id.ly_akurasi));
        p.pause().stop();
        assertFalse(shadowOf(m).hasListener(k)); // sensor mati saat layar ditutup
    }
}
