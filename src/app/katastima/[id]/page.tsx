import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Store } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { asCards, liveProducts } from "@/lib/queries";
import { ProductGrid } from "@/components/product-card";
import { ShopContact } from "@/components/shop-contact";
import { Card } from "@/components/ui/card";
import { photoUrl } from "@/lib/utils";

type Params = Promise<{ id: string }>;
const UUID = /^[0-9a-f-]{36}$/i;

async function getShop(id: string) {
  if (!UUID.test(id)) return null;
  const supabase = await createClient();
  const { data } = await supabase
    .from("shops")
    .select("id, name, description, address, phone, opening_hours, photo_path, status, town:towns(name)")
    .eq("id", id)
    .eq("status", "approved")
    .maybeSingle();
  return data as unknown as {
    id: string;
    name: string;
    description: string | null;
    address: string;
    phone: string;
    opening_hours: string | null;
    photo_path: string | null;
    town: { name: string } | null;
  } | null;
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { id } = await params;
  const shop = await getShop(id);
  if (!shop) return { title: "Το κατάστημα δεν βρέθηκε" };
  return {
    title: `${shop.name}${shop.town ? `, ${shop.town.name}` : ""}`,
    description: `Προσφορές του καταστήματος ${shop.name}. ${shop.address}${shop.town ? `, ${shop.town.name}` : ""}.`,
  };
}

export default async function ShopPage({ params }: { params: Params }) {
  const { id } = await params;
  const shop = await getShop(id);
  if (!shop) notFound();

  const supabase = await createClient();
  const { data } = await liveProducts(supabase)
    .eq("shop_id", shop.id)
    .order("created_at", { ascending: false });
  const products = asCards(data);
  const img = photoUrl(shop.photo_path);

  return (
    <div className="space-y-6">
      <div className="grid gap-6 md:grid-cols-[1fr_360px]">
        <div className="space-y-3">
          <div className="flex items-center gap-4">
            <div className="h-20 w-20 shrink-0 overflow-hidden rounded-2xl border border-line bg-white">
              {img ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={img} alt={shop.name} className="h-full w-full object-cover" />
              ) : (
                <div className="grid h-full place-items-center text-muted">
                  <Store className="h-8 w-8" aria-hidden />
                </div>
              )}
            </div>
            <div>
              <h1 className="text-2xl font-black leading-tight">{shop.name}</h1>
              {shop.town && <p className="text-muted">{shop.town.name}</p>}
            </div>
          </div>
          {shop.description && <p className="whitespace-pre-line">{shop.description}</p>}
        </div>
        <Card>
          <ShopContact shop={shop} showName={false} />
        </Card>
      </div>

      <section className="space-y-3">
        <h2 className="text-lg font-bold">
          Προσφορές ({products.length})
        </h2>
        {products.length > 0 ? (
          <ProductGrid products={products} />
        ) : (
          <p className="rounded-2xl border border-dashed border-line bg-white p-8 text-center text-muted">
            Αυτή τη στιγμή δεν υπάρχουν ενεργές προσφορές.
          </p>
        )}
      </section>
    </div>
  );
}
