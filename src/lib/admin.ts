import { createClient, isSupabaseConfigured } from "@/lib/supabase/server";
import type { Listing } from "./types";

// Akses data untuk dashboard admin (butuh sesi admin → RLS is_admin()).
// Berbeda dari src/lib/listings.ts yang hanya membaca listing 'approved' untuk publik.

/** Semua listing (semua status), terbaru di atas. */
export async function getAllListings(): Promise<Listing[]> {
  if (!isSupabaseConfigured()) return [];
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("listings")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    console.error("[admin.getAllListings]", error.message);
    return [];
  }
  return (data as Listing[]) ?? [];
}

/** Satu listing berdasarkan id (untuk halaman edit). */
export async function getListingById(id: string): Promise<Listing | null> {
  if (!isSupabaseConfigured()) return null;
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("listings")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (error) {
    console.error("[admin.getListingById]", error.message);
    return null;
  }
  return (data as Listing) ?? null;
}
