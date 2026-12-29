"use client";

import { useActionState } from "react";
import { Flag } from "lucide-react";
import { Button } from "@/components/ui/button";
import { FormMessage, Textarea } from "@/components/ui/field";
import { reportOffer, type ReportState } from "./actions";

const reasons = [
  ["wrong_price", "Λάθος τιμή"],
  ["sold_out", "Εξαντλήθηκε"],
  ["other", "Άλλο"],
] as const;

export function ReportForm({ productId }: { productId: string }) {
  const [state, action, pending] = useActionState<ReportState, FormData>(reportOffer, null);

  return (
    <details className="group text-sm">
      <summary className="inline-flex min-h-11 cursor-pointer items-center gap-1.5 font-semibold text-muted hover:text-ink">
        <Flag className="h-4 w-4" aria-hidden /> Κάτι δεν είναι σωστό;
      </summary>
      {state?.success ? (
        <FormMessage success={state.success} />
      ) : (
        <form action={action} className="mt-2 space-y-3 rounded-xl border border-line bg-white p-4">
          <input type="hidden" name="product_id" value={productId} />
          <input type="text" name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden />
          <fieldset className="space-y-2">
            <legend className="mb-1 font-semibold">Τι δεν είναι σωστό;</legend>
            {reasons.map(([value, label]) => (
              <label key={value} className="flex min-h-11 items-center gap-3">
                <input type="radio" name="reason" value={value} required className="h-5 w-5 accent-brand" />
                {label}
              </label>
            ))}
          </fieldset>
          <Textarea name="note" maxLength={500} placeholder="Θες να μας πεις κάτι ακόμα; (προαιρετικό)" aria-label="Σημείωση" />
          <FormMessage error={state?.error} />
          <Button type="submit" variant="secondary" disabled={pending}>
            {pending ? "Μισό λεπτό…" : "Αποστολή"}
          </Button>
        </form>
      )}
    </details>
  );
}
