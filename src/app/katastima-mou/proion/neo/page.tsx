import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { getUser } from "@/lib/supabase/server";
import { getTownsAndCategories } from "@/lib/queries";
import { Card } from "@/components/ui/card";
import { ProductForm } from "../../product-form";

export const metadata: Metadata = { title: "Νέα προσφορά" };

export default async function NewProductPage() {
  const { supabase, user } = await getUser();
  if (!user) redirect("/eisodos");

  const { data: shop } = await supabase.from("shops").select("id").eq("owner_id", user.id).maybeSingle();
  if (!shop) redirect("/katastima-mou");
  const { categories } = await getTownsAndCategories(supabase);

  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <Link href="/katastima-mou" className="inline-flex items-center gap-1 text-sm font-semibold text-muted hover:text-ink">
        <ArrowLeft className="h-4 w-4" aria-hidden /> Πίσω
      </Link>
      <h1 className="text-2xl font-black">Νέα προσφορά</h1>
      <Card>
        <ProductForm shopId={shop.id} categories={categories} />
      </Card>
    </div>
  );
}
