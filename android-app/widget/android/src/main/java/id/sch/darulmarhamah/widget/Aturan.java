package id.sch.darulmarhamah.widget;

import android.icu.util.Calendar;
import android.icu.util.IslamicCalendar;
import android.icu.util.TimeZone;
import java.util.GregorianCalendar;
import java.util.HashMap;
import java.util.Map;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

/**
 * Aturan jadwal salat.dewansyariah.com (Dewan Syariah Wahdah Islamiyah): sudut matahari, ihtiyat, dan awal bulan
 * Hijriah menurut Surat Keputusan mereka. Situs itu menuliskannya di blok {@code const CFG={...};} pada halamannya;
 * blok itulah yang dibaca, sehingga perubahan di situs diikuti tanpa APK baru.
 */
final class Aturan {
    private static final String[] NAMA_IHTIYAT = {"subuh", "duha", "zuhur", "asar", "magrib", "isya"};
    private static final String ANGKA = "\\s*:\\s*(-?\\d+(?:\\.\\d+)?)";
    private static final int BATAS_GESER_BULAN = 3;

    /** Isi blok pada 24 Desember 2026, dipakai sebelum HP pernah terhubung ke situs. */
    static final Aturan BAWAAN = baca("const CFG={sudutSubuh:17.5,sudutIsya:18,"
        + "ihtiyat:{subuh:0,duha:0,zuhur:4,asar:0,magrib:2,isya:0},duhaSetelahTerbit:15,"
        + "awalBulan:{'1448-6':'2026-11-11'}};");

    /** Blok aslinya, untuk disimpan di HP. */
    final String teks;
    final double sudutSubuh;
    final double sudutIsya;
    final int duhaSetelahTerbit;
    final int[] ihtiyat = new int[6];
    private final Map<Integer, Long> awalBulan = new HashMap<>();

    private Aturan(String teks) {
        this.teks = teks;
        String isi = teks.replaceAll("(?s)/\\*.*?\\*/", "").replaceAll("//[^\\n]*", "");
        sudutSubuh = angka(isi, "sudutSubuh", 10, 22);
        sudutIsya = angka(isi, "sudutIsya", 10, 22);
        duhaSetelahTerbit = (int) angka(isi, "duhaSetelahTerbit", 1, 60);
        String menit = kurung(isi, "ihtiyat");
        for (int i = 0; i < 6; i++) ihtiyat[i] = (int) angka(menit, NAMA_IHTIYAT[i], -15, 15);
        Matcher m = Pattern.compile("['\"](\\d{4})-(\\d{1,2})['\"]\\s*:\\s*['\"](\\d{4})-(\\d{2})-(\\d{2})['\"]")
            .matcher(kurung(isi, "awalBulan"));
        while (m.find()) {
            int tahun = Integer.parseInt(m.group(1)), bulan = Integer.parseInt(m.group(2));
            long hari = masehi(m.group(3), m.group(4), m.group(5));
            if (bulan < 1 || bulan > 12 || Math.abs(hari - awalHisab(tahun * 12 + bulan - 1)) > BATAS_GESER_BULAN) {
                throw new IllegalArgumentException("Awal bulan tidak wajar: " + m.group());
            }
            awalBulan.put(tahun * 12 + bulan - 1, hari);
        }
    }

    /** Membaca aturan dari halaman situs (atau dari blok yang tersimpan). Null bila tidak ditemukan atau tidak wajar. */
    static Aturan baca(String halaman) {
        Matcher m = Pattern.compile("const\\s+CFG\\s*=\\s*\\{.*?\\}\\s*;", Pattern.DOTALL).matcher(halaman);
        if (!m.find()) return null;
        try {
            return new Aturan(m.group());
        } catch (IllegalArgumentException e) {
            return null;
        }
    }

    private static double angka(String isi, String nama, double min, double maks) {
        Matcher m = Pattern.compile("\\b" + nama + ANGKA).matcher(isi);
        if (!m.find()) throw new IllegalArgumentException(nama + " tidak ada");
        double n = Double.parseDouble(m.group(1));
        if (n < min || n > maks) throw new IllegalArgumentException(nama + " tidak wajar: " + n);
        return n;
    }

    private static String kurung(String isi, String nama) {
        Matcher m = Pattern.compile("\\b" + nama + "\\s*:\\s*\\{([^}]*)\\}").matcher(isi);
        if (!m.find()) throw new IllegalArgumentException(nama + " tidak ada");
        return m.group(1);
    }

    private static long masehi(String tahun, String bulan, String tanggal) {
        GregorianCalendar c = new GregorianCalendar(java.util.TimeZone.getTimeZone("UTC"));
        c.clear();
        c.setLenient(false); // tanggal yang tidak ada (mis. 31 Februari) ditolak
        c.set(Integer.parseInt(tahun), Integer.parseInt(bulan) - 1, Integer.parseInt(tanggal));
        return Math.floorDiv(c.getTimeInMillis(), 86400000L);
    }

    /** Hari pertama sebuah bulan; {@code bulan} = tahun * 12 + (nomor bulan - 1). Tanpa SK dipakai kalender Ummul Qura. */
    long awal(int bulan) {
        Long sk = awalBulan.get(bulan);
        return sk != null ? sk : awalHisab(bulan);
    }

    private static long awalHisab(int bulan) {
        IslamicCalendar c = ummulQura();
        c.set(bulan / 12, bulan % 12, 1, 12, 0, 0);
        return Math.floorDiv(c.getTimeInMillis(), 86400000L);
    }

    static IslamicCalendar ummulQura() {
        IslamicCalendar c = new IslamicCalendar(TimeZone.GMT_ZONE);
        c.setCalculationType(IslamicCalendar.CalculationType.ISLAMIC_UMALQURA);
        c.set(Calendar.MILLISECOND, 0);
        return c;
    }
}
