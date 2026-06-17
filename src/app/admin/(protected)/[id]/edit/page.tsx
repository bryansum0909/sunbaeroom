import Link from "next/link";
import { notFound } from "next/navigation";
import ListingForm from "@/components/ListingForm";
import { getListingById } from "@/lib/admin";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ id: string }> };

export default async function AdminEditListingPage({ params }: Props) {
  const { id } = await params;
  const listing = await getListingById(id);
  if (!listing) notFound();

  return (
    <div className="mx-auto max-w-2xl">
      <Link
        href="/admin"
        className="text-sm text-slate-500 hover:text-brand-600"
      >
        ← Kembali ke dashboard
      </Link>
      <h1 className="mt-3 text-xl font-bold text-slate-900">Edit Listing</h1>
      <p className="text-sm text-slate-500">{listing.name}</p>

      <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
        <ListingForm mode="admin" listing={listing} />
      </div>
    </div>
  );
}
