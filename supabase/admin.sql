-- ════════════════════════════════════════════════════════════════════════
-- SunbaeRoom — Admin & Auth (jalankan SETELAH schema.sql)
--
-- Menambahkan:
--   • tabel admins (daftar user yang boleh kelola semua listing)
--   • fungsi is_admin() untuk dipakai di RLS
--   • RLS: admin punya akses penuh (baca semua / insert / update / delete)
--   • RLS storage: admin bisa update/hapus foto
--
-- Cara pakai: Supabase Dashboard → SQL Editor → paste → Run.
-- ════════════════════════════════════════════════════════════════════════

-- ────────────────────────────────────────────────────────────────────────
-- TABEL: admins
-- Berisi user_id (dari Supabase Auth) yang berstatus super admin.
-- ────────────────────────────────────────────────────────────────────────
create table if not exists public.admins (
  user_id    uuid primary key references auth.users (id) on delete cascade,
  email      text,
  created_at timestamptz not null default now()
);

alter table public.admins enable row level security;

-- Admin boleh melihat baris dirinya sendiri (dipakai cek status di app).
drop policy if exists "Admin lihat baris sendiri" on public.admins;
create policy "Admin lihat baris sendiri"
  on public.admins
  for select
  to authenticated
  using (user_id = auth.uid());

-- ────────────────────────────────────────────────────────────────────────
-- FUNGSI: is_admin()  → true bila user yang login terdaftar di admins.
-- SECURITY DEFINER agar bisa membaca tabel admins tanpa terblokir RLS.
-- ────────────────────────────────────────────────────────────────────────
create or replace function public.is_admin()
returns boolean
language sql
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.admins where user_id = auth.uid()
  );
$$;

-- ────────────────────────────────────────────────────────────────────────
-- RLS listings — akses penuh untuk admin (digabung OR dengan policy publik).
-- ────────────────────────────────────────────────────────────────────────
drop policy if exists "Admin baca semua listing" on public.listings;
create policy "Admin baca semua listing"
  on public.listings for select
  to authenticated
  using (public.is_admin());

drop policy if exists "Admin insert listing" on public.listings;
create policy "Admin insert listing"
  on public.listings for insert
  to authenticated
  with check (public.is_admin());

drop policy if exists "Admin update listing" on public.listings;
create policy "Admin update listing"
  on public.listings for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "Admin hapus listing" on public.listings;
create policy "Admin hapus listing"
  on public.listings for delete
  to authenticated
  using (public.is_admin());

-- ────────────────────────────────────────────────────────────────────────
-- RLS storage — admin bisa update & hapus foto (insert publik sudah ada).
-- ────────────────────────────────────────────────────────────────────────
drop policy if exists "Admin update foto listing" on storage.objects;
create policy "Admin update foto listing"
  on storage.objects for update
  to authenticated
  using (bucket_id = 'listing-photos' and public.is_admin());

drop policy if exists "Admin hapus foto listing" on storage.objects;
create policy "Admin hapus foto listing"
  on storage.objects for delete
  to authenticated
  using (bucket_id = 'listing-photos' and public.is_admin());

-- ════════════════════════════════════════════════════════════════════════
-- MEMBUAT AKUN SUPER ADMIN (langkah manual sekali saja)
--
-- 1. Dashboard → Authentication → Users → "Add user"
--    isi email + password, centang "Auto Confirm User".
-- 2. Salin User UID-nya.
-- 3. Jalankan query di bawah (ganti UID & email):
--
--    insert into public.admins (user_id, email)
--    values ('PASTE-UID-DISINI', 'admin@sunbaeroom.com');
--
-- Setelah itu login di /admin/login pakai email & password tersebut.
-- ════════════════════════════════════════════════════════════════════════
