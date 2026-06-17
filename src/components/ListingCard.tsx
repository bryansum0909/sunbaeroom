import Image from "next/image";
import Link from "next/link";
import type { Listing } from "@/lib/types";
import { LISTING_TYPE_LABEL } from "@/lib/types";
import { formatRupiah } from "@/lib/format";

export default function ListingCard({ listing }: { listing: Listing }) {
  const cover = listing.photos[0] ?? null;

  return (
    <Link
      href={`/listing/${listing.slug}`}
      className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:shadow-md"
    >
      {/* Foto */}
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-slate-100">
        {cover ? (
          <Image
            src={cover}
            alt={listing.name}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            className="object-cover transition duration-300 group-hover:scale-105"
          />
        ) : (
          <div className="grid h-full place-items-center text-slate-400">
            Tanpa foto
          </div>
        )}

        {/* Badge tipe + featured */}
        <div className="absolute left-3 top-3 flex gap-2">
          <span className="rounded-full bg-white/95 px-2.5 py-1 text-xs font-semibold text-slate-700 shadow-sm">
            {LISTING_TYPE_LABEL[listing.type] ?? listing.type}
          </span>
          {listing.featured && (
            <span className="rounded-full bg-brand-600 px-2.5 py-1 text-xs font-semibold text-white shadow-sm">
              Pilihan
            </span>
          )}
        </div>
      </div>

      {/* Konten */}
      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-center gap-1 text-xs text-slate-500">
          <PinIcon />
          <span>
            {listing.kecamatan ?? listing.city}
            {listing.kecamatan ? `, ${listing.city}` : ""}
          </span>
        </div>

        <h3 className="mt-1 line-clamp-1 font-semibold text-slate-900">
          {listing.name}
        </h3>

        {/* Fasilitas ringkas */}
        {listing.amenities.length > 0 && (
          <div className="mt-2 flex flex-wrap gap-1">
            {listing.amenities.slice(0, 3).map((a) => (
              <span
                key={a}
                className="rounded-md bg-slate-100 px-2 py-0.5 text-xs capitalize text-slate-600"
              >
                {a}
              </span>
            ))}
            {listing.amenities.length > 3 && (
              <span className="px-1 py-0.5 text-xs text-slate-400">
                +{listing.amenities.length - 3}
              </span>
            )}
          </div>
        )}

        {/* Harga */}
        <div className="mt-auto pt-3">
          <span className="text-lg font-bold text-slate-900">
            {formatRupiah(listing.price_per_night)}
          </span>
          <span className="text-sm text-slate-500"> / malam</span>
        </div>
      </div>
    </Link>
  );
}

function PinIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="currentColor"
      className="h-3.5 w-3.5 text-brand-600"
      aria-hidden="true"
    >
      <path
        fillRule="evenodd"
        d="M11.54 22.351l.07.04.028.016a.76.76 0 00.723 0l.028-.015.071-.041a16.975 16.975 0 001.144-.742 19.58 19.58 0 002.683-2.282c1.944-1.99 3.963-4.98 3.963-8.827a8.25 8.25 0 00-16.5 0c0 3.846 2.02 6.837 3.963 8.827a19.58 19.58 0 002.682 2.282 16.975 16.975 0 001.145.742zM12 13.5a3 3 0 100-6 3 3 0 000 6z"
        clipRule="evenodd"
      />
    </svg>
  );
}
