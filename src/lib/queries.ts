import type { SupabaseClient } from "@supabase/supabase-js";
import type { Category, ProductCardData, Town } from "@/lib/types";

export const CARD_SELECT =
  "id, title, photo_paths, old_price, new_price, discount_pct, ends_at, shop:shops!inner(id, name, town_id, status, town:towns(name))";

export async function getTownsAndCategories(supabase: SupabaseClient) {
  const [towns, categories] = await Promise.all([
    supabase.from("towns").select("id, name, region").order("sort_order"),
    supabase.from("categories").select("id, name, slug").order("sort_order"),
  ]);
  return {
    towns: (towns.data ?? []) as Town[],
    categories: (categories.data ?? []) as Category[],
  };
}

/** Live offers only: approved shop, not hidden, not removed, not expired. */
export function liveProducts(supabase: SupabaseClient) {
  return supabase
    .from("products")
    .select(CARD_SELECT)
    .eq("is_hidden", false)
    .eq("removed_by_admin", false)
    .gt("ends_at", new Date().toISOString())
    .eq("shop.status", "approved");
}

export function asCards(rows: unknown): ProductCardData[] {
  return (rows ?? []) as ProductCardData[];
}
