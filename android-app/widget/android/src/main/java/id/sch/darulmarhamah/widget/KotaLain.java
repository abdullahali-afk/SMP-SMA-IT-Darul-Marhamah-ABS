package id.sch.darulmarhamah.widget;

import android.content.Context;
import android.content.SharedPreferences;
import java.util.ArrayList;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Set;
import java.util.TimeZone;

/**
 * Kota di bagian "Kota lain". Makkah dan Madinah memakai aturan Ummul Qura (Subuh 18,5°, Isya 90 menit setelah
 * Maghrib, 120 menit pada Ramadan). Al-Quds adalah perkiraan yang mendekati jadwal setempat. Kota di Indonesia
 * memakai jadwal Dewan Syariah.
 */
final class KotaLain {
    private static final long HARI_MS = 86400000L;
    private static final TimeZone SAUDI = TimeZone.getTimeZone("Asia/Riyadh");
    private static final int[] TANPA_IHTIYAT = new int[6];
    /** Maghrib di Al-Quds lebih lambat karena kotanya di ketinggian. */
    private static final int[] IHTIYAT_QUDS = {0, 0, 0, 0, 5, 0};

    final Kota kota;
    final TimeZone zona;
    private final boolean ummulQura;

    private KotaLain(Kota kota, TimeZone zona, boolean ummulQura) {
        this.kota = kota;
        this.zona = zona;
        this.ummulQura = ummulQura;
    }

    /** @param pilihan nama kota Indonesia yang ditambahkan pengguna */
    static List<KotaLain> daftar(Set<String> pilihan) {
        List<KotaLain> d = new ArrayList<>();
        d.add(new KotaLain(new Kota("Makkah", "مكة المكرمة", 21.4225, 39.8262, 3), SAUDI, true));
        d.add(new KotaLain(new Kota("Madinah", "المدينة المنورة", 24.4672, 39.6111, 3), SAUDI, true));
        d.add(new KotaLain(new Kota("Al-Quds", "القدس", 31.7780, 35.2354, 2), TimeZone.getTimeZone("Asia/Jerusalem"), false));
        for (Kota k : Kota.DAFTAR) {
            if (pilihan.contains(k.nama)) d.add(new KotaLain(k, new java.util.SimpleTimeZone(k.zona * 3600000, k.nama), false));
        }
        return d;
    }

    static Set<String> pilihan(Context c) {
        return new LinkedHashSet<>(berkas(c).getStringSet("kota_lain", new LinkedHashSet<>()));
    }

    static void simpan(Context c, Set<String> pilihan) {
        berkas(c).edit().putStringSet("kota_lain", new LinkedHashSet<>(pilihan)).apply();
    }

    private static SharedPreferences berkas(Context c) {
        return c.getSharedPreferences("layar_shalat", Context.MODE_PRIVATE);
    }

    private boolean diIndonesia() {
        return Kota.cari(kota.nama) == kota;
    }

    long hari(long kini) {
        return Math.floorDiv(kini + zona.getOffset(kini), HARI_MS);
    }

    /** Menit sejak tengah malam di kota itu saat ini. */
    int menit(long kini) {
        return (int) (Math.floorMod(kini + zona.getOffset(kini), HARI_MS) / 60000L);
    }

    int[] waktu(long hari, Aturan a) {
        if (diIndonesia()) return WaktuShalat.hitung(hari, kota, a);
        int[] w;
        if (ummulQura) {
            w = WaktuShalat.hitung(hari, kota, 18.5, 18.5, a.duhaSetelahTerbit, TANPA_IHTIYAT);
            w[WaktuShalat.ISYA] = w[WaktuShalat.MAGHRIB] + (Hijriah.dari(hari, a).bulan == Hijriah.RAMADAN ? 120 : 90);
        } else {
            w = WaktuShalat.hitung(hari, kota, 18, 17.5, a.duhaSetelahTerbit, IHTIYAT_QUDS);
            // Waktu musim panas menurut keadaan siang hari itu.
            int geser = (zona.getOffset(hari * HARI_MS + HARI_MS / 2) - kota.zona * 3600000) / 60000;
            for (int i = 0; i < 6; i++) w[i] += geser;
        }
        return w;
    }

    /** Shalat fardu berikutnya sebagai {saat (epoch ms), nomor shalat, menit}. */
    long[] berikut(long kini, Aturan a) {
        for (long h = hari(kini); ; h++) {
            int[] w = waktu(h, a);
            for (int i = 0; i < 6; i++) {
                if (i == WaktuShalat.DHUHA) continue;
                long saat = h * HARI_MS + w[i] * 60000L;
                saat -= zona.getOffset(saat - zona.getRawOffset());
                if (saat > kini) return new long[] {saat, i, w[i]};
            }
        }
    }
}
