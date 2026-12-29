import type { Metadata } from "next";
import { Clock, MapPin, Phone, Search, ShieldCheck, Store, Tag, Upload } from "lucide-react";
import { ButtonLink } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { DEFAULT_OFFER_DAYS, MAX_LIVE_PRODUCTS, MAX_OFFER_DAYS, MAX_PHOTOS } from "@/lib/config";
import { shareMetadata } from "@/lib/seo";

const title = "Πώς λειτουργεί";
const description =
  "Πώς βρίσκεις προσφορές από τα μαγαζιά της περιοχής σου, και πώς ένα κατάστημα βάζει τις προσφορές του στο ξεστοκάρισμα.";

export const metadata: Metadata = {
  title,
  description,
  ...shareMetadata({ title, description, path: "/pos-leitourgei" }),
};

const shopperSteps = [
  { icon: Search, text: "Βλέπεις τις προσφορές. Διαλέγεις κατηγορία και πόλη." },
  { icon: Tag, text: "Πατάς μια προσφορά και βλέπεις την τιμή, τις φωτογραφίες και το μαγαζί." },
  { icon: Phone, text: "Τηλεφωνείς ή πας κατευθείαν στο μαγαζί. Δεν χρειάζεσαι λογαριασμό." },
];

const shopSteps = [
  { icon: Store, text: "Γράφεσαι με email και κωδικό και συμπληρώνεις τα στοιχεία του μαγαζιού." },
  { icon: Upload, text: `Ανεβάζεις προσφορές: έως ${MAX_PHOTOS} φωτογραφίες, παλιά και νέα τιμή, πόσα κομμάτια έχεις.` },
  { icon: ShieldCheck, text: "Ελέγχουμε το μαγαζί και το ενεργοποιούμε, συνήθως μέσα σε μία μέρα." },
  { icon: MapPin, text: "Οι πελάτες βλέπουν την προσφορά και σε παίρνουν τηλέφωνο ή έρχονται στο μαγαζί." },
];

const rules = [
  `Έως ${MAX_LIVE_PRODUCTS} προσφορές ανεβασμένες ταυτόχρονα.`,
  `Κάθε προσφορά ισχύει ${DEFAULT_OFFER_DAYS} μέρες, ή όσο ορίσεις εσύ, έως ${MAX_OFFER_DAYS}. Μετά κατεβαίνει μόνη της και την ανανεώνεις με ένα κλικ.`,
  "Η νέα τιμή πρέπει να είναι μικρότερη από την παλιά.",
  "Μόνο φυσικά καταστήματα στην Κορινθία και την Αργολίδα.",
  "Ξεκινάμε με εργαλεία, οικοδομικά, ηλεκτρολογικά, υδραυλικά και κηπουρικά.",
];

function Steps({ steps }: { steps: { icon: typeof Search; text: string }[] }) {
  return (
    <ol className="space-y-3">
      {steps.map(({ icon: Icon, text }, i) => (
        <li key={i} className="flex items-start gap-3">
          <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-brand/10 text-brand">
            <Icon className="h-5 w-5" aria-hidden />
          </span>
          <p className="pt-1.5">{text}</p>
        </li>
      ))}
    </ol>
  );
}

export default function HowItWorksPage() {
  return (
    <div className="mx-auto max-w-3xl space-y-8 py-2">
      <div className="space-y-2">
        <h1 className="text-3xl font-black">Πώς λειτουργεί</h1>
        <p className="text-lg text-muted">
          Τα μαγαζιά της περιοχής βάζουν εδώ τις προσφορές και τα ξεστοκαρίσματά τους. Εσύ τα βλέπεις και
          αγοράζεις κατευθείαν από το μαγαζί.
        </p>
      </div>

      <section className="space-y-4">
        <h2 className="text-xl font-black">Για αγοραστές</h2>
        <Steps steps={shopperSteps} />
        <p className="text-sm text-muted">
          Δεν πουλάμε εμείς τίποτα. Η τιμή και η διαθεσιμότητα δίνονται από το κατάστημα, οπότε καλό είναι
          να τηλεφωνήσεις πριν πας.
        </p>
      </section>

      <section className="space-y-4">
        <h2 className="text-xl font-black">Για καταστήματα</h2>
        <Steps steps={shopSteps} />

        <Card className="space-y-3">
          <p className="flex items-center gap-2 font-bold">
            <Clock className="h-5 w-5 text-brand" aria-hidden /> Οι κανόνες
          </p>
          <ul className="list-disc space-y-1.5 pl-5">
            {rules.map((r) => (
              <li key={r}>{r}</li>
            ))}
          </ul>
        </Card>

        <Card className="space-y-2 border-brand/30 bg-brand/5">
          <p className="font-bold">Πόσο κοστίζει</p>
          <p>
            Τα πρώτα 30 καταστήματα μπαίνουν <strong>δωρεάν για 2 μήνες</strong>. Μετά, 15€ τον μήνα.
          </p>
        </Card>

        <div className="flex flex-wrap gap-3">
          <ButtonLink href="/eisodos" size="lg">
            Γράψε το μαγαζί σου
          </ButtonLink>
          <ButtonLink href="/epikoinonia" size="lg" variant="secondary">
            Έχω μια ερώτηση
          </ButtonLink>
        </div>
      </section>
    </div>
  );
}
