"use client";

import { useState } from "react";
import { photoUrl, thumbUrl } from "@/lib/utils";

/**
 * Shows a photo's small version, and the full photo if no small version exists
 * (photos uploaded before small versions were made).
 */
export function Thumb({
  path,
  alt = "",
  className,
  lazy = true,
}: {
  path: string;
  alt?: string;
  className?: string;
  lazy?: boolean;
}) {
  const [useFull, setUseFull] = useState(false);
  const src = (useFull ? photoUrl(path) : thumbUrl(path)) ?? "";

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt={alt}
      loading={lazy ? "lazy" : undefined}
      decoding="async"
      className={className}
      onError={() => setUseFull(true)}
      // The image may fail before the page becomes interactive and onError is wired up.
      ref={(el) => {
        if (el && !useFull && el.complete && el.naturalWidth === 0) setUseFull(true);
      }}
    />
  );
}
