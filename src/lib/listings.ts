import { createClient, isSupabaseConfigured } from "./supabase/server";
import { SAMPLE_LISTINGS } from "./sample-data";
import { PUBLIC_LISTING_COLUMNS, PUBLIC_LISTING_LIMIT } from "./constants";
import type { Listing, ListingFilters } from "./types";

// Lapisan akses data PUBLIK. Bila Supabase belum dikonfigurasi (env kosong),
// otomatis fallback ke data contoh supaya UI tetap bisa dikembangkan tanpa DB.
//
// Catatan keamanan: query hanya mengambil PUBLIC_LISTING_COLUMNS (tanpa kontak
// owner) supaya owner_name/owner_whatsapp tidak bocor ke publik.

const PUBLIC_SELECT = PUBLIC_LISTING_COLUMNS.join(",");

// Escape metakarakter LIKE (% _ \) agar ILIKE memperlakukannya sebagai literal,
// konsisten dengan String.includes() di filterSample (paritas).
function escapeLike(value: string): string {
  return value.replace(/[\\%_]/g, (c) => `\\${c}`);
}

// Terapkan filter yang sama seperti query Supabase ke data contoh (paritas):
// urutan featured → created_at desc, dan batas jumlah yang sama.
function filterSample(list: Listing[], f: ListingFilters): Listing[] {
  const q = f.q?.toLowerCase();
  return list
    .filter((l) => {
      if (q && !l.name.toLowerCase().includes(q)) return false;
      if (f.kecamatan && l.kecamatan !== f.kecamatan) return false;
      if (f.type && l.type !== f.type) return false;
      if (f.minPrice != null && l.price_per_night < f.minPrice) return false;
      if (f.maxPrice != null && l.price_per_night > f.maxPrice) return false;
      return true;
    })
    .sort(
      (a, b) =>
        Number(b.featured) - Number(a.featured) ||
        b.created_at.localeCompare(a.created_at),
    )
    .slice(0, PUBLIC_LISTING_LIMIT);
}

/** Ambil listing approved, dengan filter opsional (untuk halaman beranda). */
export async function getListings(
  filters: ListingFilters = {},
): Promise<Listing[]> {
  if (!isSupabaseConfigured()) {
    return filterSample(SAMPLE_LISTINGS, filters);
  }

  const supabase = await createClient();
  let query = supabase
    .from("listings")
    .select(PUBLIC_SELECT)
    .eq("status", "approved");

  if (filters.q) query = query.ilike("name", `%${escapeLike(filters.q)}%`);
  if (filters.kecamatan) query = query.eq("kecamatan", filters.kecamatan);
  if (filters.type) query = query.eq("type", filters.type);
  if (filters.minPrice != null)
    query = query.gte("price_per_night", filters.minPrice);
  if (filters.maxPrice != null)
    query = query.lte("price_per_night", filters.maxPrice);

  const { data, error } = await query
    .order("featured", { ascending: false })
    .order("created_at", { ascending: false })
    .limit(PUBLIC_LISTING_LIMIT);

  if (error) {
    console.error("[getListings] Supabase error:", error.message);
    return filterSample(SAMPLE_LISTINGS, filters);
  }

  return (data as unknown as Listing[]) ?? [];
}

/** Ambil satu listing berdasarkan slug (untuk halaman detail). */
export async function getListingBySlug(slug: string): Promise<Listing | null> {
  if (!isSupabaseConfigured()) {
    return SAMPLE_LISTINGS.find((l) => l.slug === slug) ?? null;
  }

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("listings")
    .select(PUBLIC_SELECT)
    .eq("slug", slug)
    .eq("status", "approved")
    .maybeSingle();

  if (error) {
    console.error("[getListingBySlug] Supabase error:", error.message);
    return null;
  }

  return (data as unknown as Listing) ?? null;
}
