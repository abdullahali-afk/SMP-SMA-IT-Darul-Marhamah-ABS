package id.sch.darulmarhamah.widget;

import android.content.Context;
import android.view.View;
import java.text.DecimalFormatSymbols;
import java.util.Locale;

/**
 * Tulisan widget. HP berbahasa Arab mendapat widget berbahasa Arab yang disusun dari kanan ke kiri; bahasa lain
 * mendapat widget berbahasa Indonesia dari kiri ke kanan.
 */
final class Bahasa {
    static final Bahasa INDONESIA = new Bahasa(false, '0',
        new String[] {"Subuh", "Dhuha", "Dzuhur", "Ashar", "Maghrib", "Isya"},
        new String[] {"Ahad", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"},
        new String[] {
            "Januari", "Februari", "Maret", "April", "Mei", "Juni",
            "Juli", "Agustus", "September", "Oktober", "November", "Desember",
        },
        new String[] {
            "Muharram", "Safar", "Rabiul Awal", "Rabiul Akhir", "Jumadil Awal", "Jumadil Akhir",
            "Rajab", "Syakban", "Ramadan", "Syawal", "Zulkaidah", "Zulhijah",
        },
        // Penggalan terjemahan Kemenag untuk shalat berikutnya, menurut urutan kolom; Dhuha tidak dihitung mundur.
        new String[][] {
            {"“Sungguh, salat Subuh itu disaksikan (oleh malaikat).”", "QS. Al-Isra: 78"},
            null,
            {"“Tegakkanlah salat untuk mengingat-Ku.”", "QS. Thaha: 14"},
            {"“Peliharalah semua salat (fardu) dan salat Wusta.”", "QS. Al-Baqarah: 238"},
            {"“Hanya dengan mengingat Allah hati akan selalu tenteram.”", "QS. Ar-Ra‘d: 28"},
            {"“Berdirilah karena Allah (dalam salat) dengan khusyuk.”", "QS. Al-Baqarah: 238"},
        },
        new String[] {"Arafah", "Tasu'a", "Asyura", "Ayyamul Bidh", "Senin", "Kamis"},
        "Besok puasa sunnah ", "Hari ini puasa sunnah ", "Selamat Hari Raya Idulfitri", "Selamat Hari Raya Iduladha");

    final boolean arab;
    private final char nol;
    final String[] shalat;
    final String[] hari;
    final String[] bulan;
    final String[] bulanHijriah;
    final String[][] ayat;
    /** Menurut nomor {@code PUASA_...} di {@link Keadaan}. */
    final String[] puasa;
    final String puasaBesok;
    final String puasaHariIni;
    final String idulfitri;
    final String iduladha;

    private Bahasa(boolean arab, char nol, String[] shalat, String[] hari, String[] bulan, String[] bulanHijriah,
            String[][] ayat, String[] puasa, String puasaBesok, String puasaHariIni, String idulfitri, String iduladha) {
        this.arab = arab;
        this.nol = nol;
        this.shalat = shalat;
        this.hari = hari;
        this.bulan = bulan;
        this.bulanHijriah = bulanHijriah;
        this.ayat = ayat;
        this.puasa = puasa;
        this.puasaBesok = puasaBesok;
        this.puasaHariIni = puasaHariIni;
        this.idulfitri = idulfitri;
        this.iduladha = iduladha;
    }

    static Bahasa dari(Context c) {
        Locale l = c.getResources().getConfiguration().getLocales().get(0);
        // Bentuk angka ikut HP (٠١٢ atau 012), sama dengan hitung mundur yang digambar Android.
        return l.getLanguage().equals("ar") ? arab(DecimalFormatSymbols.getInstance(l).getZeroDigit()) : INDONESIA;
    }

    private static Bahasa arab(char nol) {
        return new Bahasa(true, nol,
            new String[] {"الفجر", "الضحى", "الظهر", "العصر", "المغرب", "العشاء"},
            new String[] {"الأحد", "الاثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة", "السبت"},
            new String[] {
                "يناير", "فبراير", "مارس", "أبريل", "مايو", "يونيو",
                "يوليو", "أغسطس", "سبتمبر", "أكتوبر", "نوفمبر", "ديسمبر",
            },
            new String[] {
                "المحرم", "صفر", "ربيع الأول", "ربيع الآخر", "جمادى الأولى", "جمادى الآخرة",
                "رجب", "شعبان", "رمضان", "شوال", "ذو القعدة", "ذو الحجة",
            },
            new String[][] {
                {"﴿إِنَّ قُرْآنَ الْفَجْرِ كَانَ مَشْهُودًا﴾", "الإسراء: ٧٨"},
                null,
                {"﴿وَأَقِمِ الصَّلَاةَ لِذِكْرِي﴾", "طه: ١٤"},
                {"﴿حَافِظُوا عَلَى الصَّلَوَاتِ وَالصَّلَاةِ الْوُسْطَى﴾", "البقرة: ٢٣٨"},
                {"﴿أَلَا بِذِكْرِ اللَّهِ تَطْمَئِنُّ الْقُلُوبُ﴾", "الرعد: ٢٨"},
                {"﴿وَقُومُوا لِلَّهِ قَانِتِينَ﴾", "البقرة: ٢٣٨"},
            },
            new String[] {"يوم عرفة", "تاسوعاء", "عاشوراء", "الأيام البيض", "يوم الاثنين", "يوم الخميس"},
            "غدًا صيام ", "اليوم صيام ", "عيد فطر مبارك", "عيد أضحى مبارك");
    }

    int arah() {
        return arab ? View.LAYOUT_DIRECTION_RTL : View.LAYOUT_DIRECTION_LTR;
    }

    /** Mengganti angka Latin dengan bentuk angka yang dipakai HP. */
    String angka(String teks) {
        if (nol == '0') return teks;
        StringBuilder b = new StringBuilder(teks);
        for (int i = 0; i < b.length(); i++) {
            char x = b.charAt(i);
            if (x >= '0' && x <= '9') b.setCharAt(i, (char) (nol + x - '0'));
        }
        return b.toString();
    }

    String jam(int menit) {
        return angka(WaktuShalat.jam(menit));
    }

    String tanggal(Hijriah h) {
        return angka(h.tanggal + " " + bulanHijriah[h.bulan - 1] + " " + h.tahun + (arab ? " هـ" : " H"));
    }

    String kota(Kota k) {
        return arab ? k.namaArab : k.nama;
    }

    /** Baris di bawah kaligrafi. Dalam bahasa Arab nama shalatnya sudah terbaca di kaligrafi, bila tampil. */
    String berikut(Keadaan k, boolean kaligrafi) {
        String jam = jam(k.waktu[k.berikut]);
        if (arab) return (kaligrafi ? "الصلاة القادمة" : shalat[k.berikut]) + "  " + jam;
        return shalat[k.berikut] + "  " + jam + " " + k.kota.namaZona();
    }

    /** Bertanda + atau −; diisolasi supaya tandanya tetap di kiri angka pada tulisan Arab. */
    String geser(int n) {
        String s = angka(Setelan.tanda(n));
        return arab ? "\u2066" + s + "\u2069" : s;
    }
}
