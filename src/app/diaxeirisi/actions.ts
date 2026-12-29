"use server";

import { revalidatePath } from "next/cache";
import { getUser, isAdmin } from "@/lib/supabase/server";
import type { ShopStatus } from "@/lib/types";

async function requireAdmin() {
  if (!(await isAdmin())) throw new Error("not allowed");
  const { supabase } = await getUser();
  return supabase;
}

export async function setShopStatus(id: string, status: ShopStatus) {
  const supabase = await requireAdmin();
  const { error } = await supabase.from("shops").update({ status }).eq("id", id);
  revalidatePath("/diaxeirisi");
  revalidatePath("/");
  return error ? { error: error.message } : { success: "ok" };
}

export async function setProductRemoved(id: string, removed: boolean) {
  const supabase = await requireAdmin();
  const { error } = await supabase.from("products").update({ removed_by_admin: removed }).eq("id", id);
  revalidatePath("/diaxeirisi");
  revalidatePath("/");
  return error ? { error: error.message } : { success: "ok" };
}

export async function resolveReport(id: string) {
  const supabase = await requireAdmin();
  const { error } = await supabase.from("reports").update({ resolved_at: new Date().toISOString() }).eq("id", id);
  revalidatePath("/diaxeirisi");
  return error ? { error: error.message } : { success: "ok" };
}
