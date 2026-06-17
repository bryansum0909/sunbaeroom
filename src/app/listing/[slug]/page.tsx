import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Gallery from "@/components/Gallery";
import BookingWhatsApp from "@/components/BookingWhatsApp";
import { getListingBySlug } from "@/lib/listings";
import { LISTING_TYPE_LABEL } from "@/lib/types";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const listing = await getListingBySlug(slug);
  if (!listing) return { title: "Listing tidak ditemukan" };

  return {
    title: `${listing.name} — ${listing.kecamatan ?? listing.city}`,
    description:
      listing.description ??
      `${LISTING_TYPE_LABEL[listing.type]} di ${listing.kecamatan ?? listing.city}, Manado.`,
    openGraph: {
      title: listing.name,
      description: listing.description ?? undefined,
      images: listing.photos.length ? [listing.photos[0]] : undefined,
    },
  };
}

export default async function ListingDetailPage({ params }: Props) {
  const { slug } = await params;
  const listing = await getListingBySlug(slug);
  if (!listing) notFound();

  const hasMap = listing.latitude != null && listing.longitude != null;
  const mapSrc = hasMap
    ? `https://maps.google.com/maps?q=${listing.latitude},${listing.longitude}&z=15&output=embed`
    : null;

  return (
    <div className="mx-auto max-w-6xl px-4 py-6">
      {/* Breadcrumb */}
      <Link
        href="/"
        className="inline-flex items-center gap-1 text-sm text-slate-500 hover:text-brand-600"
      >
        ← Kembali ke daftar
      </Link>

      <div className="mt-4 grid grid-cols-1 gap-8 lg:grid-cols-3">
        {/* Kolom kiri: info */}
        <div className="lg:col-span-2">
          <Gallery photos={listing.photos} name={listing.name} />

          <div className="mt-6">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-brand-50 px-3 py-1 text-xs font-semibold text-brand-700">
                {LISTING_TYPE_LABEL[listing.type] ?? listing.type}
              </span>
              {listing.featured && (
                <span className="rounded-full bg-brand-600 px-3 py-1 text-xs font-semibold text-white">
                  Pilihan
                </span>
              )}
            </div>

            <h1 className="mt-3 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              {listing.name}
            </h1>
            <p className="mt-1 text-slate-600">
              📍 {listing.address ?? listing.kecamatan ?? listing.city}
              {listing.address && listing.kecamatan
                ? `, ${listing.kecamatan}`
                : ""}
              , {listing.city}
            </p>

            {/* Kapasitas */}
            <div className="mt-4 flex flex-wrap gap-4 text-sm text-slate-600">
              {listing.max_guests != null && (
                <span>👤 Maks. {listing.max_guests} tamu</span>
              )}
              {listing.bedrooms != null && (
                <span>🛏️ {listing.bedrooms} kamar</span>
              )}
            </div>
          </div>

          {/* Deskripsi */}
          {listing.description && (
            <section className="mt-6 border-t border-slate-100 pt-6">
              <h2 className="font-semibold text-slate-900">Deskripsi</h2>
              <p className="mt-2 whitespace-pre-line leading-relaxed text-slate-600">
                {listing.description}
              </p>
            </section>
          )}

          {/* Fasilitas */}
          {listing.amenities.length > 0 && (
            <section className="mt-6 border-t border-slate-100 pt-6">
              <h2 className="font-semibold text-slate-900">Fasilitas</h2>
              <ul className="mt-3 grid grid-cols-2 gap-2 text-sm text-slate-700 sm:grid-cols-3">
                {listing.amenities.map((a) => (
                  <li key={a} className="flex items-center gap-2 capitalize">
                    <span className="text-brand-600">✓</span>
                    {a}
                  </li>
                ))}
              </ul>
            </section>
          )}

          {/* Peta */}
          {mapSrc && (
            <section className="mt-6 border-t border-slate-100 pt-6">
              <h2 className="font-semibold text-slate-900">Lokasi</h2>
              <div className="mt-3 overflow-hidden rounded-2xl border border-slate-200">
                <iframe
                  title={`Peta ${listing.name}`}
                  src={mapSrc}
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  className="h-64 w-full"
                />
              </div>
            </section>
          )}
        </div>

        {/* Kolom kanan: booking (sticky di desktop) */}
        <aside className="lg:col-span-1">
          <div className="lg:sticky lg:top-20">
            <BookingWhatsApp listing={listing} />
          </div>
        </aside>
      </div>
    </div>
  );
}
