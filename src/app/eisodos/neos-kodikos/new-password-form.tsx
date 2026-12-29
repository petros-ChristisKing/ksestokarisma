"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { Field, FormMessage, Input } from "@/components/ui/field";
import { setNewPassword, type AuthState } from "../actions";

export function NewPasswordForm() {
  const [state, action, pending] = useActionState<AuthState, FormData>(setNewPassword, null);
  return (
    <form action={action} className="space-y-4">
      <Field label="Νέος κωδικός" htmlFor="password" hint="Τουλάχιστον 8 χαρακτήρες.">
        <Input id="password" name="password" type="password" autoComplete="new-password" minLength={8} required />
      </Field>
      <Field label="Ξανά ο νέος κωδικός" htmlFor="password2">
        <Input id="password2" name="password2" type="password" autoComplete="new-password" minLength={8} required />
      </Field>
      <FormMessage error={state?.error} />
      <Button type="submit" className="w-full" disabled={pending}>
        {pending ? "Μισό λεπτό…" : "Αποθήκευση κωδικού"}
      </Button>
    </form>
  );
}
