import type { Metadata } from "next";
import { Store, Tag } from "lucide-react";
import { ButtonLink } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Έρχεται σύντομα",
  robots: { index: false, follow: false },
};

export default function ComingSoonPage() {
  return (
    <div className="mx-auto flex max-w-2xl flex-col items-center gap-8 py-10 text-center sm:py-16">
      <span className="grid h-20 w-20 place-items-center rounded-3xl bg-brand text-5xl font-black text-white shadow-lg shadow-brand/20">
        ξ
      </span>

      <div className="space-y-3">
        <p className="text-sm font-bold uppercase tracking-widest text-brand">Έρχεται σύντομα</p>
        <h1 className="text-3xl font-black leading-tight sm:text-5xl">
          Οι προσφορές των μαγαζιών της περιοχής σου, σε ένα μέρος.
        </h1>
        <p className="mx-auto max-w-lg text-lg text-muted">
          Κορινθία και Αργολίδα. Δες την προσφορά στο κινητό σου, τηλεφώνησε ή πήγαινε κατευθείαν στο
          μαγαζί.
        </p>
      </div>

      <div className="grid w-full gap-3 sm:grid-cols-2">
        <div className="flex items-start gap-3 rounded-2xl border border-line bg-white p-5 text-left">
          <Tag className="mt-0.5 h-6 w-6 shrink-0 text-brand" aria-hidden />
          <div>
            <p className="font-bold">Για αγοραστές</p>
            <p className="text-sm text-muted">Ξεστοκαρίσματα και εκπτώσεις από φυσικά καταστήματα κοντά σου.</p>
          </div>
        </div>
        <div className="flex items-start gap-3 rounded-2xl border border-line bg-white p-5 text-left">
          <Store className="mt-0.5 h-6 w-6 shrink-0 text-brand" aria-hidden />
          <div>
            <p className="font-bold">Για καταστήματα</p>
            <p className="text-sm text-muted">Τα πρώτα 30 μαγαζιά μπαίνουν δωρεάν για 2 μήνες.</p>
          </div>
        </div>
      </div>

      <div className="flex flex-wrap justify-center gap-3">
        <ButtonLink href="/eisodos" size="lg">
          Έχεις μαγαζί; Γράψου τώρα
        </ButtonLink>
        <ButtonLink href="/pos-leitourgei" size="lg" variant="secondary">
          Πώς λειτουργεί
        </ButtonLink>
      </div>
    </div>
  );
}
