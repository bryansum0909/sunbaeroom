import type { Listing } from "./types";

// Generator pesan & link "Booking via WhatsApp".
// Pesan otomatis berisi: nama listing, ID listing, tanggal yang dipilih user,
// dan link ke halaman listing (requirement MVP #6).

// Dipakai bila NEXT_PUBLIC_ADMIN_WHATSAPP belum diisi. Ganti di .env.local.
const FALLBACK_ADMIN = "6281234567890";

/** Nomor WhatsApp admin/concierge (format internasional tanpa "+"). */
export function getAdminWhatsApp(): string {
  return process.env.NEXT_PUBLIC_ADMIN_WHATSAPP || FALLBACK_ADMIN;
}

/** Base URL situs, untuk menyusun link listing di dalam pesan. */
export function getSiteUrl(): string {
  if (process.env.NEXT_PUBLIC_SITE_URL) return process.env.NEXT_PUBLIC_SITE_URL;
  if (typeof window !== "undefined") return window.location.origin;
  return "http://localhost:3000";
}

/** "2026-06-23" -> "Sen, 23 Jun 2026" */
function formatTanggal(iso: string): string {
  if (!iso) return "-";
  const d = new Date(`${iso}T00:00:00`);
  return new Intl.DateTimeFormat("id-ID", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(d);
}

/** Jumlah malam antara check-in & check-out (0 bila belum/ tidak valid). */
export function hitungMalam(checkIn: string, checkOut: string): number {
  if (!checkIn || !checkOut) return 0;
  const a = new Date(`${checkIn}T00:00:00`).getTime();
  const b = new Date(`${checkOut}T00:00:00`).getTime();
  const diff = Math.round((b - a) / 86_400_000);
  return diff > 0 ? diff : 0;
}

type MessageOpts = {
  listing: Listing;
  checkIn: string;
  checkOut: string;
  siteUrl: string;
};

/** Susun teks pesan WhatsApp yang terformat. */
export function buildWhatsAppMessage(opts: MessageOpts): string {
  const { listing, checkIn, checkOut, siteUrl } = opts;
  const link = `${siteUrl.replace(/\/$/, "")}/listing/${listing.slug}`;
  const malam = hitungMalam(checkIn, checkOut);

  const lines: (string | null)[] = [
    "Halo SunbaeRoom 👋",
    "",
    "Saya mau tanya ketersediaan penginapan ini:",
    "",
    `🏠 ${listing.name}`,
    `🆔 ID: ${listing.id}`,
    `📍 ${listing.kecamatan ? `${listing.kecamatan}, ` : ""}${listing.city}`,
    checkIn ? `📅 Check-in: ${formatTanggal(checkIn)}` : null,
    checkOut ? `📅 Check-out: ${formatTanggal(checkOut)}` : null,
    malam > 0 ? `🌙 ${malam} malam` : null,
    `🔗 ${link}`,
    "",
    "Apakah tanggal tersebut tersedia? Terima kasih 🙏",
  ];

  return lines.filter((l) => l !== null).join("\n");
}

/** Link wa.me lengkap (nomor admin + pesan ter-encode). */
export function buildWhatsAppUrl(
  opts: MessageOpts & { adminNumber?: string },
): string {
  const number = opts.adminNumber || getAdminWhatsApp();
  const text = buildWhatsAppMessage(opts);
  return `https://wa.me/${number}?text=${encodeURIComponent(text)}`;
}
