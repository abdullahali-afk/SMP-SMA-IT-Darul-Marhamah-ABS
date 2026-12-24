-- =====================================================================
--  Membatalkan batas-baca-program.sql
--  Aturan baca kembali seperti semula: akun guru dan Bidang Kurikulum bisa
--  membaca data kedua program. Tidak ada data sekolah yang berubah.
--  Cara pakai: Supabase → SQL Editor → New query → tempel semua → Run.
-- =====================================================================
begin;

drop policy if exists baca on public.ag_kelas;
create policy baca on public.ag_kelas for select to authenticated using (public.ag_pembaca());
drop policy if exists baca on public.ag_siswa;
create policy baca on public.ag_siswa for select to authenticated using (public.ag_pembaca());
drop policy if exists baca on public.ag_ajar;
create policy baca on public.ag_ajar for select to authenticated using (public.ag_pembaca());
drop policy if exists baca on public.ag_pertemuan;
create policy baca on public.ag_pertemuan for select to authenticated using (public.ag_pembaca());
drop policy if exists baca on public.ag_nilai;
create policy baca on public.ag_nilai for select to authenticated using (public.ag_pembaca());
drop policy if exists baca on public.ag_tugas;
create policy baca on public.ag_tugas for select to authenticated using (public.ag_pembaca());
drop policy if exists baca on public.ag_soal;
create policy baca on public.ag_soal for select to authenticated using (public.ag_pembaca());
drop policy if exists baca on public.ag_dokumen;
create policy baca on public.ag_dokumen for select to authenticated using (public.ag_pembaca());
drop policy if exists baca on public.ag_pengaturan;
create policy baca on public.ag_pengaturan for select to authenticated using (public.ag_pembaca());
drop policy if exists baca on public.ag_ketersediaan;
create policy baca on public.ag_ketersediaan for select to authenticated using (public.ag_pembaca());

drop trigger if exists picu_akses on public.ag_ajar;
drop trigger if exists picu_akses on public.ag_kelas;
drop trigger if exists picu_akses on public.ag_siswa;
drop trigger if exists picu_akses on public.profil;
drop trigger if exists picu_akses on public.peran;
drop trigger if exists pindah_program on public.ag_kelas;
drop trigger if exists pindah_program on public.ag_siswa;

drop function if exists public.ag_picu_akses();
drop function if exists public.ag_kelas_pindah_program();
drop function if exists public.ag_siswa_pindah_program();
drop function if exists public.ag_segarkan_akses(boolean);
drop function if exists public.ag_akses_seharusnya();
drop function if exists public.ag_kelas_bersama();
drop function if exists public.ag_guru_bersama();
drop function if exists public.ag_guru_asal();
drop function if exists public.ag_kelas_baca();
drop function if exists public.ag_pindah_baca();
drop function if exists public.ag_program_baca();
drop function if exists public.ag_baca_semua();
drop table if exists public.ag_akses_program;
drop table if exists public.ag_pindah_program;

-- Batasnya baru dibuka lagi: perbarui waktu baris supaya semua HP mengambilnya secara utuh
update public.ag_kelas set diubah = now();
update public.ag_siswa set diubah = now();
update public.ag_ajar set diubah = now();
update public.ag_pertemuan set diubah = now();

commit;
notify pgrst, 'reload schema';
