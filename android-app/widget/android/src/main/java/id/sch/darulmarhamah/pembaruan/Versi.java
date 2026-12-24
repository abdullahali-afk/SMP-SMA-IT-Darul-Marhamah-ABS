package id.sch.darulmarhamah.pembaruan;

import java.io.IOException;
import org.json.JSONException;
import org.json.JSONObject;

/** Isi berkas versi.json yang diterbitkan bersama setiap APK di Releases. */
final class Versi {
    final String nama;
    final long kode;
    final String sha256;
    final long ukuran;
    final String catatan;

    private Versi(String nama, long kode, String sha256, long ukuran, String catatan) {
        this.nama = nama;
        this.kode = kode;
        this.sha256 = sha256;
        this.ukuran = ukuran;
        this.catatan = catatan;
    }

    static Versi baca(String teks) throws IOException {
        try {
            JSONObject o = new JSONObject(teks);
            Versi v = new Versi(o.getString("versi"), o.getLong("kode"), o.getString("sha256").toLowerCase(java.util.Locale.ROOT),
                o.getLong("ukuran"), o.optString("catatan").trim());
            // Nama versi dipakai di alamat unduhan, jadi hanya angka dan titik yang diterima.
            if (!v.nama.matches("\\d+(\\.\\d+)*") || !v.sha256.matches("[0-9a-f]{64}") || v.ukuran <= 0) {
                throw new IOException("versi.json tidak sah");
            }
            return v;
        } catch (JSONException e) {
            throw new IOException(e);
        }
    }
}
