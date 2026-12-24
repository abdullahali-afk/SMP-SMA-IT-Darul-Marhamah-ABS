package id.sch.darulmarhamah.pembaruan;

import android.app.PendingIntent;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.IntentFilter;
import android.content.SharedPreferences;
import android.content.pm.PackageInfo;
import android.content.pm.PackageInstaller;
import android.content.pm.PackageManager;
import android.net.Uri;
import android.os.Build;
import android.provider.Settings;
import android.view.LayoutInflater;
import android.view.View;
import android.widget.ProgressBar;
import android.widget.TextView;
import androidx.appcompat.app.AlertDialog;
import androidx.core.content.ContextCompat;
import androidx.core.content.IntentCompat;
import androidx.core.content.pm.PackageInfoCompat;
import com.getcapacitor.JSObject;
import com.getcapacitor.Logger;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import id.sch.darulmarhamah.widget.R;
import java.util.Locale;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

/**
 * Memeriksa versi baru setiap aplikasi dibuka, lalu mengunduh dan memasangnya dari dalam aplikasi.
 * Halaman web hanya bisa menanyakan nomor versi dan meminta pemeriksaan; memasang selalu lewat persetujuan pengguna.
 */
@CapacitorPlugin(name = "Pembaruan")
public class PembaruanPlugin extends Plugin {
    private static final String AKSI_HASIL = "id.sch.darulmarhamah.pembaruan.HASIL";
    private static final long JAM = 3600000L;
    static final long JEDA_PERIKSA = JAM;
    static final long JEDA_NANTI = 24 * JAM;

    private final ExecutorService latar = Executors.newSingleThreadExecutor();
    private final Pengunduh pengunduh = new Pengunduh(Pengunduh.RILIS);
    private SharedPreferences catatan;
    private AlertDialog dialog;
    private boolean sibuk;
    /** Pengguna menekan "Periksa pembaruan", jadi hasilnya selalu ditampilkan. */
    private boolean diminta;
    private volatile boolean batal;
    private long terakhirPeriksa;

    private final BroadcastReceiver penerima = new BroadcastReceiver() {
        @Override
        public void onReceive(Context c, Intent i) {
            hasilPasang(i);
        }
    };

    @Override
    public void load() {
        catatan = getContext().getSharedPreferences("pembaruan", Context.MODE_PRIVATE);
        ContextCompat.registerReceiver(getContext(), penerima, new IntentFilter(AKSI_HASIL), ContextCompat.RECEIVER_NOT_EXPORTED);
    }

    @Override
    protected void handleOnResume() {
        super.handleOnResume();
        // Sesudah pengguna memberi izin di Setelan, lanjutkan tanpa bertanya lagi. Disimpan di HP karena sebagian
        // versi Android menutup aplikasi saat izin itu diubah.
        boolean lanjutkan = catatan.getBoolean("menunggu_izin", false);
        if (lanjutkan) catatan.edit().remove("menunggu_izin").apply();
        long kini = System.currentTimeMillis();
        if (sibuk || (!lanjutkan && kini - terakhirPeriksa < JEDA_PERIKSA)) return;
        terakhirPeriksa = kini;
        sibuk = true;
        latar.execute(() -> periksa(lanjutkan));
    }

    @PluginMethod
    public void versi(PluginCall p) {
        try {
            p.resolve(new JSObject().put("versi", terpasang().versionName));
        } catch (PackageManager.NameNotFoundException e) {
            p.reject(e.getMessage());
        }
    }

    @PluginMethod
    public void periksa(PluginCall p) {
        diLayar(() -> {
            if (dialog != null && dialog.isShowing()) return;
            diminta = true;
            if (sibuk) return; // pemeriksaan otomatis sedang berjalan; hasilnya nanti ikut ditampilkan
            sibuk = true;
            terakhirPeriksa = System.currentTimeMillis();
            latar.execute(() -> periksa(false));
        });
        p.resolve();
    }

    private PackageInfo terpasang() throws PackageManager.NameNotFoundException {
        return getContext().getPackageManager().getPackageInfo(getContext().getPackageName(), 0);
    }

    @Override
    protected void handleOnDestroy() {
        batal = true;
        tutupDialog();
        getContext().unregisterReceiver(penerima);
        latar.shutdown();
        super.handleOnDestroy();
    }

    private void periksa(boolean lanjutkan) {
        try {
            Versi v = pengunduh.terbaru();
            PackageInfo terpasang = terpasang();
            long kode = PackageInfoCompat.getLongVersionCode(terpasang);
            diLayar(() -> {
                sibuk = false;
                boolean paksa = lanjutkan || diminta, jawab = diminta;
                diminta = false;
                boolean tampil = v != null && perluTampil(v.kode, kode, catatan.getLong("nanti_kode", 0),
                    catatan.getLong("nanti_saat", 0), System.currentTimeMillis(), paksa);
                if (!tampil) {
                    if (jawab) kabari(R.string.pb_terbaru_judul, getContext().getString(R.string.pb_terbaru_isi, terpasang.versionName));
                } else if (lanjutkan && bolehMemasang()) unduh(v);
                else tawarkan(v);
            });
        } catch (Exception e) {
            // Tidak ada internet atau GitHub sedang bermasalah: diam saja, dicoba lagi saat aplikasi dibuka kembali, kecuali pengguna sendiri yang meminta.
            Logger.warn("Pembaruan", "Pemeriksaan versi gagal: " + e);
            diLayar(() -> {
                sibuk = false;
                terakhirPeriksa = 0;
                if (diminta) kabari(R.string.pb_gagal_periksa_judul, getContext().getString(R.string.pb_gagal_periksa_isi));
                diminta = false;
            });
        }
    }

    /** "Nanti" berlaku sehari untuk versi yang sama; versi yang lebih baru langsung ditawarkan. */
    static boolean perluTampil(long terbaru, long terpasang, long nantiKode, long nantiSaat, long kini, boolean paksa) {
        if (terbaru <= terpasang) return false;
        return paksa || terbaru != nantiKode || kini - nantiSaat >= JEDA_NANTI || kini < nantiSaat;
    }

    private void tawarkan(Versi v) {
        String isi = getContext().getString(R.string.pb_isi, v.nama, String.format(new Locale("id"), "%.1f", v.ukuran / 1048576.0));
        if (!v.catatan.isEmpty()) isi = v.catatan + "\n\n" + isi;
        tampilkan(new AlertDialog.Builder(getActivity(), R.style.PbDialog)
            .setTitle(R.string.pb_judul)
            .setMessage(isi)
            .setCancelable(false)
            .setNegativeButton(R.string.pb_nanti, (d, w) ->
                catatan.edit().putLong("nanti_kode", v.kode).putLong("nanti_saat", System.currentTimeMillis()).apply())
            .setPositiveButton(R.string.pb_perbarui, (d, w) -> {
                if (bolehMemasang()) unduh(v);
                else mintaIzin();
            }));
    }

    private boolean bolehMemasang() {
        return Build.VERSION.SDK_INT < Build.VERSION_CODES.O || getContext().getPackageManager().canRequestPackageInstalls();
    }

    private void mintaIzin() {
        tampilkan(new AlertDialog.Builder(getActivity(), R.style.PbDialog)
            .setTitle(R.string.pb_izin_judul)
            .setMessage(R.string.pb_izin_isi)
            .setNegativeButton(R.string.pb_nanti, null)
            .setPositiveButton(R.string.pb_buka_setelan, (d, w) -> {
                catatan.edit().putBoolean("menunggu_izin", true).commit(); // langsung tersimpan sebelum aplikasi bisa ditutup
                getActivity().startActivity(new Intent(Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES,
                    Uri.parse("package:" + getContext().getPackageName())));
            }));
    }

    private void unduh(Versi v) {
        View isi = LayoutInflater.from(getActivity()).inflate(R.layout.pb_unduh, null);
        ProgressBar bilah = isi.findViewById(R.id.pb_bilah);
        TextView teks = isi.findViewById(R.id.pb_teks);
        sibuk = true;
        batal = false;
        tampilkan(new AlertDialog.Builder(getActivity(), R.style.PbDialog)
            .setTitle(R.string.pb_mengunduh)
            .setView(isi)
            .setCancelable(false)
            .setNegativeButton(R.string.pb_batal, (d, w) -> batal = true));
        Intent hasil = new Intent(AKSI_HASIL).setPackage(getContext().getPackageName());
        // Pemasang Android mengisi hasilnya ke dalam intent ini, jadi harus bisa diubah.
        int bendera = PendingIntent.FLAG_UPDATE_CURRENT
            | (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S ? PendingIntent.FLAG_MUTABLE : 0);
        PendingIntent p = PendingIntent.getBroadcast(getContext(), 0, hasil, bendera);
        latar.execute(() -> {
            try {
                boolean diserahkan = pengunduh.pasang(getContext(), v, persen -> {
                    diLayar(() -> {
                        bilah.setProgress(persen);
                        teks.setText(persen < 100 ? getContext().getString(R.string.pb_persen, persen)
                            : getContext().getString(R.string.pb_memasang));
                        if (persen >= 100 && dialog != null) dialog.getButton(AlertDialog.BUTTON_NEGATIVE).setVisibility(View.GONE);
                    });
                    return !batal;
                }, p.getIntentSender());
                if (!diserahkan) diLayar(() -> sibuk = false);
            } catch (Exception e) {
                Logger.error("Pembaruan", "Unduhan gagal", e);
                diLayar(() -> gagal(R.string.pb_gagal_unduh));
            }
        });
    }

    private void hasilPasang(Intent i) {
        int status = i.getIntExtra(PackageInstaller.EXTRA_STATUS, PackageInstaller.STATUS_FAILURE);
        if (status == PackageInstaller.STATUS_PENDING_USER_ACTION) {
            Intent setuju = IntentCompat.getParcelableExtra(i, Intent.EXTRA_INTENT, Intent.class);
            // Layar persetujuan milik Android menggantikan kotak unduhan, supaya tidak ada yang tertinggal menutupi aplikasi.
            sibuk = false;
            tutupDialog();
            if (setuju != null) getActivity().startActivity(setuju);
            return;
        }
        // Bila berhasil, Android menutup aplikasi versi lama, jadi biasanya baris berikut tidak sempat berjalan.
        if (status == PackageInstaller.STATUS_SUCCESS || status == PackageInstaller.STATUS_FAILURE_ABORTED) {
            sibuk = false;
            tutupDialog();
            return;
        }
        Logger.error("Pembaruan", "Pemasangan gagal: " + i.getStringExtra(PackageInstaller.EXTRA_STATUS_MESSAGE), null);
        gagal(R.string.pb_gagal_pasang);
    }

    private void gagal(int pesan) {
        sibuk = false;
        kabari(R.string.pb_gagal, getContext().getString(pesan));
    }

    private void kabari(int judul, String isi) {
        tampilkan(new AlertDialog.Builder(getActivity(), R.style.PbDialog)
            .setTitle(judul)
            .setMessage(isi)
            .setPositiveButton(R.string.pb_tutup, null));
    }

    private void tampilkan(AlertDialog.Builder b) {
        tutupDialog();
        dialog = b.show();
    }

    private void tutupDialog() {
        if (dialog != null) dialog.dismiss();
        dialog = null;
    }

    /** Menjalankan di utas utama, hanya selama layar aplikasi masih ada. */
    private void diLayar(Runnable r) {
        getActivity().runOnUiThread(() -> {
            if (!getActivity().isFinishing() && !getActivity().isDestroyed()) r.run();
        });
    }
}
