"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { Button } from "@/components/ui/button";
import { Field, FormMessage, Input } from "@/components/ui/field";
import { cn } from "@/lib/utils";
import { signIn, signUp, type AuthState } from "./actions";

export function AuthForm({ startMode = "signup" }: { startMode?: "signin" | "signup" }) {
  const [mode, setMode] = useState<"signin" | "signup">(startMode);
  const [signInState, signInAction, signingIn] = useActionState<AuthState, FormData>(signIn, null);
  const [signUpState, signUpAction, signingUp] = useActionState<AuthState, FormData>(signUp, null);

  const isSignup = mode === "signup";
  const state = isSignup ? signUpState : signInState;
  const pending = isSignup ? signingUp : signingIn;

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 rounded-xl bg-paper p-1">
        {(
          [
            ["signup", "Νέο κατάστημα"],
            ["signin", "Έχω λογαριασμό"],
          ] as const
        ).map(([m, label]) => (
          <button
            key={m}
            type="button"
            onClick={() => setMode(m)}
            className={cn(
              "h-10 rounded-lg text-sm font-semibold",
              mode === m ? "bg-white shadow-sm" : "text-muted",
            )}
          >
            {label}
          </button>
        ))}
      </div>

      <form action={isSignup ? signUpAction : signInAction} className="space-y-4">
        <Field label="Email" htmlFor="email">
          <Input id="email" name="email" type="email" autoComplete="email" required />
        </Field>
        <Field
          label="Κωδικός"
          htmlFor="password"
          hint={isSignup ? "Τουλάχιστον 8 χαρακτήρες." : undefined}
        >
          <Input
            id="password"
            name="password"
            type="password"
            autoComplete={isSignup ? "new-password" : "current-password"}
            minLength={isSignup ? 8 : undefined}
            required
          />
        </Field>
        <FormMessage error={state?.error} success={state?.success} />
        <Button type="submit" className="w-full" disabled={pending}>
          {pending ? "Μισό λεπτό…" : isSignup ? "Δημιουργία λογαριασμού" : "Είσοδος"}
        </Button>
        {!isSignup && (
          <p className="text-center text-sm">
            <Link href="/eisodos/xechasa" className="font-semibold text-muted hover:text-brand hover:underline">
              Ξέχασες τον κωδικό;
            </Link>
          </p>
        )}
      </form>
    </div>
  );
}
