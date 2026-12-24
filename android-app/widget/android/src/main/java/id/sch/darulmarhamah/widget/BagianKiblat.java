package id.sch.darulmarhamah.widget;

import android.app.AlertDialog;
import android.content.Context;
import android.graphics.drawable.GradientDrawable;
import android.hardware.GeomagneticField;
import android.hardware.Sensor;
import android.hardware.SensorEvent;
import android.hardware.SensorEventListener;
import android.hardware.SensorManager;
import android.view.HapticFeedbackConstants;
import android.view.Surface;
import android.view.View;
import android.widget.TextView;

/** Kompas arah kiblat dari kota yang dipilih, dihitung dari utara sejati. Tidak memakai lokasi HP. */
final class BagianKiblat extends LayarShalat.Bagian implements SensorEventListener {
    /** Bagian pembacaan baru yang dipakai pada tiap langkah, supaya piringan tidak bergetar. */
    private static final double HALUS = 0.15;
    /** Kuat medan yang menyimpang lebih dari ini berarti ada logam atau magnet di dekat HP. */
    private static final double GANGGUAN = 0.4;
    private static final int HIJAU = 0xFF5BD38A, KUNING = 0xFFF8D58B, MERAH = 0xFFFF8A80;

    private final KompasView kompas = akar.findViewById(R.id.ly_kompas);
    private final TextView petunjuk = akar.findViewById(R.id.ly_petunjuk);
    private final TextView derajat = akar.findViewById(R.id.ly_derajat);
    private final TextView akurasi = akar.findViewById(R.id.ly_akurasi);
    private final View titik = akar.findViewById(R.id.ly_titik);
    private final SensorManager sensor = (SensorManager) layar.getSystemService(Context.SENSOR_SERVICE);
    private final float[] matriks = new float[9], putar = new float[9];
    private float[] gravitasi, magnet;
    private boolean pakaiRotasi;
    private double kiblat, deklinasi, medan;
    private double timur, utara, kuat;
    private int mutu = -1;
    private boolean tepat;

    BagianKiblat(LayarShalat l) {
        super(l, R.layout.ly_bagian_kiblat);
        akar.findViewById(R.id.ly_kalibrasi).setOnClickListener(v -> new AlertDialog.Builder(l, android.R.style.Theme_DeviceDefault_Light_Dialog_Alert)
            .setTitle(R.string.ly_kalibrasi)
            .setMessage(R.string.ly_kalibrasi_isi)
            .setPositiveButton(R.string.ly_mengerti, null)
            .show());
    }

    @Override
    void mulai() {
        henti();
        Kota k = layar.setelan.kota;
        Bahasa b = layar.setelan.bahasa;
        kiblat = Kiblat.arah(k.lintang, k.bujur);
        GeomagneticField g = new GeomagneticField((float) k.lintang, (float) k.bujur, 0, System.currentTimeMillis());
        deklinasi = g.getDeclination();
        medan = g.getFieldStrength() / 1000; // nT ke µT, satuan sensor
        timur = utara = kuat = 0;
        gravitasi = magnet = null;
        mutu = -1;
        tepat = false;
        kompas.aturMataAngin(layar.getResources().getStringArray(R.array.ly_mata_angin));
        kompas.atur(0, kiblat, false);
        ((TextView) akar.findViewById(R.id.ly_dari)).setText(layar.getString(R.string.ly_kiblat_dari, b.kota(k), sudut(kiblat)));
        derajat.setText(sudut(kiblat));

        Sensor m = sensor.getDefaultSensor(Sensor.TYPE_MAGNETIC_FIELD);
        Sensor rotasi = sensor.getDefaultSensor(Sensor.TYPE_ROTATION_VECTOR);
        Sensor a = sensor.getDefaultSensor(Sensor.TYPE_ACCELEROMETER);
        boolean ada = m != null && (rotasi != null || a != null);
        int perlu = ada ? View.VISIBLE : View.GONE;
        akar.findViewById(R.id.ly_baris_akurasi).setVisibility(perlu);
        akar.findViewById(R.id.ly_saran).setVisibility(perlu);
        petunjuk.setText(ada ? R.string.ly_membaca : R.string.ly_tanpa_kompas);
        akurasi.setText("");
        if (!ada) return;
        pakaiRotasi = rotasi != null;
        sensor.registerListener(this, pakaiRotasi ? rotasi : a, SensorManager.SENSOR_DELAY_GAME);
        sensor.registerListener(this, m, SensorManager.SENSOR_DELAY_GAME);
    }

    @Override
    void henti() {
        sensor.unregisterListener(this);
    }

    @Override
    public void onAccuracyChanged(Sensor s, int n) {
        if (s.getType() == Sensor.TYPE_MAGNETIC_FIELD) mutu = n;
    }

    @Override
    public void onSensorChanged(SensorEvent e) {
        switch (e.sensor.getType()) {
            case Sensor.TYPE_ROTATION_VECTOR:
                SensorManager.getRotationMatrixFromVector(matriks, e.values);
                arahkan();
                break;
            case Sensor.TYPE_ACCELEROMETER:
                gravitasi = e.values.clone();
                break;
            case Sensor.TYPE_MAGNETIC_FIELD:
                magnet = e.values.clone();
                double n = Math.sqrt(magnet[0] * magnet[0] + magnet[1] * magnet[1] + magnet[2] * magnet[2]);
                kuat = kuat == 0 ? n : kuat + (n - kuat) * HALUS;
                mutu = e.accuracy;
                if (!pakaiRotasi && gravitasi != null && SensorManager.getRotationMatrix(matriks, null, gravitasi, magnet)) arahkan();
                break;
            default:
        }
    }

    private void arahkan() {
        // Sumbu sensor mengikuti badan HP; disesuaikan bila layar sedang diputar.
        int x = SensorManager.AXIS_X, y = SensorManager.AXIS_Y;
        switch (layar.getWindowManager().getDefaultDisplay().getRotation()) {
            case Surface.ROTATION_90: x = SensorManager.AXIS_Y; y = SensorManager.AXIS_MINUS_X; break;
            case Surface.ROTATION_180: x = SensorManager.AXIS_MINUS_X; y = SensorManager.AXIS_MINUS_Y; break;
            case Surface.ROTATION_270: x = SensorManager.AXIS_MINUS_Y; y = SensorManager.AXIS_X; break;
            default:
        }
        SensorManager.remapCoordinateSystem(matriks, x, y, putar);
        double[] h = Kiblat.hadap(putar);
        boolean awal = timur == 0 && utara == 0;
        timur += (h[0] - timur) * (awal ? 1 : HALUS);
        utara += (h[1] - utara) * (awal ? 1 : HALUS);
        tampilkan(Kiblat.sudut(timur, utara) + deklinasi);
    }

    /** @param hadap arah sisi atas HP dari utara sejati */
    void tampilkan(double hadap) {
        double s = Kiblat.selisih(hadap, kiblat);
        boolean ganggu = kuat > 0 && Math.abs(kuat - medan) > medan * GANGGUAN;
        boolean ragu = ganggu || mutu == SensorManager.SENSOR_STATUS_UNRELIABLE || mutu == SensorManager.SENSOR_STATUS_ACCURACY_LOW;
        // Batas keluar sedikit lebih lebar supaya tulisan tidak berkedip di tepi.
        boolean kini = Math.abs(s) <= (tepat ? Kiblat.TEPAT + 1 : Kiblat.TEPAT);
        if (kini && !tepat && !ragu) kompas.performHapticFeedback(HapticFeedbackConstants.LONG_PRESS);
        tepat = kini;
        kompas.atur(hadap, kiblat, tepat && !ragu);
        derajat.setText(sudut(Kiblat.bulatkan(hadap)));
        if (tepat) petunjuk.setText(ragu ? R.string.ly_kira_kira : R.string.ly_menghadap);
        else petunjuk.setText(layar.getString(s > 0 ? R.string.ly_ke_kanan : R.string.ly_ke_kiri, sudut(Math.abs(s))));
        petunjuk.setTextColor(layar.getColor(tepat && !ragu ? R.color.ws_emas : R.color.ws_putih));

        boolean baik = mutu == SensorManager.SENSOR_STATUS_ACCURACY_HIGH;
        akurasi.setText(ganggu ? R.string.ly_ada_logam : ragu ? R.string.ly_akurasi_rendah : baik ? R.string.ly_akurasi_baik : R.string.ly_akurasi_sedang);
        ((GradientDrawable) titik.getBackground().mutate()).setColor(ragu ? MERAH : baik ? HIJAU : KUNING);
    }

    /** Untuk uji: keadaan sensor magnet tanpa HP sungguhan. */
    void aturMutu(int mutu, double kuat) {
        this.mutu = mutu;
        this.kuat = kuat;
    }

    private String sudut(double n) {
        return "\u2066" + layar.setelan.bahasa.angka(Math.round(n) % 360 + "°") + "\u2069";
    }
}
