import type { ListingType } from "./types";

// Kecamatan di Kota Manado (untuk filter & pilihan form).
export const KECAMATAN_MANADO = [
  "Bunaken",
  "Malalayang",
  "Mapanget",
  "Paal Dua",
  "Sario",
  "Singkil",
  "Tikala",
  "Tuminting",
  "Wanea",
  "Wenang",
] as const;

// Pilihan fasilitas umum (form pakai checkbox + bisa tambah manual).
export const AMENITIES_OPTIONS = [
  "wifi",
  "ac",
  "kipas",
  "dapur",
  "parkir",
  "kamar mandi dalam",
  "air panas",
  "tv",
  "sarapan",
  "kolam renang",
  "dekat pantai",
] as const;

// Pilihan tipe properti untuk dropdown form.
export const LISTING_TYPE_OPTIONS: { value: ListingType; label: string }[] = [
  { value: "homestay", label: "Homestay" },
  { value: "villa", label: "Villa" },
  { value: "guesthouse", label: "Guesthouse" },
  { value: "budget_hotel", label: "Budget Hotel" },
];

// Pilihan rentang harga untuk filter. Value = "min-max" (kosong = tanpa batas).
export const PRICE_BUCKETS: { value: string; label: string }[] = [
  { value: "", label: "Semua harga" },
  { value: "0-200000", label: "< Rp 200 rb" },
  { value: "200000-400000", label: "Rp 200–400 rb" },
  { value: "400000-700000", label: "Rp 400–700 rb" },
  { value: "700000-", label: "> Rp 700 rb" },
];

// Kolom listing yang aman ditampilkan ke publik (TANPA kontak owner).
// Dipakai di query publik agar owner_name/owner_whatsapp tidak ikut terkirim.
export const PUBLIC_LISTING_COLUMNS = [
  "id",
  "slug",
  "name",
  "type",
  "segment",
  "description",
  "price_per_night",
  "address",
  "kecamatan",
  "city",
  "latitude",
  "longitude",
  "max_guests",
  "bedrooms",
  "amenities",
  "photos",
  "status",
  "featured",
  "created_at",
  "updated_at",
] as const;

// Batas maksimum listing yang diambil sekali query (hardening + paritas).
export const PUBLIC_LISTING_LIMIT = 60;

// Nama bucket Supabase Storage untuk foto listing.
export const PHOTO_BUCKET = "listing-photos";
