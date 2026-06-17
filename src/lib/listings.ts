import { createClient, isSupabaseConfigured } from "./supabase/server";
import { SAMPLE_LISTINGS } from "./sample-data";
import type { Listing } from "./types";

// Lapisan akses data. Bila Supabase belum dikonfigurasi (env kosong), otomatis
// fallback ke data contoh supaya UI tetap bisa dikembangkan tanpa database.

/** Ambil semua listing yang sudah approved (untuk halaman listing). */
export async function getListings(): Promise<Listing[]> {
  if (!isSupabaseConfigured()) {
    return SAMPLE_LISTINGS;
  }

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("listings")
    .select("*")
    .eq("status", "approved")
    .order("featured", { ascending: false })
    .order("created_at", { ascending: false });

  if (error) {
    console.error("[getListings] Supabase error:", error.message);
    return SAMPLE_LISTINGS;
  }

  return (data as Listing[]) ?? [];
}

/** Ambil satu listing berdasarkan slug (untuk halaman detail — dipakai nanti). */
export async function getListingBySlug(slug: string): Promise<Listing | null> {
  if (!isSupabaseConfigured()) {
    return SAMPLE_LISTINGS.find((l) => l.slug === slug) ?? null;
  }

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("listings")
    .select("*")
    .eq("slug", slug)
    .eq("status", "approved")
    .maybeSingle();

  if (error) {
    console.error("[getListingBySlug] Supabase error:", error.message);
    return null;
  }

  return (data as Listing) ?? null;
}
