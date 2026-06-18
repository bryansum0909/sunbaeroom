import { Suspense } from "react";
import Link from "next/link";
import ListingCard from "@/components/ListingCard";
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

  return (
    <div className="mx-auto max-w-6xl px-4">
      {/* Hero */}
      <section className="py-8 sm:py-12">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-4xl">
          Penginapan, apartment &amp; homestay budget di{" "}
          <span className="text-brand-600">Manado</span>
        </h1>
        <p className="mt-3 max-w-xl text-slate-600">
          Kost, Homestay, Apartment, villa, dan guesthouse lokal di Sulawesi
          Utara. Pilih, lalu booking langsung dibantu lewat WhatsApp.
        </p>

        <div className="mt-6">
          <Suspense fallback={null}>
            <SearchFilters />
          </Suspense>
        </div>
      </section>

      {/* Daftar listing */}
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
            {listings.map((listing) => (
              <ListingCard key={listing.id} listing={listing} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
