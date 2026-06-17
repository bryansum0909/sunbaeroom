import AdminListingsTable from "@/components/AdminListingsTable";
import { getAllListings } from "@/lib/admin";

export const dynamic = "force-dynamic";

export default async function AdminDashboard() {
  const listings = await getAllListings();
  const pending = listings.filter((l) => l.status === "pending").length;
  const tayang = listings.filter((l) => l.status === "approved").length;

  return (
    <div>
      <h1 className="text-xl font-bold text-slate-900">Kelola Listing</h1>
      <div className="mt-2 flex flex-wrap gap-4 text-sm text-slate-500">
        <span>Total: {listings.length}</span>
        <span className="text-green-600">Tayang: {tayang}</span>
        {pending > 0 && (
          <span className="font-semibold text-amber-600">
            {pending} menunggu review
          </span>
        )}
      </div>

      <div className="mt-6">
        <AdminListingsTable listings={listings} />
      </div>
    </div>
  );
}
