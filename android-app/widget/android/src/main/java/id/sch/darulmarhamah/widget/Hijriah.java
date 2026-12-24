package id.sch.darulmarhamah.widget;

import android.icu.util.Calendar;
import android.icu.util.IslamicCalendar;

/**
 * Tanggal Hijriah yang sama dengan salat.dewansyariah.com: awal bulan menurut SK Dewan Syariah Wahdah Islamiyah
 * ({@link Aturan}); bulan yang belum ditetapkan memakai kalender Ummul Qura dan dapat bergeser.
 */
final class Hijriah {
    static final int MUHARRAM = 1, RAMADAN = 9, SYAWAL = 10, ZULHIJAH = 12;
    private static final String[] BULAN = {
        "Muharram", "Safar", "Rabiul Awal", "Rabiul Akhir", "Jumadil Awal", "Jumadil Akhir",
        "Rajab", "Syakban", "Ramadan", "Syawal", "Zulkaidah", "Zulhijah",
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
    static Hijriah dari(long hari, Aturan a) {
        IslamicCalendar c = Aturan.ummulQura();
        c.setTimeInMillis(hari * 86400000L + 43200000L);
        int bulan = c.get(Calendar.YEAR) * 12 + c.get(Calendar.MONTH);
        // Awal bulan menurut SK bisa sedikit lebih cepat atau lambat daripada Ummul Qura.
        if (hari < a.awal(bulan)) bulan--;
        else if (hari >= a.awal(bulan + 1)) bulan++;
        return new Hijriah((int) (hari - a.awal(bulan)) + 1, bulan % 12 + 1, bulan / 12);
    }

    @Override
    public String toString() {
        return tanggal + " " + BULAN[bulan - 1] + " " + tahun + " H";
    }
}
