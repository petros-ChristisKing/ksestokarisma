/**
 * Reads a price the way Greeks type it:
 * "79,90"  -> 79.9      "1.200,50" -> 1200.5
 * "1.200"  -> 1200      "12.50"    -> 12.5      "45" -> 45
 * Returns null for anything that isn't a positive price under 1,000,000.
 */
export function parsePrice(input: string | null | undefined): number | null {
  if (!input) return null;
  let s = String(input).replace(/[\s€]/g, "");
  if (!/^\d[\d.,]*$/.test(s)) return null;

  const hasComma = s.includes(",");
  const hasDot = s.includes(".");

  if (hasComma && hasDot) {
    // dots are thousands separators, comma is the decimal mark
    s = s.replace(/\./g, "").replace(",", ".");
  } else if (hasComma) {
    if ((s.match(/,/g) ?? []).length > 1) return null;
    s = s.replace(",", ".");
  } else if (hasDot) {
    const parts = s.split(".");
    // "1.200" or "12.500.000": dots as thousands separators
    if (parts.length > 2 || (parts.length === 2 && parts[1].length === 3)) {
      s = parts.join("");
    }
  }

  const n = Math.round(Number(s) * 100) / 100;
  if (!Number.isFinite(n) || n <= 0 || n >= 1_000_000) return null;
  return n;
}
