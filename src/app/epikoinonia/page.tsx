import type { Metadata } from "next";
import { Mail } from "lucide-react";
import { Card } from "@/components/ui/card";
import { CONTACT_EMAIL } from "@/lib/config";
import { shareMetadata } from "@/lib/seo";

const title = "Επικοινωνία";
const description = "Έχεις ερώτηση για το ξεστοκάρισμα ή θέλεις να βάλεις το μαγαζί σου; Γράψε μας.";

export const metadata: Metadata = {
  title,
  description,
  ...shareMetadata({ title, description, path: "/epikoinonia" }),
};

export default function ContactPage() {
  return (
    <div className="mx-auto max-w-xl space-y-6 py-2">
      <div className="space-y-2">
        <h1 className="text-3xl font-black">Επικοινωνία</h1>
        <p className="text-lg text-muted">
          Έχεις μαγαζί και θέλεις να μάθεις περισσότερα; Βρήκες κάτι λάθος σε μια προσφορά; Γράψε μας και θα
          σου απαντήσουμε.
        </p>
      </div>
      <Card>
        <a href={`mailto:${CONTACT_EMAIL}`} className="flex items-center gap-3 text-lg font-bold text-brand hover:underline">
          <Mail className="h-6 w-6" aria-hidden />
          {CONTACT_EMAIL}
        </a>
      </Card>
      <p className="text-sm text-muted">
        Για μια συγκεκριμένη προσφορά (τιμή, διαθεσιμότητα) τηλεφώνησε κατευθείαν στο μαγαζί. Το τηλέφωνό του
        είναι στη σελίδα της προσφοράς.
      </p>
    </div>
  );
}
