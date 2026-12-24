package id.sch.darulmarhamah.widget;

import android.view.View;
import android.widget.ImageView;
import android.widget.TextView;

/** Jam jarum dan hitung mundur ke shalat berikutnya. */
final class BagianJam extends LayarShalat.Bagian {
    private final JamView jam = akar.findViewById(R.id.ly_jam);
    private final TextView berikut = akar.findViewById(R.id.ly_berikut);
    private final TextView mundur = akar.findViewById(R.id.ly_mundur);
    private final TextView sejak = akar.findViewById(R.id.ly_sejak);
    private long[] terakhir;

    BagianJam(LayarShalat l) {
        super(l, R.layout.ly_bagian_jam);
    }

    @Override
    void mulai() {
        Keadaan k = layar.keadaan;
        jam.aturAngka(k.bahasa);
        terakhir = Keadaan.terakhir(k.kini, layar.setelan);
        ((ImageView) akar.findViewById(R.id.ly_kaligrafi)).setImageResource(Tampilan.KALIGRAFI[k.berikut]);
        berikut.setText(k.bahasa.berikut(k, true));
        sejak.setVisibility(k.sekarang < 0 ? View.INVISIBLE : View.VISIBLE);
    }

    @Override
    void detik(long kini) {
        Keadaan k = layar.keadaan;
        long setempat = Math.floorMod(kini + k.kota.zona * 3600000L, 86400000L);
        jam.atur((int) (setempat / 1000), (kini - terakhir[0]) / 1000, (k.target - kini) / 1000);
        // Dibulatkan ke atas supaya hitungan habis tepat saat waktunya masuk.
        mundur.setText(LayarShalat.lama(k.bahasa, "", k.target - kini + 999));
        if (k.sekarang >= 0) {
            sejak.setText(layar.getString(R.string.ly_sejak, k.bahasa.shalat[k.sekarang], LayarShalat.lama(k.bahasa, "+", kini - terakhir[0])));
        }
    }
}
