package id.sch.darulmarhamah.widget;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;

/** Dipanggil saat waktu shalat masuk, hari berganti, HP dinyalakan ulang, atau jam HP diubah. */
public class PenerimaWaktu extends BroadcastReceiver {
    @Override
    public void onReceive(Context c, Intent i) {
        Tampilan.perbaruiSemua(c);
    }
}
