import Image from "next/image";
import Link from "next/link";
import type { Listing } from "@/lib/types";
import { LISTING_TYPE_LABEL } from "@/lib/types";
import { formatRupiah } from "@/lib/format";

// Kartu sorotan "Promo" — satu listing featured ditampilkan besar di paling atas.
export default function PromoFeatured({ listing }: { listing: Listing }) {
  const cover = listing.photos[0] ?? null;

  return (
    <Link
      href={`/listing/${listing.slug}`}
      className="group block overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm transition hover:shadow-lg"
    >
      <div className="grid md:grid-cols-2">
        {/* Foto */}
        <div className="relative aspect-[16/10] bg-slate-100 md:aspect-auto md:min-h-[22rem]">
          {cover ? (
            <Image
              src={cover}
              alt={listing.name}
              fill
              priority
              sizes="(max-width: 768px) 100vw, 50vw"
              className="object-cover transition duration-300 group-hover:scale-105"
            />
          ) : (
            <div className="grid h-full place-items-center text-slate-400">
              Tanpa foto
            </div>
          )}

          {/* Badge Promo */}
          <span className="absolute left-4 top-4 inline-flex items-center gap-1 rounded-full bg-rose-600 px-3 py-1.5 text-sm font-bold text-white shadow-md">
            🔥 Promo
          </span>
        </div>

        {/* Konten */}
        <div className="flex flex-col justify-center gap-3 p-6 sm:p-8">
          <div className="flex flex-wrap items-center gap-2 text-sm text-slate-500">
            <span>📍 {listing.kecamatan ?? listing.city}</span>
            <span>·</span>
            <span>{LISTING_TYPE_LABEL[listing.type] ?? listing.type}</span>
          </div>

          <h2 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            {listing.name}
          </h2>

          {listing.description && (
            <p className="line-clamp-2 text-slate-600">{listing.description}</p>
          )}

          <div className="mt-1 flex items-end gap-1">
            <span className="text-3xl font-bold text-brand-600">
              {formatRupiah(listing.price_per_night)}
            </span>
            <span className="mb-1 text-slate-500">/ malam</span>
          </div>

          <span className="mt-2 inline-flex w-fit items-center gap-1 rounded-xl bg-brand-600 px-5 py-2.5 font-semibold text-white transition group-hover:bg-brand-700">
            Lihat detail →
          </span>
        </div>
      </div>
    </Link>
  );
}
