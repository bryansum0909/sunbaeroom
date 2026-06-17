"use client";

import Image from "next/image";
import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { PHOTO_BUCKET } from "@/lib/constants";

const MAX_SIZE = 5 * 1024 * 1024; // 5MB

export default function PhotoUpload({
  value,
  onChange,
}: {
  value: string[];
  onChange: (urls: string[]) => void;
}) {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleFiles(files: FileList | null) {
    if (!files?.length) return;
    if (!process.env.NEXT_PUBLIC_SUPABASE_URL) {
      setError("Supabase belum terhubung — isi .env.local dulu.");
      return;
    }

    setError(null);
    setUploading(true);
    try {
      const supabase = createClient();
      const uploaded: string[] = [];

      for (const file of Array.from(files)) {
        if (!file.type.startsWith("image/")) {
          setError("Hanya file gambar yang diperbolehkan.");
          continue;
        }
        if (file.size > MAX_SIZE) {
          setError("Ukuran foto maksimal 5MB.");
          continue;
        }
        const ext = file.name.split(".").pop() || "jpg";
        const path = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;

        const { error: upErr } = await supabase.storage
          .from(PHOTO_BUCKET)
          .upload(path, file, { cacheControl: "3600", upsert: false });

        if (upErr) {
          setError(upErr.message);
          continue;
        }
        const { data } = supabase.storage.from(PHOTO_BUCKET).getPublicUrl(path);
        uploaded.push(data.publicUrl);
      }

      if (uploaded.length) onChange([...value, ...uploaded]);
    } catch {
      setError("Gagal upload foto. Coba lagi.");
    } finally {
      setUploading(false);
    }
  }

  return (
    <div>
      <div className="flex flex-wrap gap-3">
        {value.map((url) => (
          <div
            key={url}
            className="relative h-24 w-32 overflow-hidden rounded-lg border border-slate-200"
          >
            <Image src={url} alt="" fill sizes="128px" className="object-cover" />
            <button
              type="button"
              onClick={() => onChange(value.filter((u) => u !== url))}
              className="absolute right-1 top-1 grid h-6 w-6 place-items-center rounded-full bg-black/60 text-xs text-white hover:bg-black/80"
              aria-label="Hapus foto"
            >
              ✕
            </button>
          </div>
        ))}

        <label className="grid h-24 w-32 cursor-pointer place-items-center rounded-lg border-2 border-dashed border-slate-300 text-center text-xs text-slate-500 hover:border-brand-500 hover:text-brand-600">
          {uploading ? "Mengunggah…" : "+ Tambah foto"}
          <input
            type="file"
            accept="image/*"
            multiple
            disabled={uploading}
            onChange={(e) => handleFiles(e.target.files)}
            className="hidden"
          />
        </label>
      </div>

      {error && <p className="mt-2 text-sm text-red-600">{error}</p>}
      <p className="mt-2 text-xs text-slate-400">
        Format gambar, maks 5MB per foto. Foto pertama jadi sampul.
      </p>
    </div>
  );
}
