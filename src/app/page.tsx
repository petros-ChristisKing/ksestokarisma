import type { Metadata } from "next";
import { Suspense } from "react";
import { PackageOpen } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { asCards, getTownsAndCategories, liveProducts } from "@/lib/queries";
import { Filters } from "@/components/filters";
import { ProductGrid } from "@/components/product-card";
import { ButtonLink } from "@/components/ui/button";
import { JsonLd } from "@/components/json-ld";
import { FormMessage } from "@/components/ui/field";
import { SITE_URL } from "@/lib/seo";

type SearchParams = Promise<{ [key: string]: string | string[] | undefined }>;

function one(v: string | string[] | undefined) {
  return Array.isArray(v) ? v[0] : v;
}

export const metadata: Metadata = { alternates: { canonical: "/" } };

export default async function HomePage({ searchParams }: { searchParams: SearchParams }) {
  const sp = await searchParams;
  const supabase = await createClient();
  const { towns, categories } = await getTownsAndCategories(supabase);

  const town = one(sp.poli);
  const categorySlug = one(sp.katigoria);
  const sort = one(sp.taxinomisi);
  const q = one(sp.q)?.trim();

  let query = liveProducts(supabase);

  if (town && /^\d+$/.test(town)) query = query.eq("shop.town_id", Number(town));
  const category = categories.find((c) => c.slug === categorySlug);
  if (category) query = query.eq("category_id", category.id);
  if (q) {
    // The database folds accents, case and Greeklish the same way for the search words and the offers.
    const { data: words } = await supabase.rpc("search_words", { q });
    for (const w of (words as string[] | null) ?? []) query = query.ilike("search_key", `%${w}%`);
  }

  if (sort === "ekptosi") query = query.order("discount_pct", { ascending: false });
  else if (sort === "fthinotera") query = query.order("new_price", { ascending: true });
  else if (sort === "ligei") query = query.order("ends_at", { ascending: true });
  else query = query.order("created_at", { ascending: false });

  const { data } = await query.limit(60);
  const products = asCards(data);
  const filtered = Boolean(town || category || q);

  // Searches that find nothing tell us which shops to sign up next. Words only, nothing about the person.
  // Only when the words alone found nothing, not when a town or category narrowed it.
  if (q && !town && !category && products.length === 0) await supabase.from("search_misses").insert({ q: q.slice(0, 100) });

  const siteLd = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: "Ξεστοκάρισμα",
    url: `${SITE_URL}/`,
    inLanguage: "el",
    potentialAction: {
      "@type": "SearchAction",
      target: `${SITE_URL}/?q={search_term_string}`,
      "query-input": "required name=search_term_string",
    },
  };

  return (
    <div className="space-y-6">
      <JsonLd data={siteLd} />
      <section className="space-y-1">
        <h1 className="text-2xl font-black leading-tight sm:text-3xl">
          Προσφορές από τα μαγαζιά της περιοχής σου
        </h1>
        <p className="text-muted">Κορινθία και Αργολίδα. Βρες την προσφορά, πήγαινε στο μαγαζί.</p>
      </section>

      {sp.diagrafi && (
        <FormMessage success="Ο λογαριασμός σου διαγράφηκε. Ευχαριστούμε που ήσουν μαζί μας." />
      )}

      <Suspense>
        <Filters towns={towns} categories={categories} />
      </Suspense>

      {products.length > 0 ? (
        <ProductGrid products={products} />
      ) : (
        <EmptyState filtered={filtered} />
      )}
    </div>
  );
}

function EmptyState({ filtered }: { filtered: boolean }) {
  return (
    <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed border-line bg-white px-6 py-14 text-center">
      <PackageOpen className="h-10 w-10 text-muted" aria-hidden />
      {filtered ? (
        <>
          <p className="font-semibold">Δεν βρήκαμε προσφορές με αυτά τα φίλτρα.</p>
          <ButtonLink href="/" variant="secondary" size="sm">
            Καθαρισμός φίλτρων
          </ButtonLink>
        </>
      ) : (
        <>
          <p className="font-semibold">Οι πρώτες προσφορές έρχονται σύντομα.</p>
          <p className="max-w-sm text-sm text-muted">
            Έχεις μαγαζί στην Κορινθία ή στην Αργολίδα; Τα πρώτα 30 καταστήματα μπαίνουν δωρεάν
            για 2 μήνες.
          </p>
          <ButtonLink href="/eisodos" size="sm">
            Γράψε το μαγαζί σου
          </ButtonLink>
        </>
      )}
    </div>
  );
}
