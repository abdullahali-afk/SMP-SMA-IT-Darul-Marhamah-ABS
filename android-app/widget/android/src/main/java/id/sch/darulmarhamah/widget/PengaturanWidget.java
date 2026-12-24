package id.sch.darulmarhamah.widget;

import android.app.Activity;
import android.appwidget.AppWidgetManager;
import android.content.Intent;
import android.media.AudioManager;
import android.os.Bundle;
import android.view.LayoutInflater;
import android.view.View;
import android.view.ViewGroup;
import android.widget.AdapterView;
import android.widget.ArrayAdapter;
import android.widget.Spinner;
import android.widget.TextView;

/** Layar pengaturan: azan otomatis, kota, geser tanggal Hijriah (± hari), dan geser tiap waktu shalat (± menit). */
public class PengaturanWidget extends Activity {
    private Setelan setelan;
    private BagianAzan azan;
    private final TextView[] nilai = new TextView[7];
    private final TextView[] hasil = new TextView[7];

    @Override
    protected void onCreate(Bundle b) {
        super.onCreate(b);
        // Bila dibatalkan saat memasang widget, widget tidak jadi dipasang (aturan Android).
        setResult(RESULT_CANCELED, hasilWidget());
        setelan = Setelan.baca(this);
        if (b != null) {
            setelan.kota = Kota.cari(b.getString("kota"));
            setelan.geserHari = b.getInt("hari");
            System.arraycopy(b.getIntArray("menit"), 0, setelan.geserMenit, 0, 6);
        }
        setContentView(R.layout.ws_pengaturan);
        // Tombol volume di layar ini mengatur volume alarm, yaitu volume azan.
        setVolumeControlStream(AudioManager.STREAM_ALARM);
        azan = new BagianAzan(this, b);

        ViewGroup hari = findViewById(R.id.ws_baris_hijriah), waktu = findViewById(R.id.ws_baris_waktu);
        tambahBaris(hari, 0);
        for (int i = 1; i <= 6; i++) tambahBaris(waktu, i);
        azan.pasang();

        Spinner kota = findViewById(R.id.ws_pilih_kota);
        kota.setAdapter(new ArrayAdapter<>(this, android.R.layout.simple_spinner_dropdown_item, namaKota()));
        for (int i = 0; i < Kota.DAFTAR.length; i++) if (Kota.DAFTAR[i] == setelan.kota) kota.setSelection(i);
        kota.setOnItemSelectedListener(new AdapterView.OnItemSelectedListener() {
            @Override
            public void onItemSelected(AdapterView<?> a, View v, int posisi, long id) {
                setelan.kota = Kota.DAFTAR[posisi];
                tampilkan();
            }

            @Override
            public void onNothingSelected(AdapterView<?> a) {}
        });

        findViewById(R.id.ws_semula).setOnClickListener(v -> {
            setelan.geserHari = 0;
            java.util.Arrays.fill(setelan.geserMenit, 0);
            tampilkan();
        });
        findViewById(R.id.ws_batal).setOnClickListener(v -> finish());
        findViewById(R.id.ws_simpan).setOnClickListener(v -> {
            setelan.simpan(this);
            azan.simpan();
            Tampilan.perbaruiSemua(this);
            setResult(RESULT_OK, hasilWidget());
            finish();
        });
        tampilkan();
    }

    @Override
    protected void onSaveInstanceState(Bundle b) {
        super.onSaveInstanceState(b);
        b.putString("kota", setelan.kota.nama);
        b.putInt("hari", setelan.geserHari);
        b.putIntArray("menit", setelan.geserMenit);
        azan.catat(b);
    }

    @Override
    protected void onResume() {
        super.onResume();
        azan.lanjut();
    }

    @Override
    protected void onStop() {
        super.onStop();
        azan.berhenti();
    }

    @Override
    protected void onActivityResult(int minta, int hasil, Intent data) {
        super.onActivityResult(minta, hasil, data);
        azan.hasilBerkas(minta, hasil, data);
    }

    private Intent hasilWidget() {
        int id = getIntent().getIntExtra(AppWidgetManager.EXTRA_APPWIDGET_ID, AppWidgetManager.INVALID_APPWIDGET_ID);
        return new Intent().putExtra(AppWidgetManager.EXTRA_APPWIDGET_ID, id);
    }

    private String[] namaKota() {
        String[] nama = new String[Kota.DAFTAR.length];
        for (int i = 0; i < nama.length; i++) {
            Kota k = Kota.DAFTAR[i];
            nama[i] = setelan.bahasa.arab ? k.namaArab : k.toString();
        }
        return nama;
    }

    /** Baris 0 = tanggal Hijriah, baris 1–6 = waktu shalat. */
    private void tambahBaris(ViewGroup induk, int n) {
        View baris = LayoutInflater.from(this).inflate(R.layout.ws_baris, induk, false);
        String nama = n == 0 ? getString(R.string.ws_hijriah) : setelan.bahasa.shalat[n - 1];
        ((TextView) baris.findViewById(R.id.ws_label)).setText(nama);
        hasil[n] = baris.findViewById(R.id.ws_hasil);
        nilai[n] = baris.findViewById(R.id.ws_nilai);
        View kurang = baris.findViewById(R.id.ws_kurang), tambah = baris.findViewById(R.id.ws_tambah);
        kurang.setContentDescription(getString(R.string.ws_kurangi, nama));
        tambah.setContentDescription(getString(R.string.ws_tambahi, nama));
        kurang.setOnClickListener(v -> geser(n, -1));
        tambah.setOnClickListener(v -> geser(n, 1));
        if (n > 0) azan.pasangLonceng(baris.findViewById(R.id.ws_lonceng), n - 1);
        induk.addView(baris);
    }

    private void geser(int n, int arah) {
        if (n == 0) {
            setelan.geserHari = batasi(setelan.geserHari + arah, Setelan.BATAS_HARI);
        } else {
            setelan.geserMenit[n - 1] = batasi(setelan.geserMenit[n - 1] + arah, Setelan.BATAS_MENIT);
        }
        tampilkan();
    }

    private static int batasi(int n, int batas) {
        return Math.max(-batas, Math.min(batas, n));
    }

    private void tampilkan() {
        long hari = Math.floorDiv(System.currentTimeMillis() + setelan.kota.zona * 3600000L, 86400000L);
        int[] waktu = Keadaan.hitung(hari, setelan);
        hasil[0].setText(setelan.bahasa.tanggal(Hijriah.dari(hari + setelan.geserHari, setelan.aturan)));
        nilai[0].setText(getString(R.string.ws_n_hari, setelan.bahasa.geser(setelan.geserHari)));
        for (int i = 0; i < 6; i++) {
            hasil[i + 1].setText(setelan.bahasa.jam(waktu[i]));
            nilai[i + 1].setText(getString(R.string.ws_n_menit, setelan.bahasa.geser(setelan.geserMenit[i])));
        }
    }
}
