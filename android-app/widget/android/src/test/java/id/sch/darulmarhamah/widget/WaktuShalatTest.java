package id.sch.darulmarhamah.widget;

import static org.junit.Assert.assertArrayEquals;
import static org.junit.Assert.assertEquals;
import static org.junit.Assert.assertNull;
import static org.junit.Assert.assertTrue;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.ZoneOffset;
import org.junit.Test;
import org.junit.runner.RunWith;
import org.robolectric.RobolectricTestRunner;
import org.robolectric.annotation.Config;

@RunWith(RobolectricTestRunner.class)
@Config(sdk = 34)
public class WaktuShalatTest {
    private static long hari(String tanggal) {
        return LocalDate.parse(tanggal).toEpochDay();
    }

    private static Keadaan pada(String wita, Setelan s) {
        return new Keadaan(LocalDateTime.parse(wita).toInstant(ZoneOffset.ofHours(8)).toEpochMilli(), s);
    }

    /** Jadwal Kota Makassar yang terbit di jadwalsholat.arina.id; selisih paling banyak 1 menit. */
    @Test
    public void samaDenganJadwalMakassar() {
        String[][] jadwal = {
            {"2026-12-01", "04:17", "11:53", "15:19", "18:05", "19:20"},
            {"2026-12-10", "04:20", "11:57", "15:24", "18:09", "19:25"},
            {"2026-12-24", "04:26", "12:04", "15:31", "18:16", "19:32"},
            {"2026-12-31", "04:30", "12:07", "15:34", "18:20", "19:35"},
        };
        int[] kolom = {WaktuShalat.SUBUH, WaktuShalat.DZUHUR, WaktuShalat.ASHAR, WaktuShalat.MAGHRIB, WaktuShalat.ISYA};
        StringBuilder beda = new StringBuilder();
        for (String[] j : jadwal) {
            int[] w = WaktuShalat.hitung(hari(j[0]), Kota.DAFTAR[0]);
            for (int i = 0; i < 5; i++) {
                int benar = Integer.parseInt(j[i + 1].substring(0, 2)) * 60 + Integer.parseInt(j[i + 1].substring(3));
                System.out.println(j[0] + " " + WaktuShalat.NAMA[kolom[i]] + " selisih " + (w[kolom[i]] - benar));
                if (Math.abs(w[kolom[i]] - benar) > 1) {
                    beda.append(j[0]).append(' ').append(WaktuShalat.NAMA[kolom[i]]).append(' ')
                        .append(WaktuShalat.jam(w[kolom[i]])).append(" != ").append(j[i + 1]).append('\n');
                }
            }
        }
        assertEquals("", beda.toString());
    }

    @Test
    public void urutanWaktuBenarDiSemuaKota() {
        for (Kota k : Kota.DAFTAR) {
            for (long h = hari("2026-01-01"); h < hari("2027-01-01"); h += 7) {
                int[] w = WaktuShalat.hitung(h, k);
                for (int i = 1; i < 6; i++) assertTrue(k + " " + h, w[i] > w[i - 1]);
                assertTrue(k + " " + h, w[0] > 200 && w[2] > 660 && w[2] < 770 && w[5] < 1220);
            }
        }
    }

    @Test
    public void awalBulanSesuaiKalenderKemenag() {
        String[] awal = {
            "2026-06-16", "2026-07-16", "2026-08-14", "2026-09-13", "2026-10-12", "2026-11-11",
            "2026-12-10", "2027-01-09", "2027-02-08", "2027-03-10", "2027-04-08", "2027-05-08",
            "2027-06-06", "2027-07-06", "2027-08-04", "2027-09-02", "2027-10-02", "2027-10-31",
            "2027-11-30", "2027-12-29",
        };
        for (int i = 0; i < awal.length; i++) {
            Hijriah h = Hijriah.dari(hari(awal[i]));
            assertArrayEquals(awal[i], new int[] {1, i % 12 + 1, 1448 + i / 12}, new int[] {h.tanggal, h.bulan, h.tahun});
        }
        assertEquals("15 Rajab 1448 H", Hijriah.dari(hari("2026-12-24")).toString());
    }

    @Test
    public void sambungKeUmmulQuraDiLuarTabel() {
        assertEquals(1447, Hijriah.dari(hari("2026-06-01")).tahun);
        Hijriah akhir = Hijriah.dari(hari("2040-01-15")), sesudah = Hijriah.dari(hari("2040-01-20"));
        assertEquals(1461, akhir.tahun);
        assertEquals(1462, sesudah.tahun);
        assertEquals(1, sesudah.bulan);
    }

    @Test
    public void shalatSekarangDanBerikutnya() {
        Setelan s = new Setelan();
        Keadaan siang = pada("2026-12-24T14:00:00", s);
        assertEquals(WaktuShalat.DZUHUR, siang.sekarang);
        assertEquals(WaktuShalat.ASHAR, siang.berikut);
        assertEquals("Kamis, 24 Desember 2026", siang.masehi);
        assertEquals("QS. Al-Baqarah: 238", siang.sumber);
        assertEquals("Hari ini puasa sunnah Ayyamul Bidh", pada("2026-12-24T03:00:00", s).pesan);
        assertEquals("Besok puasa sunnah Ayyamul Bidh", pada("2026-12-23T20:00:00", s).pesan);

        Keadaan pagi = pada("2026-12-24T08:00:00", s);
        assertEquals(-1, pagi.sekarang);
        assertEquals(WaktuShalat.DZUHUR, pagi.berikut);

        Keadaan dini = pada("2026-12-24T01:00:00", s);
        assertEquals(WaktuShalat.ISYA, dini.sekarang);
        assertEquals(WaktuShalat.SUBUH, dini.berikut);

        Keadaan malam = pada("2026-12-24T22:00:00", s);
        assertEquals(WaktuShalat.SUBUH, malam.berikut);
        long besok = LocalDateTime.parse("2026-12-25T00:00:00").toInstant(ZoneOffset.ofHours(8)).toEpochMilli();
        assertEquals(besok, malam.pembaruan);
        assertEquals(besok + malam.waktu[0] * 60000L, malam.target);

        // Tepat saat waktunya masuk, widget langsung beralih.
        Keadaan tepat = new Keadaan(siang.target, s);
        assertEquals(WaktuShalat.ASHAR, tepat.sekarang);
        assertEquals(WaktuShalat.MAGHRIB, tepat.berikut);
    }

    @Test
    public void geserTanggalDanWaktu() {
        Setelan s = new Setelan();
        Keadaan awal = pada("2026-12-24T14:00:00", s);
        s.geserHari = -1;
        s.geserMenit[WaktuShalat.ASHAR] = 3;
        s.geserMenit[WaktuShalat.ISYA] = -2;
        Keadaan geser = pada("2026-12-24T14:00:00", s);
        assertEquals("14 Rajab 1448 H", geser.hijriah.toString());
        assertEquals("Kamis, 24 Desember 2026", geser.masehi);
        assertEquals(awal.waktu[WaktuShalat.ASHAR] + 3, geser.waktu[WaktuShalat.ASHAR]);
        assertEquals(awal.waktu[WaktuShalat.ISYA] - 2, geser.waktu[WaktuShalat.ISYA]);
        assertEquals(awal.waktu[WaktuShalat.SUBUH], geser.waktu[WaktuShalat.SUBUH]);
        assertEquals(awal.target + 180000, geser.target);
    }

    @Test
    public void tidakMenyebutPuasaPadaHariTerlarang() {
        for (long h = hari("2026-06-16"); h < hari("2031-01-01"); h++) {
            Hijriah t = Hijriah.dari(h);
            boolean terlarang = (t.bulan == 10 && t.tanggal == 1) || (t.bulan == 12 && t.tanggal >= 10 && t.tanggal <= 13);
            if (terlarang) for (int n = 0; n < 7; n++) assertNull(Keadaan.puasaSunnah(t, n));
        }
    }
}
