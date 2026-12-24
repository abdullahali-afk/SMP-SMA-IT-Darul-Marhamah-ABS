package id.sch.darulmarhamah.widget;

import static org.junit.Assert.assertEquals;
import static org.junit.Assert.assertNull;
import static org.junit.Assert.assertTrue;

import java.io.IOException;
import java.io.InputStream;
import java.nio.charset.StandardCharsets;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.ZoneOffset;
import java.util.Arrays;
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

    static String berkas(String nama) throws IOException {
        try (InputStream i = WaktuShalatTest.class.getResourceAsStream("/" + nama)) {
            return new String(i.readAllBytes(), StandardCharsets.UTF_8);
        }
    }

    /** Dibandingkan dengan hasil kode asli salat.dewansyariah.com: waktu semua kota, awal bulan, dan tanggal Hijriah. */
    @Test
    public void samaPersisDenganSitusDewanSyariah() throws IOException {
        int waktu = 0, tanggal = 0;
        StringBuilder beda = new StringBuilder();
        for (String baris : berkas("dewan-syariah.txt").split("\n")) {
            String[] b = baris.split(";");
            String hasil = null, benar = null;
            if (b[0].equals("waktu")) {
                StringBuilder w = new StringBuilder();
                for (int m : WaktuShalat.hitung(hari(b[2]), Kota.cari(b[1]), Aturan.BAWAAN)) w.append(WaktuShalat.jam(m)).append(';');
                hasil = w.toString();
                benar = String.join(";", Arrays.copyOfRange(b, 3, 9)) + ";";
                waktu++;
            } else if (b[0].equals("bulan")) {
                hasil = LocalDate.ofEpochDay(Aturan.BAWAAN.awal(Integer.parseInt(b[1]) * 12 + Integer.parseInt(b[2]) - 1)).toString();
                benar = b[3];
            } else if (b[0].equals("tanggal")) {
                Hijriah h = Hijriah.dari(hari(b[1]), Aturan.BAWAAN);
                hasil = h.tanggal + ";" + h.bulan + ";" + h.tahun;
                benar = b[2] + ";" + b[3] + ";" + b[4];
                tanggal++;
            }
            if (benar != null && !benar.equals(hasil)) beda.append(baris).append(" != ").append(hasil).append('\n');
        }
        assertEquals("", beda.toString());
        assertEquals(9 * Kota.DAFTAR.length, waktu);
        assertTrue(tanggal > 50);
    }

    @Test
    public void aturanBaruDariSitusDiikuti() throws IOException {
        String cfg = berkas("dewan-syariah-cfg.txt");
        Aturan a = Aturan.baca("<script>\n" + cfg + "\nconst LOGO=1;</script>");
        assertEquals(17.5, a.sudutSubuh, 0);
        assertEquals(4, a.ihtiyat[WaktuShalat.DZUHUR]);

        // SK baru: Syakban 1448 maju sehari dari hisab.
        Setelan s = new Setelan();
        s.aturan = Aturan.baca(cfg.replace("'1448-6':'2026-11-11'", "'1448-6':'2026-11-11','1448-8':'2027-01-08'")
            .replace("sudutSubuh:17.5", "sudutSubuh:18").replace("asar:0", "asar:2"));
        assertEquals("29 Rajab 1448 H", pada("2027-01-07T14:00:00", s).hijriah.toString());
        assertEquals("1 Syakban 1448 H", pada("2027-01-08T14:00:00", s).hijriah.toString());
        Keadaan lama = pada("2026-12-24T14:00:00", new Setelan()), baru = pada("2026-12-24T14:00:00", s);
        assertEquals(lama.waktu[WaktuShalat.ASHAR] + 2, baru.waktu[WaktuShalat.ASHAR]);
        assertTrue(baru.waktu[WaktuShalat.SUBUH] < lama.waktu[WaktuShalat.SUBUH]);
    }

    @Test
    public void aturanTidakWajarDitolak() throws IOException {
        String cfg = berkas("dewan-syariah-cfg.txt");
        assertNull(Aturan.baca("<html>Situs dalam perbaikan</html>"));
        assertNull(Aturan.baca(cfg.replace("17.5", "175")));
        assertNull(Aturan.baca(cfg.replace("magrib:2", "maghrib:2")));
        assertNull(Aturan.baca(cfg.replace("2026-11-11", "2026-01-11")));
        assertNull(Aturan.baca(cfg.replace("2026-11-11", "2026-11-31")));
    }

    @Test
    public void urutanWaktuBenarDiSemuaKota() {
        for (Kota k : Kota.DAFTAR) {
            for (long h = hari("2026-01-01"); h < hari("2027-01-01"); h += 7) {
                int[] w = WaktuShalat.hitung(h, k, Aturan.BAWAAN);
                for (int i = 1; i < 6; i++) assertTrue(k + " " + h, w[i] > w[i - 1]);
                assertTrue(k + " " + h, w[0] > 200 && w[2] > 660 && w[2] < 770 && w[5] < 1220);
            }
        }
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

        // Subuh berakhir saat matahari terbit (05:50), bukan saat Dhuha (06:05).
        Keadaan subuh = pada("2026-12-24T05:30:00", s);
        assertEquals(WaktuShalat.SUBUH, subuh.sekarang);
        assertEquals(-1, new Keadaan(subuh.pembaruan, s).sekarang);
        assertEquals(20, (subuh.pembaruan - subuh.kini) / 60000, 1);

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
            Hijriah t = Hijriah.dari(h, Aturan.BAWAAN);
            boolean terlarang = (t.bulan == 10 && t.tanggal == 1) || (t.bulan == 12 && t.tanggal >= 10 && t.tanggal <= 13);
            if (terlarang) for (int n = 0; n < 7; n++) assertEquals(-1, Keadaan.puasaSunnah(t, n));
        }
    }
}
