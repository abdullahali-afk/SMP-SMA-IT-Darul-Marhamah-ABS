package id.sch.darulmarhamah.widget;

import android.content.Context;
import android.graphics.Canvas;
import android.graphics.Paint;
import android.graphics.RadialGradient;
import android.graphics.RectF;
import android.graphics.Shader;
import android.graphics.Typeface;
import android.util.AttributeSet;
import android.view.View;

/** Jam jarum. Busur di tepinya membentang dari shalat terakhir ke shalat berikutnya; bagian emas sudah berlalu. */
public class JamView extends View {
    private static final float SETENGAH_HARI = 43200f;
    private final Paint cat = new Paint(Paint.ANTI_ALIAS_FLAG);
    private final RectF kotak = new RectF();
    private final int emas, putih, lembut, panel;
    private String[] angka = {"12", "3", "6", "9"};
    private int detik;
    private float lalu;
    private float sisa;

    public JamView(Context c, AttributeSet a) {
        super(c, a);
        emas = c.getColor(R.color.ws_emas);
        putih = c.getColor(R.color.ws_putih);
        lembut = c.getColor(R.color.ws_lembut);
        panel = c.getColor(R.color.ws_panel);
    }

    void aturAngka(Bahasa b) {
        for (int i = 0; i < 4; i++) angka[i] = b.angka(i == 0 ? "12" : "" + i * 3);
        invalidate();
    }

    /** @param detik detik sejak tengah malam; {@code lalu} dan {@code sisa} = detik sejak dan menuju waktu shalat */
    void atur(int detik, long lalu, long sisa) {
        this.detik = detik;
        this.lalu = lalu;
        this.sisa = sisa;
        invalidate();
    }

    @Override
    protected void onDraw(Canvas k) {
        float u = Math.min(getWidth(), getHeight()) / 200f, r = 92 * u;
        k.save();
        k.translate(getWidth() / 2f, getHeight() / 2f);
        cat.setStyle(Paint.Style.FILL);
        cat.setShader(new RadialGradient(0, 0, r, 0xFF0D4A7C, panel, Shader.TileMode.CLAMP));
        k.drawCircle(0, 0, r, cat);
        cat.setShader(null);

        kotak.set(-r, -r, r, r);
        cat.setStyle(Paint.Style.STROKE);
        cat.setStrokeCap(Paint.Cap.ROUND);
        cat.setStrokeWidth(3 * u);
        float kini = detik % SETENGAH_HARI / SETENGAH_HARI * 360 - 90;
        float sudutLalu = Math.min(359, lalu / SETENGAH_HARI * 360), sudutSisa = sisa / SETENGAH_HARI * 360;
        cat.setColor(0x59D6ECF8);
        k.drawArc(kotak, kini, Math.min(sudutSisa, 359 - sudutLalu), false, cat);
        cat.setColor(emas);
        k.drawArc(kotak, kini - sudutLalu, sudutLalu, false, cat);

        cat.setStyle(Paint.Style.FILL);
        cat.setTextAlign(Paint.Align.CENTER);
        cat.setTypeface(Typeface.DEFAULT_BOLD);
        cat.setTextSize(15 * u);
        float tengah = -(cat.ascent() + cat.descent()) / 2;
        for (int i = 0; i < 12; i++) {
            double s = Math.toRadians(i * 30);
            float x = (float) Math.sin(s) * 74 * u, y = -(float) Math.cos(s) * 74 * u;
            cat.setColor(i % 3 == 0 ? putih : emas);
            if (i % 3 == 0) k.drawText(angka[i / 3], x, y + tengah, cat);
            else k.drawCircle(x, y, 2.4f * u, cat);
        }

        // Jarum tidak menjulur ke belakang poros.
        jarum(k, detik % SETENGAH_HARI / SETENGAH_HARI, 38 * u, 6 * u, putih);
        jarum(k, detik % 3600 / 3600f, 58 * u, 3.6f * u, lembut);
        jarum(k, detik % 60 / 60f, 64 * u, 1.3f * u, emas);
        cat.setStyle(Paint.Style.FILL);
        k.drawCircle(0, 0, 4.4f * u, cat);
        k.restore();
    }

    private void jarum(Canvas k, float putaran, float panjang, float tebal, int warna) {
        double s = putaran * 2 * Math.PI;
        cat.setStyle(Paint.Style.STROKE);
        cat.setStrokeWidth(tebal);
        cat.setColor(warna);
        k.drawLine(0, 0, (float) Math.sin(s) * panjang, -(float) Math.cos(s) * panjang, cat);
    }
}
