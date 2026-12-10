-- =====================================================================
--  Absensi Portal Guru: link materi per pertemuan
--  Menambah kolom "tautan" pada daftar hadir (pertemuan) supaya guru bisa
--  menyimpan link materi (slide, video, dokumen) yang tampil di tabel
--  Rencana & Realisasi Pembelajaran.
--  Cara pakai: Supabase → SQL Editor → New query → tempel semua → Run.
--  Aman dijalankan ulang. Butuh aplikasi-guru.sql yang sudah dijalankan.
-- =====================================================================

alter table public.ag_pertemuan add column if not exists tautan jsonb not null default '[]';

-- Muat ulang daftar kolom API agar kolom baru langsung dikenali.
notify pgrst, 'reload schema';
