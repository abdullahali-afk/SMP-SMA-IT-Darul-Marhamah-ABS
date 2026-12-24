package id.sch.darulmarhamah.widget;

import android.app.Activity;
import android.content.Intent;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.view.LayoutInflater;
import android.view.View;
import android.view.ViewGroup;
import android.widget.ImageView;
import android.widget.TextView;
import androidx.core.graphics.Insets;
import androidx.core.view.ViewCompat;
import androidx.core.view.WindowCompat;
import androidx.core.view.WindowInsetsCompat;
import java.util.function.LongSupplier;

/** Layar yang terbuka saat widget diketuk: jam, jadwal, pengingat, kota lain, dan arah kiblat. */
public class LayarShalat extends Activity {
    static final String TAB = "tab";
    static final int JAM = 0, JADWAL = 1, PENGINGAT = 2, KOTA = 3, KIBLAT = 4;
    private static final int[] IKON = {R.drawable.ly_jam, R.drawable.ly_jadwal, R.drawable.ly_lonceng, R.drawable.ly_kota, R.drawable.ly_kiblat};
    private static final int[] NAMA = {R.string.ly_jam, R.string.ly_jadwal, R.string.ly_pengingat, R.string.ly_kota, R.string.ly_kiblat};

    /** Isi satu tab. */
    abstract static class Bagian {
        final LayarShalat layar;
        final View akar;

        Bagian(LayarShalat layar, int susunan) {
            this.layar = layar;
            akar = LayoutInflater.from(layar).inflate(susunan, layar.isi, false);
        }

        /** Tab mulai terlihat, atau jadwal baru saja berubah. */
        void mulai() {}

        /** Tab tidak terlihat lagi. */
        void henti() {}

        /** Setiap detik selama tab terlihat. */
        void detik(long kini) {}
    }

    /** Jam HP; diganti saat uji. */
    static LongSupplier jam = System::currentTimeMillis;

    static long kini() {
        return jam.getAsLong();
    }

    private final Handler pengatur = new Handler(Looper.getMainLooper());
    private final Bagian[] bagian = new Bagian[5];
    private final View[] tombol = new View[5];
    private ViewGroup isi;
    private int tab;
    private boolean tampil;
    Setelan setelan;
    Keadaan keadaan;

    private final Runnable detak = new Runnable() {
        @Override
        public void run() {
            long kini = kini();
            if (kini >= keadaan.pembaruan || kini < keadaan.kini) muat();
            bagian[tab].detik(kini);
            pengatur.postDelayed(this, 1000 - kini() % 1000);
        }
    };

    @Override
    protected void onCreate(Bundle b) {
        super.onCreate(b);
        WindowCompat.setDecorFitsSystemWindows(getWindow(), false);
        setContentView(R.layout.ly_layar);
        View akar = findViewById(R.id.ly_akar), bawah = findViewById(R.id.ly_bawah);
        akar.setLayoutDirection(Bahasa.dari(this).arah());
        ViewCompat.setOnApplyWindowInsetsListener(akar, (v, w) -> {
            Insets i = w.getInsets(WindowInsetsCompat.Type.systemBars() | WindowInsetsCompat.Type.displayCutout());
            v.setPadding(i.left, i.top, i.right, 0);
            bawah.setPadding(0, 0, 0, i.bottom);
            return WindowInsetsCompat.CONSUMED;
        });
        isi = findViewById(R.id.ly_isi);
        findViewById(R.id.ly_kota).setOnClickListener(v -> bukaPengaturan());
        findViewById(R.id.ly_atur).setOnClickListener(v -> bukaPengaturan());
        findViewById(R.id.ly_aplikasi).setOnClickListener(v -> {
            Intent i = getPackageManager().getLaunchIntentForPackage(getPackageName());
            if (i != null) startActivity(i);
        });
        ViewGroup deret = findViewById(R.id.ly_bawah);
        for (int i = 0; i < 5; i++) {
            int n = i;
            tombol[i] = LayoutInflater.from(this).inflate(R.layout.ly_tab, deret, false);
            ((ImageView) tombol[i].findViewById(R.id.ly_tab_ikon)).setImageResource(IKON[i]);
            ((TextView) tombol[i].findViewById(R.id.ly_tab_nama)).setText(NAMA[i]);
            tombol[i].setOnClickListener(v -> pilih(n));
            deret.addView(tombol[i]);
        }
        muatSetelan();
        tab = b != null ? b.getInt(TAB) : getIntent().getIntExtra(TAB, JAM);
        pasang();
    }

    @Override
    protected void onNewIntent(Intent i) {
        super.onNewIntent(i);
        setIntent(i);
        pilih(i.getIntExtra(TAB, JAM));
    }

    @Override
    protected void onSaveInstanceState(Bundle b) {
        super.onSaveInstanceState(b);
        b.putInt(TAB, tab);
    }

    @Override
    protected void onStart() {
        super.onStart();
        tampil = true;
        muat(); // kota atau koreksi mungkin baru diubah di pengaturan
        detak.run();
    }

    @Override
    protected void onStop() {
        super.onStop();
        tampil = false;
        pengatur.removeCallbacks(detak);
        bagian[tab].henti();
    }

    private void pilih(int n) {
        if (n == tab) return;
        bagian[tab].henti();
        tab = n;
        pasang();
        if (!tampil) return;
        bagian[tab].mulai();
        bagian[tab].detik(kini());
    }

    private void pasang() {
        if (bagian[tab] == null) bagian[tab] = buat(tab);
        isi.removeAllViews();
        isi.addView(bagian[tab].akar);
        for (int i = 0; i < 5; i++) {
            int warna = getColor(i == tab ? R.color.ws_emas : R.color.ly_redup);
            ((ImageView) tombol[i].findViewById(R.id.ly_tab_ikon)).setColorFilter(warna);
            ((TextView) tombol[i].findViewById(R.id.ly_tab_nama)).setTextColor(warna);
            tombol[i].setSelected(i == tab);
        }
    }

    private Bagian buat(int n) {
        switch (n) {
            case JADWAL: return new BagianJadwal(this);
            case PENGINGAT: return new BagianPengingat(this);
            case KOTA: return new BagianKota(this);
            case KIBLAT: return new BagianKiblat(this);
            default: return new BagianJam(this);
        }
    }

    private void muatSetelan() {
        setelan = Setelan.baca(this);
        keadaan = new Keadaan(kini(), setelan);
    }

    private void muat() {
        muatSetelan();
        ((TextView) findViewById(R.id.ly_nama_kota)).setText(setelan.bahasa.kota(setelan.kota));
        ((TextView) findViewById(R.id.ly_tanggal)).setText(setelan.bahasa.tanggal(keadaan.hijriah));
        bagian[tab].mulai();
    }

    private void bukaPengaturan() {
        startActivity(new Intent(this, PengaturanWidget.class));
    }

    @Override
    public void onRequestPermissionsResult(int minta, String[] izin, int[] hasil) {
        super.onRequestPermissionsResult(minta, izin, hasil);
        if (tampil) bagian[tab].mulai();
    }

    /** Lama waktu seperti 02:16:08, dengan tanda + (sudah lewat) atau − (belum) di kirinya. */
    static String lama(Bahasa b, String tanda, long ms) {
        long d = Math.max(0, ms / 1000);
        String s = b.angka(String.format(java.util.Locale.ROOT, "%s%02d:%02d:%02d", tanda, d / 3600, d / 60 % 60, d % 60));
        return "\u2066" + s + "\u2069";
    }
}
