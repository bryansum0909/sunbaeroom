"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import {
  KECAMATAN_MANADO,
  LISTING_TYPE_OPTIONS,
  PRICE_BUCKETS,
} from "@/lib/constants";

export default function SearchFilters() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  // Dropdown dikontrol langsung oleh URL (sumber kebenaran tunggal).
  const urlQ = searchParams.get("q") ?? "";
  const kecamatan = searchParams.get("kecamatan") ?? "";
  const tipe = searchParams.get("tipe") ?? "";
  const harga = searchParams.get("harga") ?? "";

  // Teks pencarian: state lokal, baru diterapkan saat submit ("Cari").
  const [q, setQ] = useState(urlQ);
  const prevUrlQ = useRef(urlQ);
  useEffect(() => {
    // Sinkronkan input HANYA saat nilai q di URL berubah (back/forward, reset,
    // setelah submit) — bukan saat dropdown di-apply — agar teks yang sedang
    // diketik tidak tertimpa.
    if (urlQ !== prevUrlQ.current) {
      setQ(urlQ);
      prevUrlQ.current = urlQ;
    }
  }, [urlQ]);

  // Merge dari URL (committed) + perubahan tunggal — q yang belum di-submit
  // TIDAK ikut terbawa saat mengubah dropdown.
  function apply(next: Record<string, string>) {
    const params = new URLSearchParams(searchParams.toString());
    for (const [k, v] of Object.entries(next)) {
      if (v) params.set(k, v);
      else params.delete(k);
    }
    const qs = params.toString();
    router.push(qs ? `${pathname}?${qs}` : pathname);
  }

  function onSearchSubmit(e: React.FormEvent) {
    e.preventDefault();
    apply({ q: q.trim() });
  }

  function reset() {
    setQ("");
    router.push(pathname);
  }

  const anyActive = Boolean(urlQ || kecamatan || tipe || harga);

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-3 shadow-sm sm:p-4">
      {/* Pencarian teks */}
      <form onSubmit={onSearchSubmit} className="flex gap-2">
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          aria-label="Cari nama penginapan"
          placeholder="Cari nama penginapan…"
          className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-brand-600 focus:outline-none focus:ring-1 focus:ring-brand-600"
        />
        <button
          type="submit"
          className="flex-none rounded-lg bg-brand-600 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-700"
        >
          Cari
        </button>
      </form>

      {/* Filter dropdown */}
      <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-3">
        <select
          value={kecamatan}
          onChange={(e) => apply({ kecamatan: e.target.value })}
          aria-label="Filter kecamatan"
          className={selectClass}
        >
          <option value="">Semua kecamatan</option>
          {KECAMATAN_MANADO.map((k) => (
            <option key={k} value={k}>
              {k}
            </option>
          ))}
        </select>

        <select
          value={tipe}
          onChange={(e) => apply({ tipe: e.target.value })}
          aria-label="Filter tipe penginapan"
          className={selectClass}
        >
          <option value="">Semua tipe</option>
          {LISTING_TYPE_OPTIONS.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>

        <select
          value={harga}
          onChange={(e) => apply({ harga: e.target.value })}
          aria-label="Filter rentang harga"
          className={selectClass}
        >
          {PRICE_BUCKETS.map((b) => (
            <option key={b.value} value={b.value}>
              {b.label}
            </option>
          ))}
        </select>
      </div>

      {anyActive && (
        <button
          onClick={reset}
          className="mt-3 -mx-2 rounded-lg px-2 py-2 text-sm font-medium text-slate-500 hover:text-brand-600"
        >
          <span aria-hidden="true">✕</span> Reset filter
        </button>
      )}
    </div>
  );
}

const selectClass =
  "w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-brand-600 focus:outline-none focus:ring-1 focus:ring-brand-600";
