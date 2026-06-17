"use client";

import { useEffect, useMemo, useState } from "react";
import type { Listing } from "@/lib/types";
import { formatRupiah } from "@/lib/format";
import { buildWhatsAppUrl, getSiteUrl, hitungMalam } from "@/lib/whatsapp";

export default function BookingWhatsApp({ listing }: { listing: Listing }) {
  const [today, setToday] = useState("");
  const [checkIn, setCheckIn] = useState("");
  const [checkOut, setCheckOut] = useState("");

  // Set tanggal minimal di client untuk hindari mismatch hydration.
  useEffect(() => {
    setToday(new Date().toISOString().slice(0, 10));
  }, []);

  // Jaga check-out selalu setelah check-in.
  useEffect(() => {
    if (checkIn && checkOut && checkOut <= checkIn) setCheckOut("");
  }, [checkIn, checkOut]);

  const malam = hitungMalam(checkIn, checkOut);
  const total = malam * listing.price_per_night;

  const waUrl = useMemo(
    () => buildWhatsAppUrl({ listing, checkIn, checkOut, siteUrl: getSiteUrl() }),
    [listing, checkIn, checkOut],
  );

  const minCheckOut = checkIn || today;

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-baseline gap-1">
        <span className="text-2xl font-bold text-slate-900">
          {formatRupiah(listing.price_per_night)}
        </span>
        <span className="text-sm text-slate-500">/ malam</span>
      </div>

      {/* Pemilih tanggal */}
      <div className="mt-4 grid grid-cols-2 gap-3">
        <label className="block">
          <span className="mb-1 block text-xs font-medium text-slate-600">
            Check-in
          </span>
          <input
            type="date"
            value={checkIn}
            min={today || undefined}
            onChange={(e) => setCheckIn(e.target.value)}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-brand-600 focus:outline-none focus:ring-1 focus:ring-brand-600"
          />
        </label>
        <label className="block">
          <span className="mb-1 block text-xs font-medium text-slate-600">
            Check-out
          </span>
          <input
            type="date"
            value={checkOut}
            min={minCheckOut || undefined}
            onChange={(e) => setCheckOut(e.target.value)}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-brand-600 focus:outline-none focus:ring-1 focus:ring-brand-600"
          />
        </label>
      </div>

      {/* Ringkasan harga */}
      {malam > 0 && (
        <div className="mt-4 space-y-1 border-t border-slate-100 pt-4 text-sm">
          <div className="flex justify-between text-slate-600">
            <span>
              {formatRupiah(listing.price_per_night)} × {malam} malam
            </span>
            <span>{formatRupiah(total)}</span>
          </div>
          <div className="flex justify-between font-semibold text-slate-900">
            <span>Estimasi total</span>
            <span>{formatRupiah(total)}</span>
          </div>
          <p className="pt-1 text-xs text-slate-400">
            *Harga final dikonfirmasi admin via WhatsApp.
          </p>
        </div>
      )}

      {/* Tombol WhatsApp */}
      <a
        href={waUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-[#25D366] px-4 py-3 font-semibold text-white transition hover:brightness-95"
      >
        <WhatsAppIcon />
        Booking via WhatsApp
      </a>

      <p className="mt-2 text-center text-xs text-slate-400">
        Tanpa tanggal pun bisa — admin akan bantu cek ketersediaan.
      </p>
    </div>
  );
}

function WhatsAppIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="currentColor"
      className="h-5 w-5"
      aria-hidden="true"
    >
      <path d="M.057 24l1.687-6.163a11.867 11.867 0 01-1.587-5.945C.16 5.335 5.495 0 12.05 0a11.82 11.82 0 018.413 3.488 11.824 11.824 0 013.48 8.414c-.003 6.557-5.338 11.892-11.893 11.892a11.9 11.9 0 01-5.688-1.448L.057 24zm6.597-3.807c1.676.995 3.276 1.591 5.392 1.592 5.448 0 9.886-4.434 9.889-9.885.002-5.462-4.415-9.89-9.881-9.892-5.452 0-9.887 4.434-9.889 9.884a9.86 9.86 0 001.51 5.26l-.999 3.648 3.728-.978zm11.387-5.464c-.074-.124-.272-.198-.57-.347-.297-.149-1.758-.868-2.031-.967-.272-.099-.47-.148-.669.149-.198.297-.768.967-.941 1.165-.173.198-.347.223-.644.074-.297-.149-1.255-.462-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.297-.347.446-.521.151-.172.2-.296.3-.495.099-.198.05-.372-.025-.521-.075-.148-.669-1.611-.916-2.206-.242-.579-.487-.501-.669-.51l-.57-.01c-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.095 3.2 5.076 4.487.71.306 1.263.489 1.694.626.712.226 1.36.194 1.872.118.571-.085 1.758-.719 2.006-1.413.248-.695.248-1.29.173-1.414z" />
    </svg>
  );
}
