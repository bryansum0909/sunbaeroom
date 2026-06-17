import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "SunbaeRoom — Penginapan & Homestay Budget di Manado",
    template: "%s · SunbaeRoom",
  },
  description:
    "Direktori penginapan budget, homestay, dan villa di Manado. Booking dibantu langsung via WhatsApp.",
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000",
  ),
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="id">
      <body>{children}</body>
    </html>
  );
}
