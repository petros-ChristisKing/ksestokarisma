import type { Metadata } from "next";
import Link from "next/link";
import { Card } from "@/components/ui/card";
import { ResetRequestForm } from "./reset-request-form";

export const metadata: Metadata = { title: "Ξέχασα τον κωδικό", robots: { index: false } };

export default async function ForgotPasswordPage({ searchParams }: PageProps<"/eisodos/xechasa">) {
  const { lathos } = await searchParams;
  return (
    <div className="mx-auto max-w-md space-y-6 py-4">
      <div className="space-y-2 text-center">
        <h1 className="text-2xl font-black">Ξέχασες τον κωδικό;</h1>
        <p className="text-muted">Γράψε το email του λογαριασμού σου και θα σου στείλουμε σύνδεσμο για νέο κωδικό.</p>
      </div>
      {lathos && (
        <p className="rounded-xl bg-red-50 p-3 text-center text-sm font-semibold text-red-800">
          Ο σύνδεσμος έληξε ή χρησιμοποιήθηκε ήδη. Ζήτα καινούριο εδώ.
        </p>
      )}
      <Card>
        <ResetRequestForm />
      </Card>
      <p className="text-center text-sm">
        <Link href="/eisodos?tropos=eisodos" className="font-semibold text-muted hover:text-brand hover:underline">
          Πίσω στην είσοδο
        </Link>
      </p>
    </div>
  );
}
