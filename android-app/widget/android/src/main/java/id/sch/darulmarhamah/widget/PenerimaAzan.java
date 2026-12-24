package id.sch.darulmarhamah.widget;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.util.Log;
import androidx.core.content.ContextCompat;

/** Dipanggil tepat saat waktu shalat masuk, dan saat tombol "Hentikan" di pemberitahuan ditekan. */
public class PenerimaAzan extends BroadcastReceiver {
    static final String HENTI = "id.sch.darulmarhamah.azan.HENTI";

    @Override
    public void onReceive(Context c, Intent i) {
        if (HENTI.equals(i.getAction())) {
            c.stopService(new Intent(c, LayananAzan.class));
            return;
        }
        long kini = System.currentTimeMillis(), saat = i.getLongExtra(Azan.SAAT, 0);
        if (i.getBooleanExtra(Azan.UJI, false)) {
            bunyikan(c, i, false);
            return;
        }
        Azan a = Azan.baca(c);
        int shalat = i.getIntExtra(Azan.SHALAT, -1);
        long terakhir = Azan.berkas(c).getLong("terakhir", 0);
        boolean sudah = saat == terakhir;
        if (!sudah) Azan.berkas(c).edit().putLong("terakhir", saat).commit();
        // Menjadwalkan azan berikutnya dahulu, supaya tetap ada walau pemutaran suara gagal.
        Tampilan.perbaruiSemua(c);
        boolean lewat = kini - saat > Azan.JEDA_MS / 2 || saat - kini > Azan.TOLERANSI_MS;
        if (sudah || lewat || !a.aktif || shalat < 0 || !a.shalat[shalat]) return;
        i.putExtra(Azan.SUARA, a.suara[Azan.jenis(shalat)]);
        bunyikan(c, i, shalat == WaktuShalat.SUBUH && a.subuhSaatSenyap);
    }

    private static void bunyikan(Context c, Intent i, boolean abaikanSenyap) {
        if (Azan.bolehBersuara(c, abaikanSenyap)) {
            try {
                ContextCompat.startForegroundService(c, new Intent(c, LayananAzan.class).putExtras(i));
                return;
            } catch (IllegalStateException e) {
                Log.w("Azan", "Android menolak memutar suara di latar", e);
            }
        }
        LayananAzan.ingatkan(c, i);
    }
}
