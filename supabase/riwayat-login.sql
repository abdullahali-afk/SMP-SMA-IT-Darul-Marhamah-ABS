-- =====================================================================
--  Riwayat Login Akun (Darul Marhamah ABS)
--  Mencatat setiap kali sebuah akun berhasil masuk (login), untuk halaman
--  Panel Admin → Administrasi → Riwayat Login: siapa yang sudah pernah login,
--  berapa kali, kapan terakhir, dan akun yang belum pernah login sama sekali.
--  Cara pasang: Supabase → SQL Editor → New query → tempel semua isi file ini → Run.
--  Aman dijalankan ulang (catatan yang sudah ada tidak dihapus atau digandakan).
-- =====================================================================

-- ---------- 1. Tabel catatan login ----------
create table if not exists public.riwayat_masuk (
  id        bigserial primary key,
  pengguna  uuid not null references auth.users(id) on delete cascade,
  waktu     timestamptz not null default now(),
  sumber    text not null default 'login',  -- 'login' = tercatat langsung, 'audit'/'sesi' = dari catatan lama Supabase
  sumber_id uuid unique                     -- id catatan audit Supabase (agar tidak tercatat dua kali)
);
create index if not exists riwayat_masuk_pengguna on public.riwayat_masuk (pengguna, waktu desc);

alter table public.riwayat_masuk enable row level security;
-- Hanya admin yang boleh melihat; isinya ditulis otomatis oleh trigger di bawah.
drop policy if exists "riwayat masuk dilihat admin" on public.riwayat_masuk;
create policy "riwayat masuk dilihat admin" on public.riwayat_masuk for select to authenticated
  using (public.adalah_admin());

-- ---------- 2. Catat otomatis setiap login ----------
-- Supabase mengisi auth.users.last_sign_in_at setiap kali akun berhasil masuk
-- (password, link email, dsb.). Perpanjangan sesi otomatis tidak dihitung.
-- Saat admin membuat akun baru, Supabase juga mengisinya sekali: itu dilewati
-- agar akun yang baru dibuat tetap terhitung "belum pernah login".
create or replace function public.catat_riwayat_masuk() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if new.last_sign_in_at is null or new.last_sign_in_at is not distinct from old.last_sign_in_at then
    return new;
  end if;
  if old.last_sign_in_at is null and new.created_at > now() - interval '2 minutes' then
    return new; -- sesi pertama saat akun dibuat, bukan login
  end if;
  insert into public.riwayat_masuk (pengguna, waktu, sumber) values (new.id, new.last_sign_in_at, 'login');
  return new;
exception when others then
  return new; -- pencatatan tidak boleh menggagalkan login
end $$;

drop trigger if exists catat_riwayat_masuk on auth.users;
create trigger catat_riwayat_masuk after update of last_sign_in_at on auth.users
  for each row execute function public.catat_riwayat_masuk();

-- ---------- 3. Ambil login lama dari catatan audit Supabase ----------
-- Supaya login sebelum file ini dijalankan juga terhitung (bila Supabase masih
-- menyimpannya). Hanya mengambil yang lebih lama dari catatan langsung pertama.
create or replace function public.isi_riwayat_masuk_lama() returns integer
language plpgsql security definer set search_path = public as $$
declare
  batas timestamptz := coalesce((select min(waktu) from public.riwayat_masuk where sumber = 'login'), now());
  n integer := 0;
begin
  insert into public.riwayat_masuk (pengguna, waktu, sumber, sumber_id)
  select (a.payload->>'actor_id')::uuid, a.created_at, 'audit', a.id
    from auth.audit_log_entries a
    join auth.users u on u.id::text = a.payload->>'actor_id'
   where a.payload->>'action' = 'login'
     and a.created_at < batas
  on conflict (sumber_id) do nothing;
  get diagnostics n = row_count;
  return n;
exception when others then
  return 0; -- catatan audit tidak tersedia: lewati saja
end $$;
revoke execute on function public.isi_riwayat_masuk_lama() from public, anon, authenticated;
select public.isi_riwayat_masuk_lama() as login_lama_ditambahkan;

-- ---------- 3b. Bila catatan audit kosong: ambil dari sesi Supabase ----------
-- Setiap sesi yang dibuat lebih dari 2 menit setelah akun dibuat = satu login.
-- Ditambah login terakhir (last_sign_in_at) bila belum terwakili oleh sesi.
-- Ini batas bawah: sesi yang sudah keluar/kedaluwarsa tidak lagi tersimpan.
create or replace function public.isi_riwayat_masuk_sesi() returns integer
language plpgsql security definer set search_path = public as $$
declare
  batas timestamptz := coalesce((select min(waktu) from public.riwayat_masuk where sumber = 'login'), now());
  n integer := 0; m integer := 0;
begin
  insert into public.riwayat_masuk (pengguna, waktu, sumber, sumber_id)
  select s.user_id, s.created_at, 'sesi', s.id
    from auth.sessions s join auth.users u on u.id = s.user_id
   where s.created_at > u.created_at + interval '2 minutes' and s.created_at < batas
  on conflict (sumber_id) do nothing;
  get diagnostics n = row_count;
  insert into public.riwayat_masuk (pengguna, waktu, sumber, sumber_id)
  select u.id, u.last_sign_in_at, 'sesi', md5(u.id::text || u.last_sign_in_at::text)::uuid
    from auth.users u
   where u.last_sign_in_at > u.created_at + interval '2 minutes' and u.last_sign_in_at < batas
     and not exists (select 1 from public.riwayat_masuk r where r.pengguna = u.id
                      and abs(extract(epoch from r.waktu - u.last_sign_in_at)) < 60)
  on conflict (sumber_id) do nothing;
  get diagnostics m = row_count;
  return n + m;
exception when others then
  return 0;
end $$;
revoke execute on function public.isi_riwayat_masuk_sesi() from public, anon, authenticated;
select public.isi_riwayat_masuk_sesi() as login_dari_sesi_ditambahkan;

-- ---------- 4. Data untuk halaman Riwayat Login (khusus admin) ----------
drop function if exists public.admin_riwayat_masuk();
create or replace function public.admin_riwayat_masuk()
returns table (id uuid, email text, nama text, peran text, aktif boolean, jenis text,
               dibuat timestamptz, jumlah bigint, terakhir timestamptz, login_30_hari bigint)
language plpgsql stable security definer set search_path = public as $$
#variable_conflict use_column
begin
  if not public.adalah_admin() then raise exception 'Hanya admin yang boleh melihat riwayat login'; end if;
  return query
  select u.id, u.email::text,
         coalesce(nullif(p.nama, ''), u.raw_user_meta_data->>'nama', '')::text,
         p.peran::text, coalesce(p.aktif, true),
         case when p.id is not null then 'staf'
              when u.raw_user_meta_data->>'jenis' = 'pendaftar' then 'pendaftar'
              else 'lain' end,
         u.created_at,
         coalesce(r.jumlah, 0),
         r.terakhir,
         coalesce(r.baru, 0)
    from auth.users u
    left join public.profil p on p.id = u.id
    left join (select pengguna, count(*) as jumlah, max(waktu) as terakhir,
                      count(*) filter (where waktu > now() - interval '30 days') as baru
                 from public.riwayat_masuk group by pengguna) r on r.pengguna = u.id
   order by r.terakhir desc nulls last, u.created_at;
end $$;
revoke execute on function public.admin_riwayat_masuk() from public, anon;
grant execute on function public.admin_riwayat_masuk() to authenticated;

-- Riwayat lengkap satu akun (dibuka dari tabel)
create or replace function public.admin_riwayat_masuk_akun(akun uuid)
returns table (waktu timestamptz, sumber text)
language plpgsql stable security definer set search_path = public as $$
#variable_conflict use_column
begin
  if not public.adalah_admin() then raise exception 'Hanya admin yang boleh melihat riwayat login'; end if;
  return query select r.waktu, r.sumber from public.riwayat_masuk r where r.pengguna = akun order by r.waktu desc limit 200;
end $$;
revoke execute on function public.admin_riwayat_masuk_akun(uuid) from public, anon;
grant execute on function public.admin_riwayat_masuk_akun(uuid) to authenticated;
