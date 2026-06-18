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
3. **SQL Editor** → paste isi [`supabase/admin.sql`](supabase/admin.sql) → **Run**.
   Ini menambah tabel `admins`, fungsi `is_admin()`, dan RLS admin.
4. **SQL Editor** → paste isi [`supabase/security.sql`](supabase/security.sql) → **Run**.
   Hardening: menyembunyikan kontak owner (`owner_whatsapp`) dari role publik (anon).
5. **Project Settings → API** → salin `Project URL` & `anon public key` ke `.env.local`.

## Admin (super admin)

Login admin di **`/admin/login`** untuk kelola semua listing (buat, edit, approve, hapus).

**Buat akun admin (sekali saja):**
1. Dashboard → **Authentication → Users → Add user** (email + password, centang *Auto Confirm*).
2. Salin **User UID**-nya.
3. SQL Editor → jalankan (ganti UID & email):
   ```sql
   insert into public.admins (user_id, email)
   values ('PASTE-UID-DISINI', 'admin@sunbaeroom.com');
   ```
4. Login di `/admin/login`.

Owner mendaftarkan properti lewat **`/submit`** (publik, tanpa login) → masuk status
`pending` → admin review/approve di dashboard.

> Catatan: upload foto di `/submit` memakai bucket publik (anon boleh upload). Untuk
> tahap lanjut, batasi ukuran/tipe file & rate-limit di Supabase agar tidak disalahgunakan.

## Struktur project

```
supabase/
  schema.sql               Skema listings + RLS + storage + data contoh
  admin.sql                Tabel admins + is_admin() + RLS admin
  security.sql             Hardening: sembunyikan kontak owner dari anon
src/app/
  layout.tsx               Root (html/body)
  (site)/                  Area publik (Navbar + Footer)
    page.tsx               Halaman listing (grid)
    listing/[slug]/        Detail listing + tombol WhatsApp
    submit/                Form daftar properti (owner, publik)
  admin/
    login/                 Halaman login admin
    (protected)/           Guarded: dashboard, new, [id]/edit
src/components/            ListingCard, Gallery, BookingWhatsApp,
                           ListingForm, PhotoUpload, AdminListingsTable, dll.
src/lib/
  types.ts                 Tipe `Listing`
  listings.ts              Data publik (Supabase + fallback contoh)
  admin.ts                 Data admin (semua status)
  auth.ts                  Cek sesi & is_admin
  whatsapp.ts              Generator pesan & link wa.me
  supabase/                Client browser, server, middleware
  format.ts, constants.ts  Helper & konstanta
src/middleware.ts          Refresh sesi + proteksi /admin
```

## Status MVP

- [x] Skema Supabase + RLS + data contoh
- [x] Halaman listing (grid)
- [x] Halaman detail listing (galeri, peta, fasilitas)
- [x] Generator pesan WhatsApp (nama, ID, tanggal, link listing) + tombol booking
- [x] Halaman submit listing untuk owner (upload foto → status pending)
- [x] Login super admin + dashboard CRUD (approve/reject/edit/hapus)
- [x] Pencarian + filter (kecamatan, harga, tipe) via URL params

**🎉 Semua fitur MVP selesai.**

## Prinsip

Ship cepat, MVP dulu. Manual ops itu fitur, bukan bug. Belum perlu: payment gateway,
app native, dynamic pricing, multi-kota.
