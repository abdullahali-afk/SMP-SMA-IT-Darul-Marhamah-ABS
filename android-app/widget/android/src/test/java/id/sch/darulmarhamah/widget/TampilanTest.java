package id.sch.darulmarhamah.widget;

import static org.junit.Assert.assertEquals;
import static org.junit.Assert.assertTrue;

import android.content.Context;
import android.graphics.Bitmap;
import android.graphics.Canvas;
import android.view.View;
import android.view.ViewGroup;
import android.widget.FrameLayout;
import android.widget.TextView;
import java.io.File;
import java.io.FileOutputStream;
import java.time.LocalDateTime;
import java.time.ZoneOffset;
import org.junit.Before;
import org.junit.Test;
import org.junit.runner.RunWith;
import org.robolectric.Robolectric;
import org.robolectric.RobolectricTestRunner;
import org.robolectric.RuntimeEnvironment;
import org.robolectric.android.controller.ActivityController;
import org.robolectric.annotation.Config;
import org.robolectric.annotation.GraphicsMode;

/** Menggambar widget sungguhan. Isi GAMBAR_WIDGET=/folder untuk menyimpan hasilnya sebagai PNG. */
@RunWith(RobolectricTestRunner.class)
@Config(sdk = 34, qualifiers = "w411dp-h891dp-xxhdpi")
@GraphicsMode(GraphicsMode.Mode.NATIVE)
public class TampilanTest {
    private Context c;

    @Before
    public void siapkan() {
        c = RuntimeEnvironment.getApplication();
    }

    private Keadaan pada(String wita) {
        long ms = LocalDateTime.parse(wita).toInstant(ZoneOffset.ofHours(8)).toEpochMilli();
        return new Keadaan(ms, Setelan.baca(c));
    }

    private void gambar(View v, int lebar, int tinggi, String nama) throws Exception {
        float d = c.getResources().getDisplayMetrics().density;
        int w = Math.round(lebar * d), h = Math.round(tinggi * d);
        v.measure(View.MeasureSpec.makeMeasureSpec(w, View.MeasureSpec.EXACTLY),
            View.MeasureSpec.makeMeasureSpec(h, View.MeasureSpec.EXACTLY));
        v.layout(0, 0, w, h);
        periksaTidakTerpotong(v);
        String folder = System.getProperty("gambar.widget", "");
        if (folder.isEmpty()) return;
        Bitmap b = Bitmap.createBitmap(w, h, Bitmap.Config.ARGB_8888);
        v.draw(new Canvas(b));
        try (FileOutputStream f = new FileOutputStream(new File(folder, nama + ".png"))) {
            b.compress(Bitmap.CompressFormat.PNG, 100, f);
        }
    }

    private void periksaTidakTerpotong(View v) {
        if (v.getVisibility() != View.VISIBLE) return;
        if (v instanceof TextView && ((TextView) v).getLayout() != null) {
            TextView t = (TextView) v;
            int ruang = t.getWidth() - t.getPaddingLeft() - t.getPaddingRight();
            assertTrue("terpotong: " + t.getText(), t.getLayout().getLineWidth(0) <= ruang + 1);
            assertEquals("terpotong: " + t.getText(), 0, t.getLayout().getEllipsisCount(0));
            if (t.getMaxLines() == 1) assertEquals("lebih dari satu baris: " + t.getText(), 1, t.getLayout().getLineCount());
            assertTrue("tinggi kurang: " + t.getText(), t.getHeight() >= t.getLayout().getHeight());
        }
        if (v instanceof ViewGroup) {
            ViewGroup g = (ViewGroup) v;
            for (int i = 0; i < g.getChildCount(); i++) periksaTidakTerpotong(g.getChildAt(i));
        }
    }

    /** Seperti HP berbahasa Arab: susunan dari kanan, tulisan Arab, angka ٠١٢. */
    @Test
    @Config(qualifiers = "ar-rEG-ldrtl-w360dp-h800dp-xhdpi")
    public void widgetBahasaArab() throws Exception {
        assertEquals(View.LAYOUT_DIRECTION_RTL, c.getResources().getConfiguration().getLayoutDirection());
        c.getApplicationInfo().flags |= android.content.pm.ApplicationInfo.FLAG_SUPPORTS_RTL;
        Keadaan k = pada("2026-12-24T21:20:13");
        assertEquals("١٥ رجب ١٤٤٨ هـ", k.bahasa.tanggal(k.hijriah));
        assertEquals("الخميس، ٢٤ ديسمبر ٢٠٢٦ م", k.masehi);
        FrameLayout induk = new FrameLayout(c);
        gambar(Tampilan.besar(c, k, 188).apply(c, induk), 330, 188, "arab-foto");
        gambar(Tampilan.besar(c, k, 200).apply(c, induk), 360, 200, "arab-besar");
        gambar(Tampilan.besar(c, pada("2026-11-24T13:00:00"), 135).apply(c, induk), 300, 135, "arab-pendek");
        String[] saat = {"03:00:00", "09:00:00", "13:00:00", "16:00:00", "18:30:00"};
        for (int i = 0; i < saat.length; i++) {
            Keadaan lain = pada("2026-12-22T" + saat[i]);
            gambar(Tampilan.besar(c, lain, 184).apply(c, induk), 320, 184, "arab-saat-" + i);
        }
        gambar(Tampilan.kecil(c, k, 180).apply(c, new FrameLayout(c)), 165, 180, "arab-kecil");
        gambar(Tampilan.kecil(c, k, 140).apply(c, new FrameLayout(c)), 140, 140, "arab-kecil-pendek");
        View atur = ((ViewGroup) Robolectric.buildActivity(PengaturanWidget.class).setup().get()
            .findViewById(android.R.id.content)).getChildAt(0);
        gambar(atur, 360, 760, "arab-pengaturan");
        gambar(pengaturanAzan(), 360, 1420, "arab-pengaturan-azan");
    }

    /** Layar pengaturan dengan azan menyala, digambar utuh tanpa digulir. */
    private View pengaturanAzan() {
        org.robolectric.util.ReflectionHelpers.setStaticField(android.os.Build.class, "MANUFACTURER", "vivo");
        android.app.Activity a = Robolectric.buildActivity(PengaturanWidget.class,
            new android.content.Intent().putExtra("nyalakan_azan", true)).setup().get();
        return ((ViewGroup) a.findViewById(android.R.id.content)).getChildAt(0);
    }

    @Test
    public void pengaturanAzanTampil() throws Exception {
        gambar(pengaturanAzan(), 360, 1420, "pengaturan-azan");
    }

    @Test
    public void widgetBesar() throws Exception {
        Keadaan k = pada("2026-12-24T13:52:18");
        FrameLayout induk = new FrameLayout(c);
        gambar(Tampilan.besar(c, k, 200).apply(c, induk), 360, 200, "besar");
        gambar(Tampilan.besar(c, k, 170).apply(c, induk), 320, 170, "besar-sedang");
        gambar(Tampilan.besar(c, k, 188).apply(c, induk), 330, 188, "besar-foto");
        gambar(Tampilan.besar(c, k, 135).apply(c, induk), 300, 135, "besar-pendek");
        // Tanggal terpanjang pada lebar tersempit.
        gambar(Tampilan.besar(c, pada("2026-09-23T13:00:00"), 135).apply(c, induk), 300, 135, "besar-tanggal-panjang");
        String[] saat = {"03:00:00", "09:00:00", "16:00:00", "18:30:00", "20:00:00"};
        for (int i = 0; i < saat.length; i++) {
            Keadaan lain = pada("2026-12-25T" + saat[i]);
            gambar(Tampilan.besar(c, lain, 184).apply(c, induk), 320, 184, "besar-saat-" + i);
        }
    }

    @Test
    public void widgetKecil() throws Exception {
        Keadaan k = pada("2026-12-24T18:40:05");
        gambar(Tampilan.kecil(c, k, 180).apply(c, new FrameLayout(c)), 165, 180, "kecil");
        gambar(Tampilan.kecil(c, k, 140).apply(c, new FrameLayout(c)), 140, 140, "kecil-pendek");
    }

    @Test
    public void pengaturanMenggeserDanMenyimpan() throws Exception {
        ActivityController<PengaturanWidget> a = Robolectric.buildActivity(PengaturanWidget.class).setup();
        ViewGroup hari = a.get().findViewById(R.id.ws_baris_hijriah), waktu = a.get().findViewById(R.id.ws_baris_waktu);
        long hariIni = Math.floorDiv(System.currentTimeMillis() + 8 * 3600000L, 86400000L);
        hari.getChildAt(0).findViewById(R.id.ws_kurang).performClick();
        for (int i = 0; i < 3; i++) waktu.getChildAt(3).findViewById(R.id.ws_tambah).performClick();
        waktu.getChildAt(5).findViewById(R.id.ws_kurang).performClick();
        assertEquals(Hijriah.dari(hariIni - 1, Aturan.BAWAAN).toString(), ((TextView) hari.findViewById(R.id.ws_hasil)).getText().toString());
        gambar(((ViewGroup) a.get().findViewById(android.R.id.content)).getChildAt(0), 360, 760, "pengaturan");

        a.get().findViewById(R.id.ws_simpan).performClick();
        Setelan s = Setelan.baca(c);
        assertEquals(-1, s.geserHari);
        assertEquals(3, s.geserMenit[WaktuShalat.ASHAR]);
        assertEquals(-1, s.geserMenit[WaktuShalat.ISYA]);
        assertTrue(a.get().isFinishing());
    }
}
