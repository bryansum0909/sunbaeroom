# SunbaeRoom

Agregator penginapan hyperlocal untuk **Manado** — directory + concierge booking via WhatsApp.
SunbaeRoom **bukan** operator properti; kami mengumpulkan listing homestay / villa / penginapan
budget lokal, lalu booking fase awal dibantu manual lewat WhatsApp admin.

- **Segmen fokus awal:** Homestay / traveler (harga per malam)
- **Stack:** Next.js (App Router) · Supabase · TailwindCSS · n8n + WhatsApp (fase berikutnya)
- **Bahasa UI:** Bahasa Indonesia · Mobile-first

## Menjalankan secara lokal

```bash
npm install
cp .env.local.example .env.local   # lalu isi nilainya
npm run dev
```

> Tanpa mengisi `.env.local`, aplikasi tetap jalan memakai **data contoh** (lihat
> `src/lib/sample-data.ts`) sehingga UI bisa langsung dilihat. Begitu env Supabase
> diisi, data otomatis diambil dari database.

Buka http://localhost:3000

## Setup Supabase

1. Buat project di [supabase.com](https://supabase.com).
2. **SQL Editor** → paste isi [`supabase/schema.sql`](supabase/schema.sql) → **Run**.
   Ini membuat tabel `listings`, RLS, storage bucket foto, dan data contoh.
3. **Project Settings → API** → salin `Project URL` & `anon public key` ke `.env.local`.

## Struktur project

```
supabase/schema.sql        Skema + RLS + data contoh (jalankan di Supabase)
src/app/                   Routing App Router
  page.tsx                 Halaman listing (grid)  ← sudah ada
  layout.tsx               Navbar + Footer global
src/components/            ListingCard, Navbar, Footer
src/lib/
  types.ts                 Tipe `Listing`
  listings.ts              Akses data (Supabase + fallback data contoh)
  supabase/                Client browser & server
  format.ts                Format Rupiah dsb.
```

## Status MVP

- [x] Skema Supabase + RLS + data contoh
- [x] Halaman listing (grid)
- [x] Halaman detail listing (galeri, peta, fasilitas)
- [x] Generator pesan WhatsApp (nama, ID, tanggal, link listing) + tombol booking
- [ ] Pencarian + filter (kecamatan, harga, tipe)
- [ ] Halaman submit listing untuk owner

## Prinsip

Ship cepat, MVP dulu. Manual ops itu fitur, bukan bug. Belum perlu: payment gateway,
app native, dynamic pricing, multi-kota.
