"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export type AuthState = { error?: string; success?: string } | null;

function readCredentials(formData: FormData) {
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");
  return { email, password };
}

export async function signIn(_prev: AuthState, formData: FormData): Promise<AuthState> {
  const { email, password } = readCredentials(formData);
  if (!email || !password) return { error: "Συμπλήρωσε email και κωδικό." };

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) {
    if (error.message.toLowerCase().includes("email not confirmed"))
      return { error: "Επιβεβαίωσε πρώτα το email σου από το μήνυμα που σου στείλαμε." };
    return { error: "Λάθος email ή κωδικός." };
  }
  redirect("/katastima-mou");
}

export async function signUp(_prev: AuthState, formData: FormData): Promise<AuthState> {
  const { email, password } = readCredentials(formData);
  if (!email || !password) return { error: "Συμπλήρωσε email και κωδικό." };
  if (password.length < 8) return { error: "Ο κωδικός πρέπει να έχει τουλάχιστον 8 χαρακτήρες." };

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signUp({ email, password });
  if (error) {
    if (error.message.toLowerCase().includes("already registered"))
      return { error: "Υπάρχει ήδη λογαριασμός με αυτό το email. Κάνε είσοδο." };
    return { error: "Δεν έγινε η εγγραφή. Δοκίμασε ξανά." };
  }
  if (!data.session) {
    return {
      success: "Σου στείλαμε email. Πάτα τον σύνδεσμο που περιέχει και μετά κάνε είσοδο εδώ.",
    };
  }
  redirect("/katastima-mou");
}

export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/");
}
