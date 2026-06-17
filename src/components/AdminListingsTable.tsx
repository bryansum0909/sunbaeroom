"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { createClient } from "@/lib/supabase/client";
import { formatRupiah } from "@/lib/format";
import { LISTING_TYPE_LABEL } from "@/lib/types";
import type { Listing, ListingStatus } from "@/lib/types";

const STATUS_STYLE: Record<ListingStatus, string> = {
  pending: "bg-amber-100 text-amber-700",
  approved: "bg-green-100 text-green-700",
  rejected: "bg-red-100 text-red-700",
  archived: "bg-slate-200 text-slate-600",
};

const STATUS_LABEL: Record<ListingStatus, string> = {
  pending: "Pending",
  approved: "Tayang",
  rejected: "Ditolak",
  archived: "Arsip",
};

export default function AdminListingsTable({
  listings,
}: {
  listings: Listing[];
}) {
  const router = useRouter();
  const [busyId, setBusyId] = useState<string | null>(null);

  async function updateStatus(id: string, status: ListingStatus) {
    setBusyId(id);
    const supabase = createClient();
    const { error } = await supabase
      .from("listings")
      .update({ status })
      .eq("id", id);
    setBusyId(null);
    if (error) {
      alert("Gagal: " + error.message);
      return;
    }
    router.refresh();
  }

  async function remove(id: string, name: string) {
    if (!confirm(`Hapus listing "${name}"? Tindakan ini permanen.`)) return;
    setBusyId(id);
    const supabase = createClient();
    const { error } = await supabase.from("listings").delete().eq("id", id);
    setBusyId(null);
    if (error) {
      alert("Gagal: " + error.message);
      return;
    }
    router.refresh();
  }

  if (listings.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center text-slate-500">
        Belum ada listing. Klik &quot;+ Tambah&quot; untuk membuat yang pertama.
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {listings.map((l) => {
        const busy = busyId === l.id;
        return (
          <div
            key={l.id}
            className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-3 sm:flex-row sm:items-center"
          >
            {/* Thumbnail */}
            <div className="relative h-20 w-full flex-none overflow-hidden rounded-lg bg-slate-100 sm:h-16 sm:w-24">
              {l.photos[0] ? (
                <Image
                  src={l.photos[0]}
                  alt={l.name}
                  fill
                  sizes="96px"
                  className="object-cover"
                />
              ) : (
                <div className="grid h-full place-items-center text-xs text-slate-400">
                  Tanpa foto
                </div>
              )}
            </div>

            {/* Info */}
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className={`rounded-full px-2 py-0.5 text-xs font-semibold ${STATUS_STYLE[l.status]}`}
                >
                  {STATUS_LABEL[l.status]}
                </span>
                <span className="text-xs text-slate-400">
                  {LISTING_TYPE_LABEL[l.type] ?? l.type}
                </span>
                {l.featured && (
                  <span className="text-xs text-brand-600">★ Pilihan</span>
                )}
              </div>
              <p className="mt-1 truncate font-semibold text-slate-900">
                {l.name}
              </p>
              <p className="text-sm text-slate-500">
                {l.kecamatan ?? l.city} · {formatRupiah(l.price_per_night)}/malam
              </p>
            </div>

            {/* Aksi */}
            <div className="flex flex-wrap items-center gap-2">
              {l.status !== "approved" && (
                <button
                  onClick={() => updateStatus(l.id, "approved")}
                  disabled={busy}
                  className="rounded-lg bg-green-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-green-700 disabled:opacity-50"
                >
                  Approve
                </button>
              )}
              {l.status === "pending" && (
                <button
                  onClick={() => updateStatus(l.id, "rejected")}
                  disabled={busy}
                  className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50 disabled:opacity-50"
                >
                  Tolak
                </button>
              )}
              <Link
                href={`/admin/${l.id}/edit`}
                className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
              >
                Edit
              </Link>
              <button
                onClick={() => remove(l.id, l.name)}
                disabled={busy}
                className="rounded-lg px-3 py-1.5 text-xs font-medium text-red-600 hover:bg-red-50 disabled:opacity-50"
              >
                Hapus
              </button>
            </div>
          </div>
        );
      })}
    </div>
  );
}
