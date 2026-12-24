package id.sch.darulmarhamah.widget;

import android.content.Intent;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

/** Membuka {@link LayarShalat} dari halaman web, untuk pengguna yang tidak memasang widget. */
@CapacitorPlugin(name = "Shalat")
public class ShalatPlugin extends Plugin {
    @Override
    public void load() {
        // Sebagian HP menghapus alarm aplikasi yang ditutup paksa; dipasang lagi setiap aplikasi dibuka.
        Tampilan.perbaruiSemua(getContext());
    }

    @PluginMethod
    public void layar(PluginCall p) {
        getActivity().runOnUiThread(() -> getActivity().startActivity(new Intent(getContext(), LayarShalat.class)));
        p.resolve();
    }
}
