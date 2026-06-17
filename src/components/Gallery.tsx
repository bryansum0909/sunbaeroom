"use client";

import Image from "next/image";
import { useState } from "react";

export default function Gallery({
  photos,
  name,
}: {
  photos: string[];
  name: string;
}) {
  const [active, setActive] = useState(0);

  if (photos.length === 0) {
    return (
      <div className="grid aspect-[16/10] w-full place-items-center rounded-2xl bg-slate-100 text-slate-400">
        Tanpa foto
      </div>
    );
  }

  return (
    <div>
      <div className="relative aspect-[16/10] w-full overflow-hidden rounded-2xl bg-slate-100">
        <Image
          src={photos[active]}
          alt={name}
          fill
          priority
          sizes="(max-width: 1024px) 100vw, 66vw"
          className="object-cover"
        />
      </div>

      {photos.length > 1 && (
        <div className="mt-3 flex gap-3 overflow-x-auto pb-1">
          {photos.map((p, i) => (
            <button
              key={p}
              type="button"
              onClick={() => setActive(i)}
              aria-label={`Foto ${i + 1}`}
              className={`relative h-16 w-24 flex-none overflow-hidden rounded-lg transition ${
                i === active
                  ? "ring-2 ring-brand-600"
                  : "opacity-70 hover:opacity-100"
              }`}
            >
              <Image src={p} alt="" fill sizes="96px" className="object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
