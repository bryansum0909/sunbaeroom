import ListingCard from "@/components/ListingCard";
import { getListings } from "@/lib/listings";

export default async function HomePage() {
  const listings = await getListings();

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
      </section>

      {/* Daftar listing */}
      <section className="pb-8">
        <div className="mb-4 flex items-baseline justify-between">
          <h2 className="text-lg font-semibold text-slate-900">
            {listings.length} penginapan tersedia
          </h2>
        </div>

        {listings.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center text-slate-500">
            Belum ada penginapan. Cek lagi nanti ya.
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
