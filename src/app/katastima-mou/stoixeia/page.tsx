import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { getUser } from "@/lib/supabase/server";
import { getTownsAndCategories } from "@/lib/queries";
import { Card } from "@/components/ui/card";
import type { Shop } from "@/lib/types";
import { ShopForm } from "../shop-form";
import { DeleteAccount } from "./delete-account";

export const metadata: Metadata = { title: "Στοιχεία καταστήματος" };

export default async function ShopDetailsPage() {
  const { supabase, user } = await getUser();
  if (!user) redirect("/eisodos");

  const { data } = await supabase.from("shops").select("*").eq("owner_id", user.id).maybeSingle();
  if (!data) redirect("/katastima-mou");
  const { towns } = await getTownsAndCategories(supabase);

  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <Link href="/katastima-mou" className="inline-flex items-center gap-1 text-sm font-semibold text-muted hover:text-ink">
        <ArrowLeft className="h-4 w-4" aria-hidden /> Πίσω
      </Link>
      <h1 className="text-2xl font-black">Στοιχεία καταστήματος</h1>
      <Card>
        <ShopForm shop={data as Shop} towns={towns} />
      </Card>
      <DeleteAccount shopName={(data as Shop).name} />
    </div>
  );
}
