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

// Nama bucket Supabase Storage untuk foto listing.
export const PHOTO_BUCKET = "listing-photos";
