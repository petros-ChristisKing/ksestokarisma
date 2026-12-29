import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, CalendarClock, Navigation, Package, Phone } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { ShopContact } from "@/components/shop-contact";
import { PhotoGallery } from "@/components/photo-gallery";
import { Badge, Card } from "@/components/ui/card";
import { ButtonLink } from "@/components/ui/button";
import { ShareButtons } from "@/components/share-buttons";
import { cn, daysLeftLabel, isExpired, formatPrice, mapsUrl, photoUrl, telHref } from "@/lib/utils";
import { buttonVariants } from "@/components/ui/button";
import { JsonLd } from "@/components/json-ld";
import { SITE_URL } from "@/lib/seo";
import { ReportForm } from "./report-form";
import { shareMetadata } from "@/lib/seo";

type Params = Promise<{ id: string }>;

const UUID = /^[0-9a-f-]{36}$/i;

async function getProduct(id: string) {
  if (!UUID.test(id)) return null;
  const supabase = await createClient();
  const { data } = await supabase
    .from("products")
    .select(
      "id, title, description, photo_paths, old_price, new_price, discount_pct, quantity, ends_at, is_hidden, removed_by_admin, category:categories(name, slug), shop:shops(id, name, address, phone, opening_hours, status, town:towns(name))",
    )
    .eq("id", id)
    .maybeSingle();
  return data as unknown as ProductDetail | null;
}

interface ProductDetail {
  id: string;
  title: string;
  description: string | null;
  photo_paths: string[];
  old_price: number;
  new_price: number;
  discount_pct: number | null;
  quantity: number | null;
  ends_at: string;
  is_hidden: boolean;
  removed_by_admin: boolean;
  category: { name: string; slug: string } | null;
  shop: {
    id: string;
    name: string;
    address: string;
    phone: string;
    opening_hours: string | null;
    status: string;
    town: { name: string } | null;
  } | null;
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { id } = await params;
  const p = await getProduct(id);
  if (!p) return { title: "Η προσφορά δεν βρέθηκε", robots: { index: false } };
  const where = p.shop ? ` στο ${p.shop.name}${p.shop.town ? `, ${p.shop.town.name}` : ""}` : "";
  const title = `${p.title}: ${formatPrice(p.new_price)}${p.discount_pct ? ` (−${p.discount_pct}%)` : ""}`;
  const description = `Από ${formatPrice(p.old_price)} τώρα ${formatPrice(p.new_price)}${where}.`;
  return {
    title,
    description,
    ...shareMetadata({ title, description, path: `/prosfora/${p.id}`, image: photoUrl(p.photo_paths[0]) }),
  };
}

export default async function ProductPage({ params }: { params: Params }) {
  const { id } = await params;
  const p = await getProduct(id);
  if (!p || !p.shop) return <GoneOffer />;

  const expired = isExpired(p.ends_at);
  const unavailable = expired || p.is_hidden || p.removed_by_admin || p.shop.status !== "approved";

  const town = p.shop.town?.name ?? "";
  const productLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: p.title,
    description: p.description ?? undefined,
    image: p.photo_paths.map((x) => photoUrl(x)),
    category: p.category?.name,
    url: `${SITE_URL}/prosfora/${p.id}`,
    offers: {
      "@type": "Offer",
      price: p.new_price.toFixed(2),
      priceCurrency: "EUR",
      priceValidUntil: p.ends_at.slice(0, 10),
      availability: unavailable || p.quantity === 0 ? "https://schema.org/OutOfStock" : "https://schema.org/InStoreOnly",
      seller: { "@type": "Store", name: p.shop.name, telephone: p.shop.phone, address: { "@type": "PostalAddress", streetAddress: p.shop.address, addressLocality: town, addressCountry: "GR" } },
    },
  };

  return (
    <div className="space-y-4 pb-20 md:pb-0">
      <JsonLd data={productLd} />
      <Link href="/" className="inline-flex items-center gap-1 text-sm font-semibold text-muted hover:text-ink">
        <ArrowLeft className="h-4 w-4" aria-hidden /> Όλες οι προσφορές
      </Link>

      <div className="grid gap-6 md:grid-cols-2">
        <PhotoGallery paths={p.photo_paths} alt={p.title} />

        <div className="space-y-5">
          <div className="space-y-2">
            {p.category && (
              <Link
                href={`/?katigoria=${p.category.slug}`}
                className="text-sm font-semibold text-muted hover:text-brand"
              >
                {p.category.name}
              </Link>
            )}
            <h1 className="break-words text-2xl font-black leading-tight">{p.title}</h1>
          </div>

          {unavailable ? (
            <Card className="bg-paper">
              <p className="font-semibold">Αυτή η προσφορά δεν ισχύει πια.</p>
              <p className="text-sm text-muted">Δες τι άλλο έχει το κατάστημα παρακάτω.</p>
            </Card>
          ) : (
            <div className="space-y-3">
              <div className="flex flex-wrap items-end gap-3">
                <span className="text-4xl font-black text-brand">{formatPrice(p.new_price)}</span>
                <span className="pb-1 text-lg text-muted line-through">{formatPrice(p.old_price)}</span>
                {p.discount_pct ? <Badge tone="accent" className="mb-1.5 text-sm">−{p.discount_pct}%</Badge> : null}
              </div>
              <p className="text-sm text-muted">
                Χαμηλότερη τιμή των 30 ημερών πριν την έκπτωση: {formatPrice(p.old_price)}
              </p>
              <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted">
                <span className="inline-flex items-center gap-1">
                  <CalendarClock className="h-4 w-4" aria-hidden /> {daysLeftLabel(p.ends_at)}
                </span>
                {p.quantity !== null && (
                  <span className="inline-flex items-center gap-1">
                    <Package className="h-4 w-4" aria-hidden />
                    {p.quantity === 0
                      ? "Εξαντλήθηκε"
                      : p.quantity === 1
                        ? "Έμεινε 1 κομμάτι"
                        : `Έμειναν ${p.quantity} κομμάτια`}
                  </span>
                )}
              </div>
            </div>
          )}

          {p.description && <p className="whitespace-pre-line text-ink/90">{p.description}</p>}

          <Card>
            <p className="mb-3 text-sm font-bold uppercase tracking-wide text-muted">Πού θα το βρεις</p>
            <ShopContact shop={p.shop} />
          </Card>

          {!unavailable && (
            <ShareButtons
              path={`/prosfora/${p.id}`}
              text={`${p.title}: ${formatPrice(p.new_price)} αντί ${formatPrice(p.old_price)} στο ${p.shop.name}${p.shop.town ? `, ${p.shop.town.name}` : ""}.`}
            />
          )}

          <ReportForm productId={p.id} />

          <p className="text-sm text-muted">
            Η τιμή και η διαθεσιμότητα δίνονται από το κατάστημα. Καλό είναι να τηλεφωνήσεις πριν πας.
          </p>
        </div>
      </div>

      {!unavailable && (
        <div className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-2 gap-2 border-t border-line bg-white/95 px-4 pt-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] backdrop-blur md:hidden">
          <a href={telHref(p.shop.phone)} className={cn(buttonVariants({ variant: "primary", size: "lg" }), "h-14")}>
            <Phone className="h-5 w-5" aria-hidden /> Κλήση
          </a>
          <a
            href={mapsUrl(p.shop.address, town)}
            target="_blank"
            rel="noopener noreferrer"
            className={cn(buttonVariants({ variant: "secondary", size: "lg" }), "h-14")}
          >
            <Navigation className="h-5 w-5" aria-hidden /> Οδηγίες
          </a>
        </div>
      )}
    </div>
  );
}

/** Shared links to offers that ended or were removed land here instead of a bare 404. */
function GoneOffer() {
  return (
    <div className="flex flex-col items-center gap-4 py-20 text-center">
      <p className="text-lg font-semibold">Αυτή η προσφορά δεν υπάρχει πια.</p>
      <p className="max-w-sm text-muted">Μπορεί να έληξε ή να εξαντλήθηκε. Δες τις προσφορές που ισχύουν τώρα.</p>
      <ButtonLink href="/">Όλες οι προσφορές</ButtonLink>
    </div>
  );
}
