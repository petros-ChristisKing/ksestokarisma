import type { MetadataRoute } from "next";
import { createClient } from "@supabase/supabase-js";
import { SUPABASE_PUBLISHABLE_KEY, SUPABASE_URL } from "@/lib/config";
import { SITE_URL } from "@/lib/seo";

// The list of pages Google reads: the fixed pages, every live offer and every approved shop.
export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const supabase = createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
    auth: { persistSession: false },
  });
  const now = new Date().toISOString();

  const [{ data: offers }, { data: shops }] = await Promise.all([
    supabase
      .from("products")
      .select("id, updated_at, shop:shops!inner(status)")
      .eq("is_hidden", false)
      .eq("removed_by_admin", false)
      .gt("ends_at", now)
      .eq("shop.status", "approved"),
    supabase.from("shops").select("id, updated_at").eq("status", "approved"),
  ]);

  return [
    { url: `${SITE_URL}/`, changeFrequency: "daily", priority: 1 },
    { url: `${SITE_URL}/pos-leitourgei`, changeFrequency: "monthly", priority: 0.5 },
    { url: `${SITE_URL}/erotiseis`, changeFrequency: "monthly", priority: 0.5 },
    { url: `${SITE_URL}/epikoinonia`, changeFrequency: "yearly", priority: 0.3 },
    ...(shops ?? []).map((s) => ({
      url: `${SITE_URL}/katastima/${s.id}`,
      lastModified: s.updated_at,
      changeFrequency: "weekly" as const,
      priority: 0.7,
    })),
    ...(offers ?? []).map((o) => ({
      url: `${SITE_URL}/prosfora/${o.id}`,
      lastModified: o.updated_at,
      changeFrequency: "weekly" as const,
      priority: 0.8,
    })),
  ];
}
