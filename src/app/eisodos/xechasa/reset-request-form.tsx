"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { Field, FormMessage, Input } from "@/components/ui/field";
import { requestPasswordReset, type AuthState } from "../actions";

export function ResetRequestForm() {
  const [state, action, pending] = useActionState<AuthState, FormData>(requestPasswordReset, null);
  return (
    <form action={action} className="space-y-4">
      <Field label="Email" htmlFor="email">
        <Input id="email" name="email" type="email" autoComplete="email" required />
      </Field>
      <FormMessage error={state?.error} success={state?.success} />
      <Button type="submit" className="w-full" disabled={pending}>
        {pending ? "Μισό λεπτό…" : "Στείλε μου σύνδεσμο"}
      </Button>
    </form>
  );
}
