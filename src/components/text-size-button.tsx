"use client";

import { useState } from "react";
import { TEXT_SIZE_COOKIE, TEXT_SIZE_LABELS, TEXT_SIZE_NAMES, TEXT_SIZES } from "@/lib/text-size";

/** Three text sizes for people who want bigger letters. Remembered for a year. */
export function TextSizeButton({ initial }: { initial: 0 | 1 | 2 }) {
  const [size, setSize] = useState<0 | 1 | 2>(initial);

  function next() {
    const n = ((size + 1) % 3) as 0 | 1 | 2;
    setSize(n);
    document.documentElement.style.fontSize = TEXT_SIZES[n];
    if (n) document.documentElement.dataset.size = String(n);
    else delete document.documentElement.dataset.size;
    document.cookie = `${TEXT_SIZE_COOKIE}=${n}; path=/; max-age=31536000; samesite=lax`;
  }

  return (
    <button
      type="button"
      onClick={next}
      aria-label={`Μέγεθος γραμμάτων: ${TEXT_SIZE_NAMES[size]}. Πάτα για ${TEXT_SIZE_NAMES[(size + 1) % 3]}.`}
      title="Μέγεθος γραμμάτων"
      className="grid h-11 min-w-11 place-items-center rounded-lg px-2 text-base font-black text-ink hover:bg-black/5"
    >
      {TEXT_SIZE_LABELS[size]}
    </button>
  );
}
