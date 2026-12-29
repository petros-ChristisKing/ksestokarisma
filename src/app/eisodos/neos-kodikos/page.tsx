import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getUser } from "@/lib/supabase/server";
import { Card } from "@/components/ui/card";
import { NewPasswordForm } from "./new-password-form";

export const metadata: Metadata = { title: "Νέος κωδικός", robots: { index: false } };

export default async function NewPasswordPage() {
  const { user } = await getUser();
  // Only reachable through the link in the email, which logs the person in first.
  if (!user) redirect("/eisodos/xechasa?lathos=1");

  return (
    <div className="mx-auto max-w-md space-y-6 py-4">
      <div className="space-y-2 text-center">
        <h1 className="text-2xl font-black">Διάλεξε νέο κωδικό</h1>
        <p className="text-muted">Για τον λογαριασμό {user.email}</p>
      </div>
      <Card>
        <NewPasswordForm />
      </Card>
    </div>
  );
}
