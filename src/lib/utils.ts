import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { PHOTO_BUCKET, SUPABASE_URL } from "@/lib/config";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

const wholeEuros = new Intl.NumberFormat("el-GR", {
  style: "currency",
  currency: "EUR",
  maximumFractionDigits: 0,
});
const withCents = new Intl.NumberFormat("el-GR", {
  style: "currency",
  currency: "EUR",
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

/** 45 € for whole euros, 79,90 € otherwise. */
export function formatPrice(value: number) {
  return Number.isInteger(value) ? wholeEuros.format(value) : withCents.format(value);
}

export function photoUrl(path: string | null | undefined) {
  if (!path) return null;
  return `${SUPABASE_URL}/storage/v1/object/public/${PHOTO_BUCKET}/${path}`;
}

/** Storage name of a photo's small version: shop/p-<uuid>.webp → shop/p-<uuid>-t.webp */
export function thumbPath(path: string) {
  return path.replace(/\.(webp|jpg)$/, "-t.$1");
}

/** Small version for lists and cards. Photos uploaded before 29 Dec 2026 have none: <Thumb> falls back. */
export function thumbUrl(path: string | null | undefined) {
  if (!path) return null;
  return photoUrl(thumbPath(path));
}

/** Calendar date (YYYY-MM-DD) in Greek time. */
function athensDate(d: Date) {
  return d.toLocaleDateString("sv-SE", { timeZone: "Europe/Athens" });
}

export function isExpired(endsAt: string) {
  return new Date(endsAt).getTime() <= Date.now();
}

/** Whole calendar days until the offer's last day: today = 0, tomorrow = 1. */
export function daysLeft(endsAt: string) {
  if (isExpired(endsAt)) return -1;
  const end = Date.parse(athensDate(new Date(endsAt)));
  const today = Date.parse(athensDate(new Date()));
  return Math.round((end - today) / 86_400_000);
}

export function daysLeftLabel(endsAt: string) {
  const d = daysLeft(endsAt);
  if (d < 0) return "Έληξε";
  if (d === 0) return "Λήγει σήμερα";
  if (d === 1) return "Λήγει αύριο";
  return `Λήγει σε ${d} μέρες`;
}

export function formatDate(value: string) {
  return new Date(value).toLocaleDateString("el-GR", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

/** Opens Google Maps straight on directions to the shop, not on a list of search results. */
export function mapsUrl(address: string, town: string) {
  return `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(
    `${address}, ${town}, Ελλάδα`,
  )}`;
}

export function telHref(phone: string) {
  return `tel:${phone.replace(/[^\d+]/g, "")}`;
}

/** Turns a Postgres error from our triggers/constraints into a Greek message. */
export function friendlyDbError(message: string | undefined) {
  if (!message) return "Κάτι πήγε στραβά. Δοκίμασε ξανά.";
  if (message.includes("new_price_lower_than_old"))
    return "Η νέα τιμή πρέπει να είναι μικρότερη από την παλιά.";
  if (/[Α-Ωα-ω]/.test(message)) return message; // already Greek (from our triggers)
  if (message.includes("duplicate key") && message.includes("owner_id"))
    return "Έχεις ήδη καταχωρήσει κατάστημα.";
  return "Κάτι πήγε στραβά. Δοκίμασε ξανά.";
}

export function isLiveProduct(p: { is_hidden: boolean; removed_by_admin: boolean; ends_at: string }) {
  return !p.is_hidden && !p.removed_by_admin && new Date(p.ends_at).getTime() > Date.now();
}
