-- ════════════════════════════════════════════════════════════════════════
-- SunbaeRoom — Hardening: sembunyikan kontak owner dari publik (anon)
-- Jalankan SETELAH schema.sql & admin.sql.
--
-- Masalah: RLS hanya membatasi BARIS (status approved), bukan KOLOM. Dengan
-- anon key (yang ter-bundle ke browser), siapa pun bisa memanggil REST API
-- Supabase dan membaca owner_name / owner_whatsapp dari listing approved.
--
-- App sudah TIDAK meminta kolom owner di query publik (lihat PUBLIC_LISTING_COLUMNS
-- di src/lib/constants.ts). Migrasi ini menutup JUGA jalur REST API langsung
-- dengan membatasi kolom yang boleh di-SELECT oleh role anon.
--
-- Catatan: role 'authenticated' (admin) TETAP bisa membaca semua kolom, dan
-- hak INSERT anon (form /submit) tidak terpengaruh (hanya SELECT yang diubah).
-- ════════════════════════════════════════════════════════════════════════

-- Cabut SELECT seluruh tabel dari anon, lalu beri hanya kolom publik.
revoke select on public.listings from anon;

grant select (
  id, slug, name, type, segment, description, price_per_night,
  address, kecamatan, city, latitude, longitude, max_guests,
  bedrooms, amenities, photos, status, featured, created_at, updated_at
) on public.listings to anon;
