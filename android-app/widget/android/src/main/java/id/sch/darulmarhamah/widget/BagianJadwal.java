package id.sch.darulmarhamah.widget;

import android.view.LayoutInflater;
import android.view.View;
import android.view.ViewGroup;
import android.widget.TextView;

/** Jadwal satu hari, bisa digeser ke hari sebelum dan sesudahnya. */
final class BagianJadwal extends LayarShalat.Bagian {
    /** Baris matahari terbit, akhir waktu Subuh; selain itu nomor {@link WaktuShalat}. */
    private static final int TERBIT = -1;
    private static final int[] BARIS = {WaktuShalat.SUBUH, TERBIT, WaktuShalat.DHUHA, WaktuShalat.DZUHUR, WaktuShalat.ASHAR, WaktuShalat.MAGHRIB, WaktuShalat.ISYA};

    private final View[] baris = new View[BARIS.length];
    private final View hariIni = akar.findViewById(R.id.ly_hari_ini);
    private int geser;
    private TextView hitungan;
    private boolean mundur;
    private long acuan;

    BagianJadwal(LayarShalat l) {
        super(l, R.layout.ly_bagian_jadwal);
        ViewGroup induk = akar.findViewById(R.id.ly_daftar);
        for (int i = 0; i < baris.length; i++) {
            baris[i] = LayoutInflater.from(l).inflate(R.layout.ly_baris_jadwal, induk, false);
            induk.addView(baris[i]);
        }
        akar.findViewById(R.id.ly_sebelumnya).setOnClickListener(v -> pindah(geser - 1));
        akar.findViewById(R.id.ly_berikutnya).setOnClickListener(v -> pindah(geser + 1));
        hariIni.setOnClickListener(v -> pindah(0));
    }

    private void pindah(int ke) {
        geser = ke;
        mulai();
        detik(LayarShalat.kini());
    }

    @Override
    void henti() {
        geser = 0;
    }

    @Override
    void mulai() {
        Setelan s = layar.setelan;
        Keadaan k = layar.keadaan;
        Bahasa b = s.bahasa;
        long geserZona = s.kota.zona * 3600000L;
        long hari = Math.floorDiv(k.kini + geserZona, 86400000L) + geser;
        ((TextView) akar.findViewById(R.id.ly_masehi)).setText(k.masehi(hari));
        ((TextView) akar.findViewById(R.id.ly_hijriah)).setText(b.tanggal(Hijriah.dari(hari + s.geserHari, s.aturan)));
        hariIni.setVisibility(geser == 0 ? View.INVISIBLE : View.VISIBLE);

        int[] w = Keadaan.hitung(hari, s);
        long[] terakhir = Keadaan.terakhir(k.kini, s);
        hitungan = null;
        for (int i = 0; i < baris.length; i++) {
            int n = BARIS[i];
            int menit = n == TERBIT ? WaktuShalat.terbit(hari, s.kota) : w[n];
            long saat = hari * 86400000L - geserZona + menit * 60000L;
            boolean berikut = n == k.berikut && saat == k.target;
            boolean kini = n >= 0 && n == k.sekarang && saat == terakhir[0];
            String nama = n == TERBIT ? layar.getString(R.string.ly_terbit) : b.shalat[n];
            TextView jam = baris[i].findViewById(R.id.ly_jam_baris), label = baris[i].findViewById(R.id.ly_nama_baris);
            TextView hitung = baris[i].findViewById(R.id.ly_hitung_baris);
            jam.setText(b.jam(menit));
            label.setText(nama);
            hitung.setText("");
            baris[i].setBackgroundResource(berikut ? R.drawable.ws_kolom_berikut : kini ? R.drawable.ws_kolom_kini : 0);
            int warna = layar.getColor(berikut ? R.color.ws_gelap : n == TERBIT || n == WaktuShalat.DHUHA ? R.color.ws_lembut : R.color.ws_putih);
            jam.setTextColor(warna);
            label.setTextColor(warna);
            hitung.setTextColor(warna);
            // Hitung mundur ke shalat berikutnya; bila baru ada besok, lama sejak shalat terakhir.
            if (berikut || (kini && hitungan == null)) {
                if (hitungan != null) hitungan.setText("");
                hitungan = hitung;
                mundur = berikut;
                acuan = saat;
            }
        }
    }

    @Override
    void detik(long kini) {
        if (hitungan == null) return;
        hitungan.setText(LayarShalat.lama(layar.setelan.bahasa, mundur ? "−" : "+", mundur ? acuan - kini + 999 : kini - acuan));
    }
}
