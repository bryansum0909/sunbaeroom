import Link from "next/link";
import ListingCard from "@/components/ListingCard";
import PromoFeatured from "@/components/PromoFeatured";
import SearchFilters from "@/components/SearchFilters";
import { getListings } from "@/lib/listings";
import { hasActiveFilters, parseFilters } from "@/lib/filters";

type Props = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default async function HomePage({ searchParams }: Props) {
  const sp = await searchParams;
  const filters = parseFilters(sp);
  const listings = await getListings(filters);
  const active = hasActiveFilters(filters);

  // Promo: listing featured pertama, hanya tampil saat tidak sedang memfilter.
  const promo = !active ? (listings.find((l) => l.featured) ?? null) : null;
  const gridListings = promo
    ? listings.filter((l) => l.id !== promo.id)
    : listings;

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 sm:py-8">
      {/* 1. Sorotan Promo (paling atas) */}
      {promo && <PromoFeatured listing={promo} />}

      {/* 2. Judul + pencarian (di tengah) */}
      <section className={promo ? "py-8 sm:py-10" : "pb-8"}>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
          Penginapan, apartment &amp; homestay budget di{" "}
          <span className="text-brand-600">Manado</span>
        </h1>
        <p className="mt-2 max-w-xl text-slate-600">
          Kost, Homestay, Apartment, villa, dan guesthouse lokal di Sulawesi
          Utara. Pilih, lalu booking langsung dibantu lewat WhatsApp.
        </p>

        <div className="mt-5">
          <SearchFilters />
        </div>
      </section>

      {/* 3. Daftar listing */}
      <section className="pb-8">
        <div className="mb-4 flex items-baseline justify-between">
          <h2 className="text-lg font-semibold text-slate-900">
            {listings.length} penginapan {active ? "ditemukan" : "tersedia"}
          </h2>
        </div>

        {listings.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center text-slate-500">
            {active ? (
              <>
                <p>Tidak ada penginapan yang cocok dengan filtermu.</p>
                <Link
                  href="/"
                  className="mt-3 inline-block font-medium text-brand-600 hover:underline"
                >
                  Reset filter
                </Link>
              </>
            ) : (
              "Belum ada penginapan. Cek lagi nanti ya."
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {gridListings.map((listing) => (
              <ListingCard key={listing.id} listing={listing} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
