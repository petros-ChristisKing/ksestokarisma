import type { Metadata } from "next";
import { Thumb } from "@/components/thumb";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { getUser, isAdmin } from "@/lib/supabase/server";
import { Badge, Card } from "@/components/ui/card";
import { isExpired, formatDate, formatPrice, telHref } from "@/lib/utils";
import { ProductRemoveButton, ResolveReportButton, ShopStatusButtons } from "./admin-buttons";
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

interface AdminReport {
  id: string;
  reason: string;
  note: string | null;
  created_at: string;
  product: { id: string; title: string; shop: { name: string; phone: string } | null } | null;
}

const REASON_LABELS: Record<string, string> = { wrong_price: "Λάθος τιμή", sold_out: "Εξαντλήθηκε", other: "Άλλο" };
const ACTION_LABELS: Record<string, string> = {
  shop_status: "Κατάστημα",
  offer_removed: "Κατέβηκε προσφορά",
  offer_restored: "Επανήλθε προσφορά",
};
const LEAVE_LABELS: Record<string, string> = {
  no_customers: "Δεν έφερε πελάτες",
  too_expensive: "Ακριβό",
  too_hard: "Δύσκολο στη χρήση",
  closing: "Κλείνει το μαγαζί",
  other: "Άλλος λόγος",
};

/** The moment N days ago, for "last 30 days" lists. */
function daysAgoIso(days: number) {
  return new Date(Date.now() - days * 86_400_000).toISOString();
}

/** [value, how many times] sorted by most common. */
function topCounts(values: string[]): [string, number][] {
  const m = new Map<string, number>();
  for (const v of values) if (v) m.set(v, (m.get(v) ?? 0) + 1);
  return [...m.entries()].sort((a, b) => b[1] - a[1]);
}

export default async function AdminPage() {
  const { supabase, user } = await getUser();
  if (!user) redirect("/eisodos?tropos=eisodos");
  if (!(await isAdmin())) notFound();

  const monthAgo = daysAgoIso(30);
  const [
    { data: shopsData },
    { data: productsData },
    { data: reportsData },
    { data: missesData },
    { data: actionsData },
    { data: leaveData },
  ] = await Promise.all([
    supabase
      .from("shops")
      .select("id, name, address, phone, status, is_founding, free_until, created_at, town:towns(name), products(count)")
      .order("created_at", { ascending: false }),
    supabase
      .from("products")
      .select("id, title, photo_paths, old_price, new_price, ends_at, is_hidden, removed_by_admin, created_at, shop:shops(id, name)")
      .order("created_at", { ascending: false })
      .limit(100),
    supabase
      .from("reports")
      .select("id, reason, note, created_at, product:products(id, title, shop:shops(name, phone))")
      .is("resolved_at", null)
      .order("created_at", { ascending: false })
      .limit(50),
    supabase.from("search_misses").select("q").gte("created_at", monthAgo).limit(1000),
    supabase.from("admin_actions").select("id, detail, action, created_at").order("created_at", { ascending: false }).limit(20),
    supabase.from("leave_reasons").select("reason"),
  ]);

  const reports = (reportsData ?? []) as unknown as AdminReport[];
  const misses = topCounts((missesData ?? []).map((m) => String(m.q).toLocaleLowerCase("el").trim())).slice(0, 20);
  const actions = (actionsData ?? []) as { id: number; detail: string | null; action: string; created_at: string }[];
  const leaves = topCounts((leaveData ?? []).map((l) => LEAVE_LABELS[String(l.reason)] ?? String(l.reason)));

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

      {reports.length > 0 && (
        <section className="space-y-3">
          <h2 className="text-lg font-bold">Αναφορές από αγοραστές ({reports.length})</h2>
          {reports.map((r) => (
            <Card key={r.id} className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="min-w-0 space-y-1">
                <p className="font-semibold">
                  {REASON_LABELS[r.reason] ?? r.reason}:{" "}
                  {r.product ? (
                    <Link href={`/prosfora/${r.product.id}`} className="hover:text-brand">
                      {r.product.title}
                    </Link>
                  ) : (
                    "προσφορά που διαγράφηκε"
                  )}
                </p>
                {r.note && <p className="text-sm">«{r.note}»</p>}
                <p className="text-sm text-muted">
                  {r.product?.shop ? `${r.product.shop.name} · ${r.product.shop.phone} · ` : ""}
                  {formatDate(r.created_at)}
                </p>
              </div>
              <ResolveReportButton id={r.id} />
            </Card>
          ))}
        </section>
      )}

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
            const first = p.photo_paths[0];
            const expired = isExpired(p.ends_at);
            return (
              <Card key={p.id} className="flex items-center gap-3 p-3">
                <div className="h-14 w-14 shrink-0 overflow-hidden rounded-lg bg-paper">
                  {first && <Thumb path={first} className="h-full w-full object-cover" />}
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

      <div className="grid gap-6 md:grid-cols-2">
        <section className="space-y-3">
          <h2 className="text-lg font-bold">Αναζητήσεις χωρίς αποτέλεσμα (30 μέρες)</h2>
          <p className="text-sm text-muted">Τι ψάχνει ο κόσμος και δεν βρίσκει: ιδέες για μαγαζιά που λείπουν.</p>
          {misses.length === 0 ? (
            <p className="text-sm text-muted">Καμία ακόμα.</p>
          ) : (
            <ul className="divide-y divide-line rounded-2xl border border-line bg-white text-sm">
              {misses.map(([q, n]) => (
                <li key={q} className="flex justify-between gap-3 px-4 py-2">
                  <span className="truncate">{q}</span>
                  <span className="font-semibold text-muted">{n}</span>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="space-y-3">
          <h2 className="text-lg font-bold">Τελευταίες ενέργειες διαχείρισης</h2>
          {actions.length === 0 ? (
            <p className="text-sm text-muted">Καμία ακόμα.</p>
          ) : (
            <ul className="divide-y divide-line rounded-2xl border border-line bg-white text-sm">
              {actions.map((a) => (
                <li key={a.id} className="px-4 py-2">
                  <span className="text-muted">{formatDate(a.created_at)} · </span>
                  {ACTION_LABELS[a.action] ?? a.action}: {a.detail}
                </li>
              ))}
            </ul>
          )}
          {leaves.length > 0 && (
            <>
              <h3 className="pt-2 font-bold">Γιατί έφυγαν καταστήματα</h3>
              <ul className="text-sm">
                {leaves.map(([r, n]) => (
                  <li key={r}>
                    {r}: <strong>{n}</strong>
                  </li>
                ))}
              </ul>
            </>
          )}
        </section>
      </div>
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
