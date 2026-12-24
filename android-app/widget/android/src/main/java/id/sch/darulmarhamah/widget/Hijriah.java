package id.sch.darulmarhamah.widget;

import android.icu.util.Calendar;
import android.icu.util.IslamicCalendar;
import android.icu.util.TimeZone;

/**
 * Tanggal Hijriah menurut kalender Kementerian Agama RI (kriteria MABIMS: tinggi hilal 3°, elongasi 6,4°).
 * Awal bulan 1448 sampai Syakban 1449 H sama dengan kalender Kemenag yang sudah terbit; sesudahnya hasil hisab
 * dengan kriteria yang sama. Ramadan, Syawal, dan Zulhijah tetap menunggu sidang isbat: bila berbeda,
 * tanggal bisa digeser di pengaturan widget.
 */
final class Hijriah {
    static final int MUHARRAM = 1, RAMADAN = 9, SYAWAL = 10, ZULHIJAH = 12;
    private static final String[] BULAN = {
        "Muharram", "Safar", "Rabiul Awal", "Rabiul Akhir", "Jumadil Awal", "Jumadil Akhir",
        "Rajab", "Syakban", "Ramadan", "Syawal", "Zulkaidah", "Zulhijah",
    };

    private static final int TAHUN_AWAL = 1448;
    /** 1 Muharram 1448 H = 16 Juni 2026, dalam hari sejak 1-1-1970. */
    private static final long HARI_AWAL = 20620;
    /** Satu baris per tahun, 12 bulan: 1 = 30 hari, 0 = 29 hari. */
    private static final String[] PANJANG = {
        "101010111010", // 1448 H
        "100101011101", // 1449 H
        "010010101101", // 1450 H
        "101001010101", // 1451 H
        "101100101010", // 1452 H
        "101101010101", // 1453 H
        "010101101010", // 1454 H
        "100101110101", // 1455 H
        "001010110110", // 1456 H
        "100101010111", // 1457 H
        "010100010111", // 1458 H
        "011010001011", // 1459 H
        "011100101010", // 1460 H
        "011101010101", // 1461 H
    };

    final int tanggal;
    final int bulan;
    final int tahun;

    private Hijriah(int tanggal, int bulan, int tahun) {
        this.tanggal = tanggal;
        this.bulan = bulan;
        this.tahun = tahun;
    }

    /** {@code hari} = jumlah hari sejak 1-1-1970. */
    static Hijriah dari(long hari) {
        long sisa = hari - HARI_AWAL;
        if (sisa >= 0) {
            for (int t = 0; t < PANJANG.length; t++) {
                for (int b = 0; b < 12; b++) {
                    int panjang = PANJANG[t].charAt(b) == '1' ? 30 : 29;
                    if (sisa < panjang) return new Hijriah((int) sisa + 1, b + 1, TAHUN_AWAL + t);
                    sisa -= panjang;
                }
            }
        }
        // Di luar tabel: kalender Ummul Qura bawaan Android.
        IslamicCalendar c = new IslamicCalendar(TimeZone.GMT_ZONE);
        c.setCalculationType(IslamicCalendar.CalculationType.ISLAMIC_UMALQURA);
        c.setTimeInMillis(hari * 86400000L + 43200000L);
        return new Hijriah(c.get(Calendar.DAY_OF_MONTH), c.get(Calendar.MONTH) + 1, c.get(Calendar.YEAR));
    }

    @Override
    public String toString() {
        return tanggal + " " + BULAN[bulan - 1] + " " + tahun + " H";
    }
}
