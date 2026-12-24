package id.sch.darulmarhamah.widget;

import android.Manifest;
import android.app.AlertDialog;
import android.app.NotificationManager;
import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.os.Build;
import android.provider.Settings;
import android.view.LayoutInflater;
import android.view.View;
import android.view.ViewGroup;
import android.widget.ArrayAdapter;
import android.widget.EditText;
import android.widget.RadioButton;
import android.widget.Spinner;
import android.widget.TextView;
import java.util.List;

/** Daftar {@link Pengingat} buatan pengguna. */
final class BagianPengingat extends LayarShalat.Bagian {
    private static final int[] MENIT = {5, 10, 15, 20, 30, 45, 60, 90, 120};
    private static final int MINTA_IZIN = 31;
    private static final int MENIT_AWAL = 1;

    BagianPengingat(LayarShalat l) {
        super(l, R.layout.ly_bagian_pengingat);
        akar.findViewById(R.id.ly_tambah).setOnClickListener(v -> tambah());
        akar.findViewById(R.id.ly_izin).setOnClickListener(v -> bukaSetelan());
    }

    @Override
    void mulai() {
        List<Pengingat> d = Pengingat.baca(layar);
        ViewGroup daftar = akar.findViewById(R.id.ly_daftar);
        daftar.removeAllViews();
        for (int i = 0; i < d.size(); i++) {
            int n = i;
            Pengingat p = d.get(i);
            String ket = p.keterangan(layar, layar.setelan.bahasa);
            View v = LayoutInflater.from(layar).inflate(R.layout.ly_baris_pengingat, daftar, false);
            ((TextView) v.findViewById(R.id.ly_nama)).setText(p.catatan.isEmpty() ? ket : p.catatan);
            TextView rinci = v.findViewById(R.id.ly_keterangan);
            rinci.setText(ket);
            rinci.setVisibility(p.catatan.isEmpty() ? View.GONE : View.VISIBLE);
            View hapus = v.findViewById(R.id.ly_hapus);
            hapus.setContentDescription(layar.getString(R.string.ly_hapus, ket));
            hapus.setOnClickListener(x -> {
                d.remove(n);
                Pengingat.simpan(layar, d);
                mulai();
            });
            daftar.addView(v);
        }
        akar.findViewById(R.id.ly_kosong).setVisibility(d.isEmpty() ? View.VISIBLE : View.GONE);
        boolean boleh = layar.getSystemService(NotificationManager.class).areNotificationsEnabled();
        akar.findViewById(R.id.ly_izin).setVisibility(boleh || d.isEmpty() ? View.GONE : View.VISIBLE);
    }

    private void tambah() {
        Bahasa b = layar.setelan.bahasa;
        View v = LayoutInflater.from(layar).inflate(R.layout.ly_pengingat_baru, null);
        Spinner shalat = v.findViewById(R.id.ly_pilih_shalat), menit = v.findViewById(R.id.ly_pilih_menit);
        shalat.setAdapter(new ArrayAdapter<>(layar, android.R.layout.simple_spinner_dropdown_item, b.shalat));
        String[] pilihan = new String[MENIT.length];
        for (int i = 0; i < pilihan.length; i++) {
            pilihan[i] = layar.getResources().getQuantityString(R.plurals.ly_menit, MENIT[i], b.angka("" + MENIT[i]));
        }
        menit.setAdapter(new ArrayAdapter<>(layar, android.R.layout.simple_spinner_dropdown_item, pilihan));
        menit.setSelection(MENIT_AWAL);
        new AlertDialog.Builder(layar, android.R.style.Theme_DeviceDefault_Light_Dialog_Alert)
            .setTitle(R.string.ly_pengingat_baru)
            .setView(v)
            .setNegativeButton(R.string.ws_batal, null)
            .setPositiveButton(R.string.ws_simpan, (d, i) -> {
                int n = MENIT[menit.getSelectedItemPosition()];
                boolean sebelum = ((RadioButton) v.findViewById(R.id.ly_sebelum)).isChecked();
                String catatan = ((EditText) v.findViewById(R.id.ly_catatan)).getText().toString().trim();
                simpan(new Pengingat(shalat.getSelectedItemPosition(), sebelum ? -n : n, catatan));
            })
            .show();
    }

    void simpan(Pengingat p) {
        List<Pengingat> d = Pengingat.baca(layar);
        d.add(p);
        Pengingat.simpan(layar, d);
        mulai();
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU
            && layar.checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS) != PackageManager.PERMISSION_GRANTED) {
            layar.requestPermissions(new String[] {Manifest.permission.POST_NOTIFICATIONS}, MINTA_IZIN);
        }
    }

    private void bukaSetelan() {
        Intent i = Build.VERSION.SDK_INT >= Build.VERSION_CODES.O
            ? new Intent(Settings.ACTION_APP_NOTIFICATION_SETTINGS).putExtra(Settings.EXTRA_APP_PACKAGE, layar.getPackageName())
            : new Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS, android.net.Uri.parse("package:" + layar.getPackageName()));
        try {
            layar.startActivity(i);
        } catch (ActivityNotFoundException e) {
            android.util.Log.w("Pengingat", "Setelan pemberitahuan tidak tersedia", e);
        }
    }
}
