-- ════════════════════════════════════════════════════════════════════════
-- SunbaeRoom — Skema Database Supabase (MVP)
-- Segmen fokus awal: HOMESTAY / TRAVELER (harga per malam)
--
-- Cara pakai:
--   1. Buka Supabase Dashboard → SQL Editor
--   2. Paste seluruh isi file ini → Run
--   3. Cek tabel "listings" sudah terisi data contoh
--
-- Catatan model bisnis: SunbaeRoom = directory + concierge.
-- Booking TIDAK lewat tabel ini (fase awal manual via WhatsApp ke admin).
-- ════════════════════════════════════════════════════════════════════════

-- gen_random_uuid() tersedia via pgcrypto (default aktif di Supabase).
create extension if not exists pgcrypto;

-- ────────────────────────────────────────────────────────────────────────
-- TABEL: listings
-- Satu tabel untuk listing kurasi maupun submission owner.
-- Submission owner masuk dengan status = 'pending' (lihat RLS di bawah).
-- ────────────────────────────────────────────────────────────────────────
create table if not exists public.listings (
  id              uuid primary key default gen_random_uuid(),
  slug            text unique not null,

  -- Info utama
  name            text not null,
  type            text not null default 'homestay',   -- homestay | villa | guesthouse | budget_hotel
  segment         text not null default 'homestay',   -- untuk badge & ekspansi nanti (mis. 'kost')
  description     text,

  -- Harga (homestay = per malam, dalam Rupiah, angka bulat)
  price_per_night integer not null check (price_per_night >= 0),

  -- Lokasi
  address         text,
  kecamatan       text,                                -- dipakai filter (mis. 'Malalayang', 'Bunaken')
  city            text not null default 'Manado',
  latitude        double precision,
  longitude       double precision,

  -- Kapasitas
  max_guests      integer check (max_guests >= 0),
  bedrooms        integer check (bedrooms >= 0),

  -- Media & fasilitas (array biar simpel untuk MVP)
  amenities       text[] not null default '{}',        -- mis. {wifi,ac,parkir,dapur}
  photos          text[] not null default '{}',        -- URL publik (Supabase Storage / lain)

  -- Kontak owner (internal ops saja — booking publik tetap ke nomor admin)
  owner_name      text,
  owner_whatsapp  text,

  -- Moderasi & tampilan
  status          text not null default 'pending'
                    check (status in ('pending','approved','rejected','archived')),
  featured        boolean not null default false,

  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);

-- ────────────────────────────────────────────────────────────────────────
-- INDEX — untuk listing page & filter
-- ────────────────────────────────────────────────────────────────────────
create index if not exists listings_status_idx    on public.listings (status);
create index if not exists listings_kecamatan_idx on public.listings (kecamatan);
create index if not exists listings_type_idx       on public.listings (type);
create index if not exists listings_price_idx      on public.listings (price_per_night);
create index if not exists listings_created_idx    on public.listings (created_at desc);

-- ────────────────────────────────────────────────────────────────────────
-- TRIGGER — auto-update kolom updated_at
-- ────────────────────────────────────────────────────────────────────────
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists listings_set_updated_at on public.listings;
create trigger listings_set_updated_at
  before update on public.listings
  for each row execute function public.set_updated_at();

-- ────────────────────────────────────────────────────────────────────────
-- ROW LEVEL SECURITY
--   • Publik (anon) HANYA bisa membaca listing yang sudah 'approved'.
--   • Publik bisa INSERT (form submit owner), TAPI dipaksa status 'pending'.
--   • Update/Delete TIDAK diizinkan publik → moderasi via dashboard/service role.
-- ────────────────────────────────────────────────────────────────────────
alter table public.listings enable row level security;

drop policy if exists "Publik baca listing approved" on public.listings;
create policy "Publik baca listing approved"
  on public.listings
  for select
  to anon, authenticated
  using (status = 'approved');

drop policy if exists "Publik submit listing (pending)" on public.listings;
create policy "Publik submit listing (pending)"
  on public.listings
  for insert
  to anon, authenticated
  with check (status = 'pending');

-- ────────────────────────────────────────────────────────────────────────
-- STORAGE — bucket publik untuk foto listing
-- ────────────────────────────────────────────────────────────────────────
insert into storage.buckets (id, name, public)
values ('listing-photos', 'listing-photos', true)
on conflict (id) do nothing;

drop policy if exists "Publik baca foto listing" on storage.objects;
create policy "Publik baca foto listing"
  on storage.objects
  for select
  to anon, authenticated
  using (bucket_id = 'listing-photos');

drop policy if exists "Publik upload foto listing" on storage.objects;
create policy "Publik upload foto listing"
  on storage.objects
  for insert
  to anon, authenticated
  with check (bucket_id = 'listing-photos');

-- ════════════════════════════════════════════════════════════════════════
-- DATA CONTOH (status = 'approved' supaya langsung tampil)
-- Foto pakai Unsplash sementara; ganti dengan foto asli nanti.
-- ════════════════════════════════════════════════════════════════════════
insert into public.listings
  (slug, name, type, segment, description, price_per_night, address, kecamatan,
   latitude, longitude, max_guests, bedrooms, amenities, photos, status, featured)
values
  (
    'homestay-bunaken-coral',
    'Homestay Coral Bunaken',
    'homestay', 'homestay',
    'Homestay sederhana tepat di Pulau Bunaken, 5 menit jalan kaki ke dermaga. Cocok untuk diver dan backpacker. Termasuk sarapan lokal.',
    250000, 'Pulau Bunaken, Manado', 'Bunaken',
    1.6261, 124.7600, 3, 1,
    array['wifi','sarapan','kamar mandi dalam','teras'],
    array['https://images.unsplash.com/photo-1520250497591-112f2f40a3f4','https://images.unsplash.com/photo-1566073771259-6a8506099945'],
    'approved', true
  ),
  (
    'villa-malalayang-seaview',
    'Villa Sunset Malalayang',
    'villa', 'homestay',
    'Villa 2 kamar menghadap laut di Malalayang. Ada dapur lengkap dan parkir mobil. Pas untuk keluarga atau rombongan kecil.',
    650000, 'Jl. Wolter Monginsidi, Malalayang', 'Malalayang',
    1.4520, 124.8100, 6, 2,
    array['wifi','ac','dapur','parkir','tv'],
    array['https://images.unsplash.com/photo-1582719478250-c89cae4dc85b','https://images.unsplash.com/photo-1512917774080-9991f1c4c750'],
    'approved', true
  ),
  (
    'guesthouse-sario-central',
    'Sario Central Guesthouse',
    'guesthouse', 'homestay',
    'Guesthouse strategis di pusat kota Sario, dekat Megamall dan kawasan boulevard. Akses mudah ke kuliner malam Manado.',
    180000, 'Jl. Sam Ratulangi, Sario', 'Sario',
    1.4748, 124.8350, 2, 1,
    array['wifi','ac','dekat pusat kota'],
    array['https://images.unsplash.com/photo-1611892440504-42a792e24d32','https://images.unsplash.com/photo-1631049307264-da0ec9d70304'],
    'approved', false
  ),
  (
    'homestay-tomohon-view',
    'Homestay Pemandangan Wenang',
    'homestay', 'homestay',
    'Kamar nyaman di Wenang dengan pemandangan kota. Dekat pelabuhan dan terminal, cocok untuk transit menuju Siau/Sangihe.',
    150000, 'Jl. Piere Tendean, Wenang', 'Wenang',
    1.4880, 124.8420, 2, 1,
    array['wifi','kipas','dekat pelabuhan'],
    array['https://images.unsplash.com/photo-1505693416388-ac5ce068fe85','https://images.unsplash.com/photo-1560448204-e02f11c3d0e2'],
    'approved', false
  ),
  (
    'budget-mapanget-airport',
    'Budget Room Mapanget (Dekat Bandara)',
    'budget_hotel', 'homestay',
    'Kamar budget 10 menit dari Bandara Sam Ratulangi. Ideal untuk transit penerbangan pagi. Check-in 24 jam.',
    220000, 'Jl. A.A. Maramis, Mapanget', 'Mapanget',
    1.5490, 124.9180, 2, 1,
    array['wifi','ac','dekat bandara','check-in 24 jam'],
    array['https://images.unsplash.com/photo-1566665797739-1674de7a421a','https://images.unsplash.com/photo-1590490360182-c33d57733427'],
    'approved', false
  ),
  (
    'villa-tasik-ria-resort',
    'Cottage Tasik Ria',
    'villa', 'homestay',
    'Cottage kayu di area Tasik Ria, dekat spot diving dan pantai. Suasana tenang, cocok untuk honeymoon atau staycation.',
    750000, 'Pantai Tasik Ria, Malalayang', 'Malalayang',
    1.4100, 124.7600, 4, 2,
    array['wifi','ac','sarapan','pantai pribadi','parkir'],
    array['https://images.unsplash.com/photo-1571003123894-1f0594d2b5d9','https://images.unsplash.com/photo-1540541338287-41700207dee6'],
    'approved', true
  )
on conflict (slug) do nothing;
