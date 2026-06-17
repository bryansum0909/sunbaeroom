import Link from "next/link";
import ListingForm from "@/components/ListingForm";

export default function AdminNewListingPage() {
  return (
    <div className="mx-auto max-w-2xl">
      <Link
        href="/admin"
        className="text-sm text-slate-500 hover:text-brand-600"
      >
        ← Kembali ke dashboard
      </Link>
      <h1 className="mt-3 text-xl font-bold text-slate-900">Tambah Listing</h1>

      <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
        <ListingForm mode="admin" />
      </div>
    </div>
  );
}
