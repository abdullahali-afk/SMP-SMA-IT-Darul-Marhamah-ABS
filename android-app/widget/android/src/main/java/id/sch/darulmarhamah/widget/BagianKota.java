package id.sch.darulmarhamah.widget;

import android.app.AlertDialog;
import android.view.LayoutInflater;
import android.view.View;
import android.view.ViewGroup;
import android.widget.TextView;
import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Set;

/** Jam dan shalat berikutnya di Makkah, Madinah, Al-Quds, dan kota yang ditambahkan. Ketuk kota untuk jadwal lengkapnya. */
final class BagianKota extends LayarShalat.Bagian {
    private final ViewGroup daftar = akar.findViewById(R.id.ly_daftar);
    private final Set<String> terbuka = new HashSet<>();
    private final List<KotaLain> kota = new ArrayList<>();
    private final List<View> kartu = new ArrayList<>();
    private long[][] berikut;
    private long[] hari;

    BagianKota(LayarShalat l) {
        super(l, R.layout.ly_bagian_kota);
        akar.findViewById(R.id.ly_tambah_kota).setOnClickListener(v -> pilihKota());
    }

    @Override
    void mulai() {
        kota.clear();
        for (KotaLain k : KotaLain.daftar(KotaLain.pilihan(layar))) if (k.kota != layar.setelan.kota) kota.add(k);
        berikut = new long[kota.size()][];
        hari = new long[kota.size()];
        kartu.clear();
        daftar.removeAllViews();
        for (KotaLain k : kota) {
            View v = LayoutInflater.from(layar).inflate(R.layout.ly_kartu_kota, daftar, false);
            ((TextView) v.findViewById(R.id.ly_nama)).setText(layar.setelan.bahasa.kota(k.kota));
            v.setOnClickListener(x -> {
                if (!terbuka.remove(k.kota.nama)) terbuka.add(k.kota.nama);
                rincian(v, k);
            });
            kartu.add(v);
            daftar.addView(v);
        }
    }

    @Override
    void detik(long kini) {
        Bahasa b = layar.setelan.bahasa;
        for (int i = 0; i < kota.size(); i++) {
            KotaLain k = kota.get(i);
            View v = kartu.get(i);
            if (berikut[i] == null || kini >= berikut[i][0] || hari[i] != k.hari(kini)) {
                berikut[i] = k.berikut(kini, layar.setelan.aturan);
                hari[i] = k.hari(kini);
                ((TextView) v.findViewById(R.id.ly_selisih)).setText(selisih(k, kini));
                ((TextView) v.findViewById(R.id.ly_berikut)).setText(b.shalat[(int) berikut[i][1]] + "  " + b.jam((int) berikut[i][2]));
                rincian(v, k);
            }
            ((TextView) v.findViewById(R.id.ly_jam_kota)).setText(b.jam(k.menit(kini)));
            ((TextView) v.findViewById(R.id.ly_mundur)).setText(LayarShalat.lama(b, "−", berikut[i][0] - kini + 999));
        }
    }

    private String selisih(KotaLain k, long kini) {
        int jam = (k.zona.getOffset(kini) - layar.setelan.kota.zona * 3600000) / 3600000, n = Math.abs(jam);
        if (jam == 0) return layar.getString(R.string.ly_waktu_sama);
        String lama = layar.getResources().getQuantityString(R.plurals.ly_jam_n, n, layar.setelan.bahasa.angka("" + n));
        return layar.getString(jam < 0 ? R.string.ly_lebih_lambat : R.string.ly_lebih_cepat, lama);
    }

    private void rincian(View v, KotaLain k) {
        ViewGroup isi = v.findViewById(R.id.ly_rincian);
        boolean buka = terbuka.contains(k.kota.nama);
        isi.setVisibility(buka ? View.VISIBLE : View.GONE);
        v.findViewById(R.id.ly_panah).setRotation(buka ? 180 : 0);
        isi.removeAllViews();
        if (!buka) return;
        Bahasa b = layar.setelan.bahasa;
        int[] w = k.waktu(k.hari(LayarShalat.kini()), layar.setelan.aturan);
        for (int i = 0; i < 6; i++) {
            if (i == WaktuShalat.DHUHA) continue;
            View kolom = LayoutInflater.from(layar).inflate(R.layout.ly_kolom_kota, isi, false);
            ((TextView) kolom.findViewById(R.id.ly_nama)).setText(b.shalat[i]);
            ((TextView) kolom.findViewById(R.id.ly_jam_kota)).setText(b.jam(w[i]));
            isi.addView(kolom);
        }
    }

    private void pilihKota() {
        Set<String> pilihan = KotaLain.pilihan(layar);
        String[] nama = new String[Kota.DAFTAR.length];
        boolean[] centang = new boolean[nama.length];
        for (int i = 0; i < nama.length; i++) {
            nama[i] = layar.setelan.bahasa.kota(Kota.DAFTAR[i]);
            centang[i] = pilihan.contains(Kota.DAFTAR[i].nama);
        }
        new AlertDialog.Builder(layar, android.R.style.Theme_DeviceDefault_Light_Dialog_Alert)
            .setTitle(R.string.ly_tambah_kota)
            .setMultiChoiceItems(nama, centang, (d, i, ya) -> {
                if (ya) pilihan.add(Kota.DAFTAR[i].nama);
                else pilihan.remove(Kota.DAFTAR[i].nama);
            })
            .setNegativeButton(R.string.ws_batal, null)
            .setPositiveButton(R.string.ws_simpan, (d, i) -> {
                KotaLain.simpan(layar, pilihan);
                mulai();
                detik(LayarShalat.kini());
            })
            .show();
    }
}
