// These two values are public by design (they ship to every browser).
// Access to data is controlled by the database's row-level security rules.
export const SUPABASE_URL =
  process.env.NEXT_PUBLIC_SUPABASE_URL ?? "https://etpyjfmbncyxwmqvibum.supabase.co";

export const SUPABASE_PUBLISHABLE_KEY =
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ??
  "sb_publishable_8iyIULxCw3R0a1PjPiVubw_A3VwFPhB";

export const CONTACT_EMAIL = "info@ksestokarisma.gr";

export const PHOTO_BUCKET = "photos";

export const MAX_LIVE_PRODUCTS = 30;
export const MAX_PHOTOS = 5;
export const DEFAULT_OFFER_DAYS = 30;
export const MAX_OFFER_DAYS = 90;
