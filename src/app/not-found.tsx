import type { Metadata } from "next";
import { ButtonLink } from "@/components/ui/button";

export const metadata: Metadata = { title: "Η σελίδα δεν βρέθηκε", robots: { index: false } };

export default function NotFound() {
  return (
    <div className="flex flex-col items-center gap-4 py-20 text-center">
      <p className="text-5xl font-black text-brand">404</p>
      <p className="text-lg font-semibold">Δεν βρήκαμε αυτή τη σελίδα.</p>
      <ButtonLink href="/">Δες όλες τις προσφορές</ButtonLink>
    </div>
  );
}
