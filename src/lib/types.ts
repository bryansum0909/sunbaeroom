// Tipe data inti SunbaeRoom — mengikuti skema tabel `listings` di Supabase.

export type ListingType = "homestay" | "villa" | "guesthouse" | "budget_hotel";
export type ListingStatus = "pending" | "approved" | "rejected" | "archived";

export type Listing = {
  id: string;
  slug: string;
  name: string;
  type: ListingType;
  segment: string;
  description: string | null;
  price_per_night: number;
  address: string | null;
  kecamatan: string | null;
  city: string;
  latitude: number | null;
  longitude: number | null;
  max_guests: number | null;
  bedrooms: number | null;
  amenities: string[];
  photos: string[];
  owner_name: string | null;
  owner_whatsapp: string | null;
  status: ListingStatus;
  featured: boolean;
  created_at: string;
  updated_at: string;
};

// Filter pencarian listing (dipakai di halaman beranda via URL search params).
export type ListingFilters = {
  q?: string; // pencarian nama
  kecamatan?: string;
  type?: string;
  minPrice?: number;
  maxPrice?: number;
};

// Label tipe properti untuk badge UI (Bahasa Indonesia).
export const LISTING_TYPE_LABEL: Record<ListingType, string> = {
  homestay: "Homestay",
  villa: "Villa",
  guesthouse: "Guesthouse",
  budget_hotel: "Budget",
};
