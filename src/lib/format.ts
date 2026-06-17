// Helper formatting kecil-kecil untuk UI.

/** Format angka Rupiah: 250000 -> "Rp 250.000" */
export function formatRupiah(value: number): string {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(value);
}

/** "homestay-coral-bunaken" -> "Homestay Coral Bunaken" (fallback bila perlu) */
export function titleCase(text: string): string {
  return text
    .replace(/[-_]/g, " ")
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

/** "Villa Sunset Manado!" -> "villa-sunset-manado" */
export function slugify(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^\w\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

/** Slug unik dari nama + sufiks acak pendek (untuk listing baru). */
export function makeSlug(name: string): string {
  const base = slugify(name) || "listing";
  const suffix = Math.random().toString(36).slice(2, 7);
  return `${base}-${suffix}`;
}
