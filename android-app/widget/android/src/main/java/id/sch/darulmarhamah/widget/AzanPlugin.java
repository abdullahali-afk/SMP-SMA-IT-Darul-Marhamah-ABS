package id.sch.darulmarhamah.widget;

import android.content.Intent;
import androidx.appcompat.app.AlertDialog;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

/** Membuka pengaturan jadwal shalat dan azan dari halaman web, dan menawarkan azan sekali setelah aplikasi diperbarui. */
@CapacitorPlugin(name = "Azan")
public class AzanPlugin extends Plugin {
    @Override
    public void load() {
        // Sebagian HP menghapus alarm aplikasi yang ditutup paksa; dipasang lagi setiap aplikasi dibuka.
        Tampilan.perbaruiSemua(getContext());
    }

    @Override
    protected void handleOnResume() {
        super.handleOnResume();
        if (Azan.berkas(getContext()).getBoolean("ditawarkan", false)) return;
        Azan.berkas(getContext()).edit().putBoolean("ditawarkan", true).apply();
        new AlertDialog.Builder(getActivity(), R.style.PbDialog)
            .setTitle(R.string.az_tawaran_judul)
            .setMessage(R.string.az_tawaran_isi)
            .setNegativeButton(R.string.az_tawaran_tidak, null)
            .setPositiveButton(R.string.az_tawaran_ya, (d, w) -> bukaPengaturan(true))
            .show();
    }

    @PluginMethod
    public void atur(PluginCall p) {
        getActivity().runOnUiThread(() -> bukaPengaturan(false));
        p.resolve();
    }

    private void bukaPengaturan(boolean nyalakan) {
        getActivity().startActivity(new Intent(getContext(), PengaturanWidget.class).putExtra("nyalakan_azan", nyalakan));
    }
}
