"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { makeSlug } from "@/lib/format";
import {
  AMENITIES_OPTIONS,
  KECAMATAN_MANADO,
  LISTING_TYPE_OPTIONS,
} from "@/lib/constants";
import type { Listing, ListingStatus, ListingType } from "@/lib/types";
import PhotoUpload from "./PhotoUpload";

type Mode = "owner" | "admin";

export default function ListingForm({
  mode,
  listing,
}: {
  mode: Mode;
  listing?: Listing;
}) {
  const router = useRouter();
  const isAdmin = mode === "admin";

  // State form (prefill saat edit).
  const [name, setName] = useState(listing?.name ?? "");
  const [type, setType] = useState<ListingType>(listing?.type ?? "homestay");
  const [price, setPrice] = useState(
    listing ? String(listing.price_per_night) : "",
  );
  const [kecamatan, setKecamatan] = useState(listing?.kecamatan ?? "");
  const [address, setAddress] = useState(listing?.address ?? "");
  const [description, setDescription] = useState(listing?.description ?? "");
  const [maxGuests, setMaxGuests] = useState(
    listing?.max_guests != null ? String(listing.max_guests) : "",
  );
  const [bedrooms, setBedrooms] = useState(
    listing?.bedrooms != null ? String(listing.bedrooms) : "",
  );
  const [amenities, setAmenities] = useState<string[]>(listing?.amenities ?? []);
  const [extraAmenities, setExtraAmenities] = useState("");
  const [photos, setPhotos] = useState<string[]>(listing?.photos ?? []);
  const [ownerName, setOwnerName] = useState(listing?.owner_name ?? "");
  const [ownerWhatsapp, setOwnerWhatsapp] = useState(
    listing?.owner_whatsapp ?? "",
  );
  // Field khusus admin
  const [status, setStatus] = useState(listing?.status ?? "pending");
  const [featured, setFeatured] = useState(listing?.featured ?? false);
  const [lat, setLat] = useState(
    listing?.latitude != null ? String(listing.latitude) : "",
  );
  const [lng, setLng] = useState(
    listing?.longitude != null ? String(listing.longitude) : "",
  );

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  function toggleAmenity(a: string) {
    setAmenities((prev) =>
      prev.includes(a) ? prev.filter((x) => x !== a) : [...prev, a],
    );
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (!name.trim()) return setError("Nama penginapan wajib diisi.");
    if (!price || Number(price) <= 0)
      return setError("Harga per malam wajib diisi.");
    if (!process.env.NEXT_PUBLIC_SUPABASE_URL)
      return setError("Supabase belum terhubung — isi .env.local dulu.");

    setSaving(true);
    try {
      const supabase = createClient();

      const mergedAmenities = Array.from(
        new Set([
          ...amenities,
          ...extraAmenities
            .split(",")
            .map((s) => s.trim().toLowerCase())
            .filter(Boolean),
        ]),
      );

      const payload = {
        name: name.trim(),
        type,
        segment: "homestay",
        description: description.trim() || null,
        price_per_night: Number(price),
        address: address.trim() || null,
        kecamatan: kecamatan || null,
        city: "Manado",
        max_guests: maxGuests ? Number(maxGuests) : null,
        bedrooms: bedrooms ? Number(bedrooms) : null,
        amenities: mergedAmenities,
        photos,
        owner_name: ownerName.trim() || null,
        owner_whatsapp: ownerWhatsapp.trim() || null,
        ...(isAdmin
          ? {
              status,
              featured,
              latitude: lat ? Number(lat) : null,
              longitude: lng ? Number(lng) : null,
            }
          : { status: "pending" }),
      };

      if (isAdmin && listing) {
        const { error: err } = await supabase
          .from("listings")
          .update(payload)
          .eq("id", listing.id);
        if (err) throw err;
      } else {
        const { error: err } = await supabase
          .from("listings")
          .insert({ ...payload, slug: listing?.slug ?? makeSlug(name) });
        if (err) throw err;
      }

      if (isAdmin) {
        router.push("/admin");
        router.refresh();
      } else {
        setDone(true);
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Gagal menyimpan. Coba lagi.",
      );
    } finally {
      setSaving(false);
    }
  }

  // Layar sukses untuk submit owner.
  if (done) {
    return (
      <div className="rounded-2xl border border-green-200 bg-green-50 p-8 text-center">
        <div className="text-4xl">✅</div>
        <h2 className="mt-3 text-xl font-bold text-slate-900">
          Listing terkirim!
        </h2>
        <p className="mt-2 text-slate-600">
          Terima kasih. Listing-mu sedang menunggu review admin SunbaeRoom dan
          akan tayang setelah disetujui.
        </p>
        <Link
          href="/"
          className="mt-5 inline-block rounded-lg bg-brand-600 px-4 py-2 font-semibold text-white hover:bg-brand-700"
        >
          Kembali ke beranda
        </Link>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Info utama */}
      <Field label="Nama penginapan *">
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
          placeholder="mis. Homestay Coral Bunaken"
          className={inputClass}
        />
      </Field>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Field label="Tipe">
          <select
            value={type}
            onChange={(e) => setType(e.target.value as ListingType)}
            className={inputClass}
          >
            {LISTING_TYPE_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
        </Field>

        <Field label="Harga per malam (Rp) *">
          <input
            type="number"
            min={0}
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            required
            placeholder="250000"
            className={inputClass}
          />
        </Field>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Field label="Kecamatan">
          <select
            value={kecamatan}
            onChange={(e) => setKecamatan(e.target.value)}
            className={inputClass}
          >
            <option value="">— pilih —</option>
            {KECAMATAN_MANADO.map((k) => (
              <option key={k} value={k}>
                {k}
              </option>
            ))}
          </select>
        </Field>

        <Field label="Alamat lengkap">
          <input
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            placeholder="Jl. ... "
            className={inputClass}
          />
        </Field>
      </div>

      <Field label="Deskripsi">
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          rows={4}
          placeholder="Ceritakan singkat soal penginapan, lokasi, dan keunggulannya."
          className={inputClass}
        />
      </Field>

      <div className="grid grid-cols-2 gap-4">
        <Field label="Maks. tamu">
          <input
            type="number"
            min={0}
            value={maxGuests}
            onChange={(e) => setMaxGuests(e.target.value)}
            className={inputClass}
          />
        </Field>
        <Field label="Jumlah kamar">
          <input
            type="number"
            min={0}
            value={bedrooms}
            onChange={(e) => setBedrooms(e.target.value)}
            className={inputClass}
          />
        </Field>
      </div>

      {/* Fasilitas */}
      <Field label="Fasilitas">
        <div className="flex flex-wrap gap-2">
          {AMENITIES_OPTIONS.map((a) => {
            const active = amenities.includes(a);
            return (
              <button
                key={a}
                type="button"
                onClick={() => toggleAmenity(a)}
                className={`rounded-full border px-3 py-1 text-sm capitalize transition ${
                  active
                    ? "border-brand-600 bg-brand-50 text-brand-700"
                    : "border-slate-300 text-slate-600 hover:border-slate-400"
                }`}
              >
                {active ? "✓ " : ""}
                {a}
              </button>
            );
          })}
        </div>
        <input
          value={extraAmenities}
          onChange={(e) => setExtraAmenities(e.target.value)}
          placeholder="Fasilitas lain (pisahkan koma)"
          className={`${inputClass} mt-2`}
        />
      </Field>

      {/* Foto */}
      <Field label="Foto">
        <PhotoUpload value={photos} onChange={setPhotos} />
      </Field>

      {/* Kontak owner */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Field label={isAdmin ? "Nama owner" : "Nama kamu *"}>
          <input
            value={ownerName}
            onChange={(e) => setOwnerName(e.target.value)}
            required={!isAdmin}
            className={inputClass}
          />
        </Field>
        <Field label={isAdmin ? "WhatsApp owner" : "WhatsApp kamu *"}>
          <input
            value={ownerWhatsapp}
            onChange={(e) => setOwnerWhatsapp(e.target.value)}
            required={!isAdmin}
            placeholder="08xxxxxxxxxx"
            className={inputClass}
          />
        </Field>
      </div>

      {/* Field khusus admin */}
      {isAdmin && (
        <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
          <p className="mb-3 text-sm font-semibold text-slate-700">
            Pengaturan admin
          </p>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Field label="Status">
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as ListingStatus)}
                className={inputClass}
              >
                <option value="pending">Pending</option>
                <option value="approved">Approved (tayang)</option>
                <option value="rejected">Rejected</option>
                <option value="archived">Archived</option>
              </select>
            </Field>
            <div className="flex items-end">
              <label className="flex items-center gap-2 text-sm text-slate-700">
                <input
                  type="checkbox"
                  checked={featured}
                  onChange={(e) => setFeatured(e.target.checked)}
                  className="h-4 w-4 rounded border-slate-300"
                />
                Tampilkan sebagai &quot;Pilihan&quot;
              </label>
            </div>
            <Field label="Latitude (untuk peta)">
              <input
                value={lat}
                onChange={(e) => setLat(e.target.value)}
                placeholder="1.4748"
                className={inputClass}
              />
            </Field>
            <Field label="Longitude (untuk peta)">
              <input
                value={lng}
                onChange={(e) => setLng(e.target.value)}
                placeholder="124.8421"
                className={inputClass}
              />
            </Field>
          </div>
        </div>
      )}

      {error && (
        <p className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </p>
      )}

      <div className="flex items-center gap-3">
        <button
          type="submit"
          disabled={saving}
          className="rounded-xl bg-brand-600 px-6 py-3 font-semibold text-white hover:bg-brand-700 disabled:opacity-60"
        >
          {saving
            ? "Menyimpan…"
            : isAdmin
              ? listing
                ? "Simpan perubahan"
                : "Tambah listing"
              : "Kirim listing"}
        </button>
        {isAdmin && (
          <Link
            href="/admin"
            className="rounded-xl px-4 py-3 text-sm font-medium text-slate-600 hover:bg-slate-100"
          >
            Batal
          </Link>
        )}
      </div>
    </form>
  );
}

const inputClass =
  "w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-brand-600 focus:outline-none focus:ring-1 focus:ring-brand-600";

function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block">
      <span className="mb-1 block text-sm font-medium text-slate-700">
        {label}
      </span>
      {children}
    </label>
  );
}
