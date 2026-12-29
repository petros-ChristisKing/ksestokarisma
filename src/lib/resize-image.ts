/** Photos are shrunk in the browser so uploads are small and fast on mobile data. */

const FULL_MAX_SIDE = 1600;
const THUMB_SHORT_SIDE = 480;

async function encode(
  bitmap: ImageBitmap,
  width: number,
  height: number,
  quality: number,
  type: "image/webp" | "image/jpeg",
): Promise<Blob | null> {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("no canvas");
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(bitmap, 0, 0, width, height);
  return new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, type, quality));
}

/**
 * Two versions of one photo: the full one (longest side 1600 px) for the offer page,
 * and a small one (shortest side 480 px, ~30–50 KB) for lists and cards.
 * Both WebP, or both JPEG on older Safari that can't make WebP.
 */
export async function makePhotoVersions(file: File): Promise<{ full: Blob; thumb: Blob; ext: "webp" | "jpg" }> {
  const bitmap = await createImageBitmap(file);
  try {
    const { width: w, height: h } = bitmap;
    const fullScale = Math.min(1, FULL_MAX_SIDE / Math.max(w, h));
    const thumbScale = Math.min(1, THUMB_SHORT_SIDE / Math.min(w, h));
    const size = (s: number) => [Math.round(w * s), Math.round(h * s)] as const;

    let full = await encode(bitmap, ...size(fullScale), 0.82, "image/webp");
    let type: "image/webp" | "image/jpeg" = "image/webp";
    if (!full || full.type !== "image/webp") {
      type = "image/jpeg";
      full = await encode(bitmap, ...size(fullScale), 0.82, type);
    }
    const thumb = await encode(bitmap, ...size(thumbScale), 0.75, type);
    if (!full || !thumb) throw new Error("could not encode image");
    return { full, thumb, ext: type === "image/webp" ? "webp" : "jpg" };
  } finally {
    bitmap.close();
  }
}
