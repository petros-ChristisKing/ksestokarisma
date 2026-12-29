import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ExternalLink, ImageOff, Pencil, Plus, Settings } from "lucide-react";
import { getUser, isAdmin } from "@/lib/supabase/server";
import { getTownsAndCategories } from "@/lib/queries";
import { Badge, Card } from "@/components/ui/card";
import { ButtonLink, Button } from "@/components/ui/button";
import { FormMessage } from "@/components/ui/field";
import { CONTACT_EMAIL, MAX_LIVE_PRODUCTS } from "@/lib/config";
import type { Product, Shop } from "@/lib/types";
import { daysLeftLabel, isExpired, isLiveProduct, formatDate, formatPrice } from "@/lib/utils";
import { signOut } from "../eisodos/actions";
import { ShopForm } from "./shop-form";
import { ProductRowActions } from "./product-row-actions";
import { Thumb } from "@/components/thumb";

export const metadata: Metadata = { title: "Το κατάστημά μου" };

type SearchParams = Promise<{ [key: string]: string | string[] | undefined }>;

export default async function MyShopPage({ searchParams }: { searchParams: SearchParams }) {
  const sp = await searchParams;
  const { supabase, user } = await getUser();
  if (!user) redirect("/eisodos?tropos=eisodos");

  const [{ data: shopData }, admin] = await Promise.all([
    supabase.from("shops").select("*").eq("owner_id", user.id).maybeSingle(),
    isAdmin(),
  ]);
  const shop = shopData as Shop | null;

  if (!shop) {
    const { towns } = await getTownsAndCategories(supabase);
    return (
      <div className="mx-auto max-w-2xl space-y-6">
        <TopBar email={user.email ?? ""} admin={admin} />
        {sp.kodikos && <FormMessage success="Ο νέος σου κωδικός αποθηκεύτηκε." />}
        <div className="space-y-1">
          <h1 className="text-2xl font-black">Στοιχεία καταστήματος</h1>
          <p className="text-muted">
            Αυτά βλέπουν οι πελάτες όταν πατάνε μια προσφορά σου. Τα ελέγχουμε και ενεργοποιούμε
            το κατάστημα, συνήθως μέσα σε μία μέρα.
          </p>
        </div>
        <Card>
          <ShopForm shop={null} towns={towns} />
        </Card>
      </div>
    );
  }

  const { data: productData } = await supabase
    .from("products")
    .select("*")
    .eq("shop_id", shop.id)
    .order("created_at", { ascending: false });
  const products = (productData ?? []) as Product[];

  const liveCount = products.filter(isLiveProduct).length;
  const atLimit = liveCount >= MAX_LIVE_PRODUCTS;

  return (
    <div className="space-y-6">
      <TopBar email={user.email ?? ""} admin={admin} />

      {sp.kodikos && <FormMessage success="Ο νέος σου κωδικός αποθηκεύτηκε." />}
      {sp.neo && (
        <FormMessage success="Το κατάστημα καταχωρήθηκε. Μπορείς ήδη να ανεβάζεις προσφορές· θα φανούν μόλις το εγκρίνουμε." />
      )}
      {sp.apothikeftike && <FormMessage success="Η προσφορά αποθηκεύτηκε." />}

      <Card className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-xl font-black">{shop.name}</h1>
            <StatusBadge status={shop.status} />
          </div>
          <StatusText shop={shop} />
        </div>
        <div className="flex flex-wrap gap-2">
          {shop.status === "approved" && (
            <ButtonLink href={`/katastima/${shop.id}`} variant="secondary" size="sm">
              <ExternalLink className="h-4 w-4" aria-hidden /> Η σελίδα μου
            </ButtonLink>
          )}
          <ButtonLink href="/katastima-mou/stoixeia" variant="secondary" size="sm">
            <Settings className="h-4 w-4" aria-hidden /> Στοιχεία
          </ButtonLink>
        </div>
      </Card>

      <section className="space-y-3">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold">Οι προσφορές μου</h2>
            <p className="text-sm text-muted">
              {liveCount} από {MAX_LIVE_PRODUCTS} ενεργές
            </p>
          </div>
          {atLimit ? (
            <Button disabled size="sm">Έφτασες το όριο</Button>
          ) : (
            <ButtonLink href="/katastima-mou/proion/neo" size="sm">
              <Plus className="h-4 w-4" aria-hidden /> Νέα προσφορά
            </ButtonLink>
          )}
        </div>

        {products.length === 0 ? (
          <Card className="text-center text-muted">
            Δεν έχεις ανεβάσει ακόμα προσφορές. Πάτα «Νέα προσφορά» για να ξεκινήσεις.
          </Card>
        ) : (
          <ul className="space-y-3">
            {products.map((p) => {
              const expired = isExpired(p.ends_at);
              const first = p.photo_paths[0];
              return (
                <li key={p.id}>
                  <Card className="space-y-3 p-3">
                    <div className="flex gap-3">
                    <div className="h-20 w-20 shrink-0 overflow-hidden rounded-xl bg-paper">
                      {first ? (
                        <Thumb path={first} className="h-full w-full object-cover" />
                      ) : (
                        <div className="grid h-full place-items-center text-muted">
                          <ImageOff className="h-6 w-6" aria-hidden />
                        </div>
                      )}
                    </div>
                    <div className="min-w-0 flex-1 space-y-2">
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="truncate font-semibold">{p.title}</p>
                          <p className="text-sm">
                            <span className="font-bold text-brand">{formatPrice(p.new_price)}</span>{" "}
                            <span className="text-muted line-through">{formatPrice(p.old_price)}</span>
                            {p.discount_pct ? <span className="text-muted"> · −{p.discount_pct}%</span> : null}
                          </p>
                        </div>
                        <ProductStatus product={p} expired={expired} />
                      </div>
                    </div>
                    </div>
                      {/* Buttons get the card's full width, so on phones they sit side by side. */}
                      <div className="flex flex-wrap items-center gap-2">
                        {!p.removed_by_admin && (
                          <ButtonLink href={`/katastima-mou/proion/${p.id}`} variant="secondary" size="sm">
                            <Pencil className="h-4 w-4" aria-hidden /> Αλλαγή
                          </ButtonLink>
                        )}
                        <ProductRowActions id={p.id} hidden={p.is_hidden} expired={expired} />
                      </div>
                  </Card>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}

function TopBar({ email, admin }: { email: string; admin: boolean }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-2 text-sm text-muted">
      <span>Λογαριασμός: {email}</span>
      <div className="flex items-center gap-3">
        {admin && (
          <Link href="/diaxeirisi" className="font-semibold text-brand hover:underline">
            Διαχείριση
          </Link>
        )}
        <form action={signOut}>
          <button type="submit" className="font-semibold hover:text-ink">
            Αποσύνδεση
          </button>
        </form>
      </div>
    </div>
  );
}

function StatusBadge({ status }: { status: Shop["status"] }) {
  if (status === "approved") return <Badge tone="green">Ενεργό</Badge>;
  if (status === "suspended") return <Badge tone="red">Σε αναστολή</Badge>;
  return <Badge tone="accent">Σε έλεγχο</Badge>;
}

function StatusText({ shop }: { shop: Shop }) {
  if (shop.status === "pending")
    return (
      <p className="text-sm text-muted">
        Ελέγχουμε τα στοιχεία σου. Μπορείς ήδη να ανεβάζεις προσφορές· θα εμφανιστούν μόλις
        ενεργοποιηθεί το κατάστημα.
      </p>
    );
  if (shop.status === "suspended")
    return (
      <p className="text-sm text-muted">
        Οι προσφορές σου δεν εμφανίζονται. Γράψε μας στο{" "}
        <a href={`mailto:${CONTACT_EMAIL}`} className="font-semibold text-ink underline">
          {CONTACT_EMAIL}
        </a>
        .
      </p>
    );
  if (shop.free_until)
    return (
      <p className="text-sm text-muted">
        Δωρεάν μέχρι <strong className="text-ink">{formatDate(shop.free_until)}</strong>.
      </p>
    );
  return null;
}

function ProductStatus({ product, expired }: { product: Product; expired: boolean }) {
  if (product.removed_by_admin) return <Badge tone="red">Αφαιρέθηκε από τη διαχείριση</Badge>;
  if (expired) return <Badge tone="neutral">Έληξε</Badge>;
  if (product.is_hidden) return <Badge tone="neutral">Κρυφή</Badge>;
  return <Badge tone="green">{daysLeftLabel(product.ends_at)}</Badge>;
}
