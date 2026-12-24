package id.sch.darulmarhamah.widget;

import android.content.Context;
import android.graphics.Canvas;
import android.graphics.Paint;
import android.graphics.Path;
import android.graphics.RadialGradient;
import android.graphics.RectF;
import android.graphics.Shader;
import android.graphics.Typeface;
import android.util.AttributeSet;
import android.view.View;

/** Piringan kompas: berputar mengikuti HP, dengan Ka'bah di arah kiblat dan penanda tetap di atas. */
public class KompasView extends View {
    private final Paint cat = new Paint(Paint.ANTI_ALIAS_FLAG);
    private final Path jalur = new Path();
    private final RectF kotak = new RectF();
    private final int emas, putih, lembut, panel;
    private String[] mataAngin = {};
    private float hadap;
    private float kiblat;
    private boolean tepat;

    public KompasView(Context c, AttributeSet a) {
        super(c, a);
        emas = c.getColor(R.color.ws_emas);
        putih = c.getColor(R.color.ws_putih);
        lembut = c.getColor(R.color.ws_lembut);
        panel = c.getColor(R.color.ws_panel);
    }

    /** Delapan arah searah jarum jam mulai dari utara; boleh kosong. */
    void aturMataAngin(String[] nama) {
        mataAngin = nama;
        invalidate();
    }

    void atur(double hadap, double kiblat, boolean tepat) {
        this.hadap = (float) hadap;
        this.kiblat = (float) kiblat;
        this.tepat = tepat;
        invalidate();
    }

    @Override
    protected void onDraw(Canvas k) {
        float cx = getWidth() / 2f, cy = getHeight() / 2f;
        float u = Math.min(getWidth(), getHeight()) / 200f; // satuan: 1/100 jari-jari
        float r = 84 * u;

        // Penanda tetap: sisi atas HP.
        cat.setStyle(Paint.Style.FILL);
        cat.setColor(tepat ? emas : putih);
        jalur.rewind();
        jalur.moveTo(cx, cy - r - 3 * u);
        jalur.lineTo(cx - 6 * u, cy - r - 13 * u);
        jalur.quadTo(cx, cy - r - 10 * u, cx + 6 * u, cy - r - 13 * u);
        jalur.close();
        k.drawPath(jalur, cat);

        k.save();
        k.translate(cx, cy);
        cat.setShader(new RadialGradient(0, 0, r, tepat ? 0xFF14609A : 0xFF0D4A7C, panel, Shader.TileMode.CLAMP));
        k.drawCircle(0, 0, r, cat);
        cat.setShader(null);
        cat.setStyle(Paint.Style.STROKE);
        cat.setStrokeWidth((tepat ? 2.4f : 1) * u);
        cat.setColor(tepat ? emas : 0x73F8D58B);
        k.drawCircle(0, 0, r, cat);

        k.rotate(-hadap);
        cat.setStrokeCap(Paint.Cap.ROUND);
        for (int i = 0; i < 72; i++) {
            boolean besar = i % 9 == 0;
            cat.setStrokeWidth((besar ? 2 : 0.8f) * u);
            cat.setColor(besar ? putih : 0x66D6ECF8);
            k.drawLine(0, -r + 4 * u, 0, -r + (besar ? 11 : 7) * u, cat);
            k.rotate(5);
        }
        cat.setStyle(Paint.Style.FILL);
        cat.setTextAlign(Paint.Align.CENTER);
        for (int i = 0; i < mataAngin.length; i++) {
            boolean pokok = i % 2 == 0;
            cat.setTypeface(pokok ? Typeface.DEFAULT_BOLD : Typeface.DEFAULT);
            cat.setTextSize((pokok ? 11 : 7.5f) * u);
            cat.setColor(i == 0 ? emas : pokok ? putih : lembut);
            k.drawText(mataAngin[i], 0, -r + 23 * u, cat);
            k.rotate(45);
        }

        k.rotate(kiblat);
        cat.setShader(new android.graphics.LinearGradient(0, 0, 0, -34 * u, 0x00F8D58B, emas, Shader.TileMode.CLAMP));
        jalur.rewind();
        jalur.moveTo(0, -36 * u);
        jalur.quadTo(5 * u, -14 * u, 0, 0);
        jalur.quadTo(-5 * u, -14 * u, 0, -36 * u);
        k.drawPath(jalur, cat);
        cat.setShader(null);
        kabah(k, 0, -48 * u, 10 * u);
        k.restore();
    }

    /** Ka'bah dari depan: kiswah hitam, sabuk emas, dan pintunya. */
    private void kabah(Canvas k, float x, float y, float s) {
        cat.setStyle(Paint.Style.FILL);
        cat.setColor(tepat ? emas : 0x40F8D58B);
        k.drawCircle(x, y, s * 1.7f, cat);
        kotak.set(x - s, y - s, x + s, y + s);
        cat.setColor(0xFF0B0F14);
        k.drawRoundRect(kotak, s * 0.12f, s * 0.12f, cat);
        cat.setColor(emas);
        k.drawRect(x - s, y - s * 0.55f, x + s, y - s * 0.27f, cat);
        kotak.set(x + s * 0.22f, y + s * 0.12f, x + s * 0.66f, y + s * 0.88f);
        k.drawRoundRect(kotak, s * 0.08f, s * 0.08f, cat);
    }
}
