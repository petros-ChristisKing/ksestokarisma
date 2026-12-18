import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getUser } from "@/lib/supabase/server";
import { Card } from "@/components/ui/card";
import { AuthForm } from "./auth-form";

export const metadata: Metadata = { title: "Είσοδος καταστήματος" };

export default async function LoginPage() {
  const { user } = await getUser();
  if (user) redirect("/katastima-mou");

  return (
    <div className="mx-auto max-w-md space-y-6 py-4">
      <div className="space-y-2 text-center">
        <h1 className="text-2xl font-black">Βάλε τις προσφορές του μαγαζιού σου online</h1>
        <p className="text-muted">
          Τα πρώτα 30 καταστήματα μπαίνουν <strong className="text-ink">δωρεάν για 2 μήνες</strong>.
          Μετά, 15€ τον μήνα.
        </p>
      </div>
      <Card>
        <AuthForm />
      </Card>
    </div>
  );
}
