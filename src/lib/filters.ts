import { PRICE_BUCKETS } from "./constants";
import type { ListingFilters } from "./types";

type SearchParams = Record<string, string | string[] | undefined>;

function first(v: string | string[] | undefined): string {
  return (Array.isArray(v) ? v[0] : v)?.trim() ?? "";
}

/** Ubah value bucket harga "200000-400000" / "700000-" jadi min & max.
 *  Angka negatif / non-finite diabaikan. */
export function parsePriceBucket(value: string): {
  minPrice?: number;
  maxPrice?: number;
} {
  if (!value) return {};
  const [minStr, maxStr] = value.split("-");
  const min = minStr ? Number(minStr) : undefined;
  const max = maxStr ? Number(maxStr) : undefined;
  const valid = (n: number | undefined) =>
    n != null && Number.isFinite(n) && n >= 0 ? n : undefined;
  return { minPrice: valid(min), maxPrice: valid(max) };
}

/** Baca URL search params → objek ListingFilters untuk getListings(). */
export function parseFilters(sp: SearchParams): ListingFilters {
  const q = first(sp.q);
  const kecamatan = first(sp.kecamatan);
  const type = first(sp.tipe);
  // Hanya terima value harga yang ada di whitelist PRICE_BUCKETS.
  const hargaRaw = first(sp.harga);
  const harga = PRICE_BUCKETS.some((b) => b.value === hargaRaw) ? hargaRaw : "";
  const { minPrice, maxPrice } = parsePriceBucket(harga);

  return {
    q: q || undefined,
    kecamatan: kecamatan || undefined,
    type: type || undefined,
    minPrice,
    maxPrice,
  };
}

/** True bila ada minimal satu filter aktif (untuk empty-state & tombol reset). */
export function hasActiveFilters(f: ListingFilters): boolean {
  return Boolean(
    f.q || f.kecamatan || f.type || f.minPrice != null || f.maxPrice != null,
  );
}
