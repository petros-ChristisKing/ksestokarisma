import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { getUser } from "@/lib/supabase/server";
import { getTownsAndCategories } from "@/lib/queries";
import { Card } from "@/components/ui/card";
import type { Product } from "@/lib/types";
import { ProductForm } from "../../product-form";

export const metadata: Metadata = { title: "Αλλαγή προσφοράς" };

const UUID = /^[0-9a-f-]{36}$/i;

export default async function EditProductPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!UUID.test(id)) notFound();

  const { supabase, user } = await getUser();
  if (!user) redirect("/eisodos");

  const { data: shop } = await supabase.from("shops").select("id").eq("owner_id", user.id).maybeSingle();
  if (!shop) redirect("/katastima-mou");

  const { data: product } = await supabase
    .from("products")
    .select("*")
    .eq("id", id)
    .eq("shop_id", shop.id)
    .maybeSingle();
  if (!product || product.removed_by_admin) notFound();

  const { categories } = await getTownsAndCategories(supabase);

  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <Link href="/katastima-mou" className="inline-flex items-center gap-1 text-sm font-semibold text-muted hover:text-ink">
        <ArrowLeft className="h-4 w-4" aria-hidden /> Πίσω
      </Link>
      <h1 className="text-2xl font-black">Αλλαγή προσφοράς</h1>
      <Card>
        <ProductForm shopId={shop.id} categories={categories} product={product as Product} />
      </Card>
    </div>
  );
}
