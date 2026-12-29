import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { getUser, isAdmin } from "@/lib/supabase/server";
import { Badge, Card } from "@/components/ui/card";
import { isExpired, formatDate, formatPrice, photoUrl, telHref } from "@/lib/utils";
import { ProductRemoveButton, ShopStatusButtons } from "./admin-buttons";
import type { ShopStatus } from "@/lib/types";

export const metadata: Metadata = { title: "Διαχείριση", robots: { index: false } };

interface AdminShop {
  id: string;
  name: string;
  address: string;
  phone: string;
  status: ShopStatus;
  is_founding: boolean;
  free_until: string | null;
  created_at: string;
  town: { name: string } | null;
  products: { count: number }[];
}

interface AdminProduct {
  id: string;
  title: string;
  photo_paths: string[];
  old_price: number;
  new_price: number;
  ends_at: string;
  is_hidden: boolean;
  removed_by_admin: boolean;
  created_at: string;
  shop: { id: string; name: string } | null;
}

export default async function AdminPage() {
  const { supabase, user } = await getUser();
  if (!user) redirect("/eisodos?tropos=eisodos");
  if (!(await isAdmin())) notFound();

  const [{ data: shopsData }, { data: productsData }] = await Promise.all([
    supabase
      .from("shops")
      .select("id, name, address, phone, status, is_founding, free_until, created_at, town:towns(name), products(count)")
      .order("created_at", { ascending: false }),
    supabase
      .from("products")
      .select("id, title, photo_paths, old_price, new_price, ends_at, is_hidden, removed_by_admin, created_at, shop:shops(id, name)")
      .order("created_at", { ascending: false })
      .limit(100),
  ]);

  const shops = (shopsData ?? []) as unknown as AdminShop[];
  const products = (productsData ?? []) as unknown as AdminProduct[];
  const pending = shops.filter((s) => s.status === "pending");
  const others = shops.filter((s) => s.status !== "pending");
  const foundingUsed = shops.filter((s) => s.is_founding).length;

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <h1 className="text-2xl font-black">Διαχείριση</h1>
        <p className="text-sm text-muted">
          Δωρεάν θέσεις: {foundingUsed} από 30 · Καταστήματα: {shops.length} · Προσφορές: {products.length}
        </p>
      </div>

      <section className="space-y-3">
        <h2 className="text-lg font-bold">Περιμένουν έγκριση ({pending.length})</h2>
        {pending.length === 0 ? (
          <p className="text-sm text-muted">Κανένα.</p>
        ) : (
          pending.map((s) => <ShopRow key={s.id} shop={s} />)
        )}
      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-bold">Όλα τα καταστήματα ({others.length})</h2>
        {others.map((s) => (
          <ShopRow key={s.id} shop={s} />
        ))}
      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-bold">Τελευταίες προσφορές</h2>
        <div className="space-y-2">
          {products.map((p) => {
            const img = photoUrl(p.photo_paths[0]);
            const expired = isExpired(p.ends_at);
            return (
              <Card key={p.id} className="flex items-center gap-3 p-3">
                <div className="h-14 w-14 shrink-0 overflow-hidden rounded-lg bg-paper">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  {img && <img src={img} alt="" className="h-full w-full object-cover" />}
                </div>
                <div className="min-w-0 flex-1">
                  <Link href={`/prosfora/${p.id}`} className="block truncate font-semibold hover:text-brand">
                    {p.title}
                  </Link>
                  <p className="truncate text-sm text-muted">
                    {formatPrice(p.new_price)} (από {formatPrice(p.old_price)}) · {p.shop?.name}
                  </p>
                  <div className="mt-1 flex gap-1">
                    {p.removed_by_admin && <Badge tone="red">Κατεβασμένη</Badge>}
                    {p.is_hidden && <Badge>Κρυφή</Badge>}
                    {expired && <Badge>Έληξε</Badge>}
                  </div>
                </div>
                <ProductRemoveButton id={p.id} removed={p.removed_by_admin} />
              </Card>
            );
          })}
        </div>
      </section>
    </div>
  );
}

function ShopRow({ shop }: { shop: AdminShop }) {
  return (
    <Card className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="min-w-0 space-y-1">
        <div className="flex flex-wrap items-center gap-2">
          <p className="font-bold">{shop.name}</p>
          {shop.status === "approved" && <Badge tone="green">Ενεργό</Badge>}
          {shop.status === "pending" && <Badge tone="accent">Σε έλεγχο</Badge>}
          {shop.status === "suspended" && <Badge tone="red">Αναστολή</Badge>}
          {shop.is_founding && <Badge>Δωρεάν έως {shop.free_until ? formatDate(shop.free_until) : "-"}</Badge>}
        </div>
        <p className="text-sm text-muted">
          {shop.address}
          {shop.town ? `, ${shop.town.name}` : ""} ·{" "}
          <a href={telHref(shop.phone)} className="underline">
            {shop.phone}
          </a>{" "}
          · {shop.products?.[0]?.count ?? 0} προσφορές · γράφτηκε {formatDate(shop.created_at)}
        </p>
      </div>
      <ShopStatusButtons id={shop.id} status={shop.status} />
    </Card>
  );
}
