-- =====================================================================
--  Batas BACA data antarprogram (Tahfizh / Takhassus)
--
--  Sebelum berkas ini: akun guru dan Bidang Kurikulum hanya bisa MENGUBAH
--  data programnya, tetapi server masih mengizinkan mereka MEMBACA data
--  kedua program. Berkas ini menutup celah baca itu di server.
--
--  Sesudah dijalankan:
--  • Admin: tetap melihat semuanya.
--  • Bidang Kurikulum satu program: hanya kelas, santri, pembagian, jadwal,
--    RPS, daftar hadir, nilai, tugas, soal, dan pengaturan programnya.
--    Pengecualian: bila seorang guru mengajar di kedua program, kelas (nama)
--    dan pembagian mengajar guru itu di program lain tetap terbaca, supaya
--    jadwalnya tidak bentrok. Santri dan nilainya tidak ikut terbaca.
--  • Bidang Kurikulum "Semua program": tetap melihat keduanya.
--  • Guru: program asalnya, ditambah program tempat ia mengajar, menjadi wali
--    kelas, atau menjadi Guru Wali. Guru dua program melihat keduanya. Isian
--    miliknya sendiri selalu terbaca.
--  • Guru yang berhenti di program lain masih bisa membaca program itu 7 hari,
--    supaya HP-nya sempat menerima kabar perubahan. Setelah itu tertutup.
--    Begitu juga santri atau kelas yang dipindah admin ke program lain: program
--    lamanya masih melihat baris itu 7 hari, supaya hilang dari daftarnya.
--  • Daftar NAMA guru tetap terlihat di kedua program, karena diperlukan
--    untuk membagi pelajaran kepada guru program lain.
--
--  Aturan menambah, mengubah, dan menghapus data TIDAK diubah. Tidak ada
--  data yang dihapus. Portal Guru dan Panel Admin tidak perlu diperbarui.
--
--  Cara pakai: Supabase → SQL Editor → New query → tempel semua → Run.
--  Jalankan SETELAH aplikasi-guru.sql, kurikulum.sql, dan guru-wali.sql.
--  Aman dijalankan ulang. Untuk membatalkan: batas-baca-program-batal.sql.
--  PENTING: menjalankan ulang aplikasi-guru.sql atau kurikulum.sql membuka
--  lagi celah ini, jadi jalankan berkas ini lagi sesudahnya.
-- =====================================================================
begin;

-- ---------- 1. Catatan: siapa boleh membaca program apa ----------
-- Diisi otomatis oleh server. program '*' = semua program.
create table if not exists public.ag_akses_program (
  pengguna uuid not null references auth.users on delete cascade,
  program  text not null,
  berakhir timestamptz,           -- null = masih berlaku
  primary key (pengguna, program)
);
alter table public.ag_akses_program enable row level security;   -- tanpa policy: tidak bisa dibuka dari aplikasi
revoke all on public.ag_akses_program from public, anon, authenticated;

-- Santri dan kelas yang baru pindah program
create table if not exists public.ag_pindah_program (
  id           uuid not null,        -- santri atau kelas
  program_lama text not null,
  pada         timestamptz not null default now(),
  primary key (id, program_lama)
);
alter table public.ag_pindah_program enable row level security;
revoke all on public.ag_pindah_program from public, anon, authenticated;

-- Hak baca menurut keadaan data saat ini
create or replace function public.ag_akses_seharusnya() returns table (pengguna uuid, program text)
language sql stable security definer set search_path = public as $$
  with orang as (
    select p.id, coalesce(p.program_ppdb, '') as prog, '*' = any(r.akses) as admin, 'kurikulum' = any(r.akses) as kur
      from public.profil p join public.peran r on r.kode = p.peran
     where p.aktif and r.akses && array['*', 'aplikasi_guru', 'kurikulum']
  ), guru as (select id from orang where not admin and not kur)
  select id, '*' from orang where admin or (kur and prog = '')
  union select id, prog from orang where not admin and prog <> ''
  union select a.guru_id, k.program from public.ag_ajar a join guru g on g.id = a.guru_id
          join public.ag_kelas k on k.id = a.kelas_id where not a.dihapus and not k.dihapus
  union select k.wali, k.program from public.ag_kelas k join guru g on g.id = k.wali where not k.dihapus
  union select s.guru_wali, k.program from public.ag_siswa s join guru g on g.id = s.guru_wali
          join public.ag_kelas k on k.id = s.kelas_id where not s.dihapus and not k.dihapus
$$;

-- Samakan catatan dengan keadaan sekarang. Portal Guru hanya mengambil baris yang waktunya lebih baru dari
-- sinkron terakhir, jadi saat seseorang mendapat program baru, waktu baris program itu diperbarui supaya
-- kelas dan santri lamanya ikut terambil di HP-nya. Isi barisnya tidak berubah.
create or replace function public.ag_segarkan_akses(p_kabari boolean default true) returns void
language plpgsql security definer set search_path = public as $$
declare v_baru text[]; v_pantau text[];
begin
  delete from public.ag_akses_program where berakhir <= now();
  -- hak yang hilang: guru aktif diberi 7 hari, selain itu langsung ditutup
  update public.ag_akses_program x set berakhir = now() + interval '7 days'
   where x.berakhir is null and x.program <> '*'
     and not exists (select 1 from public.ag_akses_seharusnya() s where s.pengguna = x.pengguna and s.program = x.program)
     and exists (select 1 from public.profil p where p.id = x.pengguna and p.peran = 'guru' and p.aktif);
  delete from public.ag_akses_program x
   where not exists (select 1 from public.ag_akses_seharusnya() s where s.pengguna = x.pengguna and s.program = x.program)
     and (x.berakhir is null or not exists (select 1 from public.profil p where p.id = x.pengguna and p.peran = 'guru' and p.aktif));
  -- hak yang kembali sebelum 7 hari
  update public.ag_akses_program x set berakhir = null
   where x.berakhir is not null
     and exists (select 1 from public.ag_akses_seharusnya() s where s.pengguna = x.pengguna and s.program = x.program);
  -- hak baru
  with baru as (
    insert into public.ag_akses_program (pengguna, program)
    select s.pengguna, s.program from public.ag_akses_seharusnya() s
    on conflict do nothing returning pengguna, program
  )
  select array_agg(distinct b.program), array_agg(distinct b.program) filter (where p.peran <> 'guru')
    into v_baru, v_pantau from baru b join public.profil p on p.id = b.pengguna;
  if p_kabari and v_baru is not null then
    update public.ag_kelas set diubah = now() where '*' = any(v_baru) or program = any(v_baru);
    update public.ag_siswa set diubah = now() where kelas_id in (select id from public.ag_kelas where '*' = any(v_baru) or program = any(v_baru));
  end if;
  if p_kabari and v_pantau is not null then
    update public.ag_ajar set diubah = now() where kelas_id in (select id from public.ag_kelas where '*' = any(v_pantau) or program = any(v_pantau));
    update public.ag_pertemuan set diubah = now() where kelas_id in (select id from public.ag_kelas where '*' = any(v_pantau) or program = any(v_pantau));
  end if;
end $$;

create or replace function public.ag_picu_akses() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  perform public.ag_segarkan_akses();
  return null;
end $$;

-- Kelas yang dipindah ke program lain: santri dan pembagiannya ikut terambil ulang
create or replace function public.ag_kelas_pindah_program() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  delete from public.ag_pindah_program where pada < now() - interval '7 days';
  insert into public.ag_pindah_program (id, program_lama) values (new.id, old.program) on conflict (id, program_lama) do update set pada = now();
  update public.ag_siswa set diubah = now() where kelas_id = new.id;
  update public.ag_ajar set diubah = now() where kelas_id = new.id;
  update public.ag_pertemuan set diubah = now() where kelas_id = new.id;
  return null;
end $$;

create or replace function public.ag_siswa_pindah_program() returns trigger
language plpgsql security definer set search_path = public as $$
declare v_lama text; v_baru text;
begin
  select program into v_lama from public.ag_kelas where id = old.kelas_id;
  select program into v_baru from public.ag_kelas where id = new.kelas_id;
  if v_lama is distinct from v_baru and v_lama is not null then
    delete from public.ag_pindah_program where pada < now() - interval '7 days';
    insert into public.ag_pindah_program (id, program_lama) values (new.id, v_lama) on conflict (id, program_lama) do update set pada = now();
  end if;
  return null;
end $$;

-- Pengisian pertama: semua HP sudah punya datanya, jadi waktu baris tidak perlu diperbarui
select public.ag_segarkan_akses(false);

drop trigger if exists picu_akses on public.ag_ajar;
create trigger picu_akses after insert or delete or update of guru_id, kelas_id, dihapus on public.ag_ajar
  for each statement execute function public.ag_picu_akses();
drop trigger if exists picu_akses on public.ag_kelas;
create trigger picu_akses after insert or delete or update of wali, program, dihapus on public.ag_kelas
  for each statement execute function public.ag_picu_akses();
drop trigger if exists picu_akses on public.ag_siswa;
create trigger picu_akses after insert or delete or update of guru_wali, kelas_id, dihapus on public.ag_siswa
  for each statement execute function public.ag_picu_akses();
drop trigger if exists picu_akses on public.profil;
create trigger picu_akses after insert or delete or update of peran, aktif, program_ppdb on public.profil
  for each statement execute function public.ag_picu_akses();
drop trigger if exists picu_akses on public.peran;
create trigger picu_akses after insert or delete or update of akses on public.peran
  for each statement execute function public.ag_picu_akses();
drop trigger if exists pindah_program on public.ag_kelas;
create trigger pindah_program after update on public.ag_kelas
  for each row when (old.program is distinct from new.program) execute function public.ag_kelas_pindah_program();
drop trigger if exists pindah_program on public.ag_siswa;
create trigger pindah_program after update on public.ag_siswa
  for each row when (old.kelas_id is distinct from new.kelas_id) execute function public.ag_siswa_pindah_program();

-- ---------- 2. Pertanyaan yang dipakai aturan baca (sekali hitung per permintaan) ----------
create or replace function public.ag_baca_semua() returns boolean
language sql stable security definer set search_path = public as $$
  select public.adalah_admin() or (public.boleh('kurikulum') and public.program_saya() = '')
$$;
create or replace function public.ag_program_baca() returns text[]
language sql stable security definer set search_path = public as $$
  select coalesce(array_agg(x.program), '{}') from public.ag_akses_program x
   where x.pengguna = auth.uid() and (x.berakhir is null or x.berakhir > now()) and public.ag_pembaca()
$$;
create or replace function public.ag_kelas_baca() returns uuid[]
language sql stable security definer set search_path = public as $$
  select coalesce(array_agg(k.id), '{}') from public.ag_kelas k where k.program = any(public.ag_program_baca())
$$;
create or replace function public.ag_pindah_baca() returns uuid[]
language sql stable security definer set search_path = public as $$
  select coalesce(array_agg(x.id), '{}') from public.ag_pindah_program x
   where x.pada > now() - interval '7 days' and x.program_lama = any(public.ag_program_baca())
$$;
-- Hanya untuk Bidang Kurikulum satu program: guru yang juga mengajar di programnya
create or replace function public.ag_guru_bersama() returns uuid[]
language sql stable security definer set search_path = public as $$
  select coalesce(array_agg(distinct a.guru_id), '{}')
    from public.ag_ajar a join public.ag_kelas k on k.id = a.kelas_id
   where public.boleh('kurikulum') and not a.dihapus and not k.dihapus and k.program = public.program_saya()
$$;
create or replace function public.ag_kelas_bersama() returns uuid[]
language sql stable security definer set search_path = public as $$
  select coalesce(array_agg(distinct a.kelas_id), '{}') from public.ag_ajar a
   where not a.dihapus and a.guru_id = any(public.ag_guru_bersama())
$$;
-- Hanya untuk Bidang Kurikulum satu program: guru yang berasal dari programnya
create or replace function public.ag_guru_asal() returns uuid[]
language sql stable security definer set search_path = public as $$
  select coalesce(array_agg(p.id), '{}') from public.profil p
   where public.boleh('kurikulum') and p.program_ppdb = public.program_saya()
$$;

revoke execute on function public.ag_akses_seharusnya(), public.ag_segarkan_akses(boolean), public.ag_picu_akses(), public.ag_kelas_pindah_program(), public.ag_siswa_pindah_program() from public, anon, authenticated;
revoke execute on function public.ag_baca_semua(), public.ag_program_baca(), public.ag_kelas_baca(), public.ag_pindah_baca(), public.ag_guru_bersama(), public.ag_kelas_bersama(), public.ag_guru_asal() from public, anon;
grant execute on function public.ag_baca_semua(), public.ag_program_baca(), public.ag_kelas_baca(), public.ag_pindah_baca(), public.ag_guru_bersama(), public.ag_kelas_bersama(), public.ag_guru_asal() to authenticated;

-- ---------- 3. Aturan baca yang baru ----------
drop policy if exists baca on public.ag_pengaturan;
create policy baca on public.ag_pengaturan for select to authenticated using (
  (select public.ag_baca_semua()) or program = any((select public.ag_program_baca())::text[]));

drop policy if exists baca on public.ag_kelas;
create policy baca on public.ag_kelas for select to authenticated using (
  (select public.ag_baca_semua()) or program = any((select public.ag_program_baca())::text[])
  or id = any((select public.ag_kelas_bersama())::uuid[]) or id = any((select public.ag_pindah_baca())::uuid[]));

drop policy if exists baca on public.ag_siswa;
create policy baca on public.ag_siswa for select to authenticated using (
  (select public.ag_baca_semua()) or kelas_id = any((select public.ag_kelas_baca())::uuid[]) or id = any((select public.ag_pindah_baca())::uuid[]));

drop policy if exists baca on public.ag_ajar;
create policy baca on public.ag_ajar for select to authenticated using (
  (select public.ag_baca_semua()) or (guru_id = (select auth.uid()) and (select public.ag_pembaca()))
  or kelas_id = any((select public.ag_kelas_baca())::uuid[]) or guru_id = any((select public.ag_guru_bersama())::uuid[]));

drop policy if exists baca on public.ag_pertemuan;
create policy baca on public.ag_pertemuan for select to authenticated using (
  (select public.ag_baca_semua()) or (guru_id = (select auth.uid()) and (select public.ag_pembaca()))
  or kelas_id = any((select public.ag_kelas_baca())::uuid[]));

drop policy if exists baca on public.ag_nilai;
create policy baca on public.ag_nilai for select to authenticated using (
  (select public.ag_baca_semua()) or (guru_id = (select auth.uid()) and (select public.ag_pembaca()))
  or kelas_id = any((select public.ag_kelas_baca())::uuid[]));

drop policy if exists baca on public.ag_tugas;
create policy baca on public.ag_tugas for select to authenticated using (
  (select public.ag_baca_semua()) or (guru_id = (select auth.uid()) and (select public.ag_pembaca()))
  or kelas_id = any((select public.ag_kelas_baca())::uuid[]));

-- Bank soal tidak menyebut kelas: pemiliknya, dan Bidang Kurikulum program asal pemiliknya
drop policy if exists baca on public.ag_soal;
create policy baca on public.ag_soal for select to authenticated using (
  (select public.ag_baca_semua()) or (guru_id = (select auth.uid()) and (select public.ag_pembaca()))
  or guru_id = any((select public.ag_guru_asal())::uuid[]));

-- Dokumen: pemiliknya, dan Bidang Kurikulum program kelasnya (atau program asal pemiliknya bila tanpa kelas)
drop policy if exists baca on public.ag_dokumen;
create policy baca on public.ag_dokumen for select to authenticated using (
  (select public.ag_baca_semua()) or (guru_id = (select auth.uid()) and (select public.ag_pembaca()))
  or (ajar_id is null and guru_id = any((select public.ag_guru_asal())::uuid[]))
  or ((select public.boleh('kurikulum')) and ajar_id in (select a.id from public.ag_ajar a where a.kelas_id = any((select public.ag_kelas_baca())::uuid[]))));

-- Hari mengajar guru: Bidang Kurikulum kedua program (dipakai bersama untuk menyusun jadwal) dan guru itu sendiri
drop policy if exists baca on public.ag_ketersediaan;
create policy baca on public.ag_ketersediaan for select to authenticated using (
  (select public.adalah_admin()) or (select public.boleh('kurikulum')) or (guru_id = (select auth.uid()) and (select public.ag_pembaca())));

commit;
notify pgrst, 'reload schema';

-- ---------- 4. Hasil: berapa akun yang boleh membaca tiap program ----------
select case x.program when '*' then 'Semua program' when 'tahfizh' then 'Program Tahfizh' when 'takhassus' then 'Program Takhassus' else x.program end as boleh_membaca,
       r.nama as peran, count(*) as jumlah_akun
  from public.ag_akses_program x join public.profil p on p.id = x.pengguna join public.peran r on r.kode = p.peran
 group by 1, 2 order by 1, 2;
