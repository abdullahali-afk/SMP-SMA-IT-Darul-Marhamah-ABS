-- =====================================================================
--  Guru Wali (pembimbing santri)
--  Setiap santri bisa punya satu Guru Wali. Pembagiannya diatur Bidang
--  Kurikulum programnya (atau admin) di Panel Admin → Bidang Kurikulum →
--  Guru Wali. Guru melihat santri bimbingannya di Portal Guru.
--  Cara pakai: Supabase → SQL Editor → New query → tempel semua → Run.
--  Aman dijalankan ulang. Butuh aplikasi-guru.sql dan kurikulum.sql.
-- =====================================================================

alter table public.ag_siswa add column if not exists guru_wali uuid references auth.users on delete set null;
create index if not exists ag_siswa_guru_wali on public.ag_siswa(guru_wali);

-- Hanya admin / Bidang Kurikulum program kelasnya yang boleh mengubah Guru Wali.
-- (Wali kelas tetap boleh mengubah nama/NIS santri, tapi Guru Walinya dijaga.)
create or replace function public.ag_jaga_guru_wali() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if public.adalah_admin() or public.ag_kurikulum_kelas(new.kelas_id) then return new; end if;
  if tg_op = 'INSERT' then new.guru_wali := null;
  else new.guru_wali := old.guru_wali; end if;
  return new;
end $$;
drop trigger if exists jaga_guru_wali on public.ag_siswa;
create trigger jaga_guru_wali before insert or update on public.ag_siswa
  for each row execute function public.ag_jaga_guru_wali();

notify pgrst, 'reload schema';
