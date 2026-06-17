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
