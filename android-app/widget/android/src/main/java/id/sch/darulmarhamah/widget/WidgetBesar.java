package id.sch.darulmarhamah.widget;

import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.Context;
import android.os.Bundle;

/** Widget lebar: enam waktu, hitung mundur, tanggal Hijriah dan Masehi. */
public class WidgetBesar extends AppWidgetProvider {
    @Override
    public void onUpdate(Context c, AppWidgetManager m, int[] ids) {
        Tampilan.perbaruiSemua(c);
    }

    @Override
    public void onAppWidgetOptionsChanged(Context c, AppWidgetManager m, int id, Bundle opsi) {
        Tampilan.perbaruiSemua(c);
    }

    @Override
    public void onDisabled(Context c) {
        Tampilan.perbaruiSemua(c);
    }
}
