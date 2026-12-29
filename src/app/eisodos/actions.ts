"use server";

import { headers } from "next/headers";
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

/** Sends the "set a new password" email. Same answer whether or not the email has an account. */
export async function requestPasswordReset(_prev: AuthState, formData: FormData): Promise<AuthState> {
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  if (!email) return { error: "Γράψε το email σου." };

  const host = (await headers()).get("host") ?? "ksestokarisma.gr";
  const origin = host.startsWith("localhost") ? `http://${host}` : `https://${host}`;

  const supabase = await createClient();
  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${origin}/auth/callback?next=/eisodos/neos-kodikos`,
  });
  if (error && error.status === 429)
    return { error: "Έγιναν πολλές προσπάθειες. Δοκίμασε ξανά σε λίγο." };
  return {
    success:
      "Αν υπάρχει λογαριασμός με αυτό το email, σου στείλαμε σύνδεσμο για νέο κωδικό. Άνοιξέ τον από αυτή τη συσκευή.",
  };
}

export async function setNewPassword(_prev: AuthState, formData: FormData): Promise<AuthState> {
  const password = String(formData.get("password") ?? "");
  const again = String(formData.get("password2") ?? "");
  if (password.length < 8) return { error: "Ο κωδικός πρέπει να έχει τουλάχιστον 8 χαρακτήρες." };
  if (password !== again) return { error: "Οι δύο κωδικοί δεν είναι ίδιοι." };

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "Ο σύνδεσμος έληξε. Ζήτα νέο από το «Ξέχασες τον κωδικό;»." };

  const { error } = await supabase.auth.updateUser({ password });
  if (error) {
    if (error.code === "same_password") return { error: "Αυτός είναι ο παλιός σου κωδικός. Διάλεξε έναν καινούριο." };
    return { error: "Δεν άλλαξε ο κωδικός. Δοκίμασε ξανά." };
  }
  redirect("/katastima-mou?kodikos=allaxe");
}
