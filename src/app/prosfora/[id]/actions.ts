"use server";

import { createClient } from "@/lib/supabase/server";

export type ReportState = { error?: string; success?: string } | null;

const REASONS = ["wrong_price", "sold_out", "other"] as const;

/** A buyer flags an offer. Goes to the admin page; never hides the offer by itself. */
export async function reportOffer(_prev: ReportState, formData: FormData): Promise<ReportState> {
  // Bots fill every field; people never see this one.
  if (String(formData.get("website") ?? "") !== "") return { success: "Ευχαριστούμε." };

  const productId = String(formData.get("product_id") ?? "");
  const reason = String(formData.get("reason") ?? "") as (typeof REASONS)[number];
  const note = String(formData.get("note") ?? "").trim().slice(0, 500) || null;
  if (!/^[0-9a-f-]{36}$/i.test(productId) || !REASONS.includes(reason))
    return { error: "Διάλεξε τι δεν είναι σωστό." };

  const supabase = await createClient();
  const { error } = await supabase.from("reports").insert({ product_id: productId, reason, note });
  if (error) {
    if (error.message.includes("too_many_reports"))
      return { success: "Ευχαριστούμε. Το έχουν ήδη αναφέρει κι άλλοι και το ελέγχουμε." };
    return { error: "Δεν στάλθηκε. Δοκίμασε ξανά." };
  }
  return { success: "Ευχαριστούμε! Θα το ελέγξουμε μέσα σε μία μέρα." };
}
