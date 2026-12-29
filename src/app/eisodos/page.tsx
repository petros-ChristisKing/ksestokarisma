import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getUser } from "@/lib/supabase/server";
import { Card } from "@/components/ui/card";
import { AuthForm } from "./auth-form";

export const metadata: Metadata = { title: "Είσοδος καταστήματος" };

export default async function LoginPage({ searchParams }: PageProps<"/eisodos">) {
  const { user } = await getUser();
  if (user) redirect("/katastima-mou");
  const { tropos } = await searchParams;
  const startMode = tropos === "eisodos" ? "signin" : "signup";

  return (
    <div className="mx-auto max-w-md space-y-6 py-4">
      <div className="space-y-2 text-center">
        {startMode === "signin" ? (
          <h1 className="text-2xl font-black">Είσοδος</h1>
        ) : (
          <>
            <h1 className="text-2xl font-black">Βάλε τις προσφορές του μαγαζιού σου online</h1>
            <p className="text-muted">
              Τα πρώτα 30 καταστήματα μπαίνουν <strong className="text-ink">δωρεάν για 2 μήνες</strong>.
              Μετά, 15€ τον μήνα.
            </p>
          </>
        )}
      </div>
      <Card>
        <AuthForm key={startMode} startMode={startMode} />
      </Card>
    </div>
  );
}
