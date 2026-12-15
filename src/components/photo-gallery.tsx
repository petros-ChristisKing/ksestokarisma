"use client";

import { useState } from "react";
import { ImageOff } from "lucide-react";
import { cn, photoUrl } from "@/lib/utils";

export function PhotoGallery({ paths, alt }: { paths: string[]; alt: string }) {
  const [active, setActive] = useState(0);
  const urls = paths.map((p) => photoUrl(p)).filter(Boolean) as string[];

  if (urls.length === 0) {
    return (
      <div className="grid aspect-square place-items-center rounded-2xl border border-line bg-white text-muted md:aspect-[4/3]">
        <ImageOff className="h-10 w-10" aria-hidden />
      </div>
    );
  }

  return (
    <div className="space-y-2">
      <div className="aspect-square overflow-hidden rounded-2xl border border-line bg-white md:aspect-[4/3]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={urls[active]} alt={alt} className="h-full w-full object-contain" />
      </div>
      {urls.length > 1 && (
        <div className="flex gap-2 overflow-x-auto">
          {urls.map((u, i) => (
            <button
              key={u}
              type="button"
              onClick={() => setActive(i)}
              aria-label={`Φωτογραφία ${i + 1}`}
              className={cn(
                "h-16 w-16 shrink-0 overflow-hidden rounded-lg border-2",
                i === active ? "border-brand" : "border-transparent opacity-70",
              )}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={u} alt="" className="h-full w-full object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
