"use client";

import { useRef, useState } from "react";
import { Camera, Loader2, X } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { PHOTO_BUCKET } from "@/lib/config";
import { makePhotoVersions } from "@/lib/resize-image";
import { thumbPath } from "@/lib/utils";
import { Thumb } from "@/components/thumb";

/**
 * Uploads photos straight to storage under photos/<shopId>/...
 * and puts each saved path in a hidden input called `name`, so the
 * surrounding form sends them with everything else.
 */
export function PhotoUploader({
  shopId,
  name,
  initial = [],
  max = 1,
  prefix = "p",
}: {
  shopId: string;
  name: string;
  initial?: string[];
  max?: number;
  prefix?: string;
}) {
  const [paths, setPaths] = useState<string[]>(initial);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  async function onFiles(files: FileList | null) {
    if (!files?.length) return;
    setError(null);
    setBusy(true);
    const supabase = createClient();
    const room = max - paths.length;
    const chosen = Array.from(files).slice(0, Math.max(0, room));
    const added: string[] = [];

    for (const file of chosen) {
      if (!file.type.startsWith("image/")) continue;
      try {
        const { full, thumb, ext } = await makePhotoVersions(file);
        const path = `${shopId}/${prefix}-${crypto.randomUUID()}.${ext}`;
        // Names never change, so browsers may keep the files for a year.
        const options = { contentType: full.type, upsert: false, cacheControl: "31536000" };
        const { error: upErr } = await supabase.storage.from(PHOTO_BUCKET).upload(path, full, options);
        if (upErr) throw upErr;
        // The small version is a bonus: if it fails, lists fall back to the full photo.
        await supabase.storage.from(PHOTO_BUCKET).upload(thumbPath(path), thumb, options);
        added.push(path);
      } catch {
        setError("Δεν ανέβηκε μια φωτογραφία. Δοκίμασε ξανά.");
      }
    }

    setPaths((prev) => (max === 1 ? added.slice(-1) : [...prev, ...added].slice(0, max)));
    setBusy(false);
    if (inputRef.current) inputRef.current.value = "";
  }

  function remove(path: string) {
    setPaths((prev) => prev.filter((p) => p !== path));
  }

  const canAdd = max === 1 || paths.length < max;

  return (
    <div className="space-y-2">
      {paths.map((p) => (
        <input key={p} type="hidden" name={name} value={p} />
      ))}
      <div className="flex flex-wrap gap-2">
        {paths.map((p, i) => (
          <div key={p} className="relative h-24 w-24 overflow-hidden rounded-xl border border-line bg-paper">
            <Thumb path={p} lazy={false} className="h-full w-full object-cover" />
            {i === 0 && max > 1 && (
              <span className="absolute bottom-1 left-1 rounded bg-ink/80 px-1.5 text-[10px] font-bold text-white">
                Κύρια
              </span>
            )}
            <button
              type="button"
              onClick={() => remove(p)}
              aria-label="Αφαίρεση φωτογραφίας"
              className="absolute right-1 top-1 grid h-6 w-6 place-items-center rounded-full bg-white/90 text-ink shadow"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        ))}
        {canAdd && (
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            disabled={busy}
            className="grid h-24 w-24 place-items-center rounded-xl border-2 border-dashed border-line bg-white text-muted hover:border-brand hover:text-brand"
          >
            {busy ? (
              <Loader2 className="h-6 w-6 animate-spin" aria-label="Ανεβαίνει" />
            ) : (
              <span className="flex flex-col items-center gap-1 text-xs font-semibold">
                <Camera className="h-6 w-6" aria-hidden />
                {paths.length === 0 ? "Φωτογραφία" : max === 1 ? "Αλλαγή" : "Προσθήκη"}
              </span>
            )}
          </button>
        )}
      </div>
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        multiple={max > 1}
        className="hidden"
        onChange={(e) => onFiles(e.target.files)}
      />
      {max > 1 && <p className="text-xs text-muted">Έως {max} φωτογραφίες. Η πρώτη εμφανίζεται στη λίστα.</p>}
      {error && <p className="text-sm text-brand-dark">{error}</p>}
    </div>
  );
}
