/** The «Α+» setting: the whole site scales from the root text size. */
export const TEXT_SIZE_COOKIE = "megethos";
export const TEXT_SIZES = ["100%", "112.5%", "125%"] as const;
export const TEXT_SIZE_LABELS = ["Α", "Α+", "Α++"] as const;
export const TEXT_SIZE_NAMES = ["κανονικά", "μεγάλα", "πολύ μεγάλα"] as const;

export function textSizeIndex(value: string | undefined): 0 | 1 | 2 {
  return value === "1" ? 1 : value === "2" ? 2 : 0;
}
