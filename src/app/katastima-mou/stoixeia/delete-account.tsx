"use client";

import { useActionState } from "react";
import { Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Field, FormMessage, Input, Select } from "@/components/ui/field";
import { deleteMyAccount, type FormState } from "../actions";

export function DeleteAccount({ shopName }: { shopName: string }) {
  const [state, action, pending] = useActionState<FormState, FormData>(deleteMyAccount, null);

  return (
    <details className="rounded-2xl border border-line bg-white p-4">
      <summary className="flex min-h-11 cursor-pointer items-center gap-2 font-semibold text-brand-dark">
        <Trash2 className="h-4 w-4" aria-hidden /> Διαγραφή λογαριασμού
      </summary>
      <form action={action} className="mt-3 space-y-4">
        <p className="text-sm">
          Διαγράφονται <strong>για πάντα</strong> το κατάστημα, όλες οι προσφορές, οι φωτογραφίες και ο
          λογαριασμός σου. Δεν γίνεται αναίρεση.
        </p>
        <Field label="Γιατί φεύγεις; (προαιρετικό)" htmlFor="leave_reason">
          <Select id="leave_reason" name="leave_reason" defaultValue="">
            <option value="">Δεν θέλω να πω</option>
            <option value="no_customers">Δεν μου έφερε πελάτες</option>
            <option value="too_expensive">Είναι ακριβό</option>
            <option value="too_hard">Είναι δύσκολο στη χρήση</option>
            <option value="closing">Κλείνει το μαγαζί</option>
            <option value="other">Άλλος λόγος</option>
          </Select>
        </Field>
        <Field label={`Γράψε «${shopName}» για επιβεβαίωση`} htmlFor="confirm_name">
          <Input id="confirm_name" name="confirm_name" autoComplete="off" required />
        </Field>
        <FormMessage error={state?.error} />
        <Button type="submit" disabled={pending} className="bg-brand-dark">
          {pending ? "Διαγραφή…" : "Διαγραφή για πάντα"}
        </Button>
      </form>
    </details>
  );
}
