import type { Metadata } from "next";
import Link from "next/link";
import { JsonLd } from "@/components/json-ld";
import { DEFAULT_OFFER_DAYS, MAX_LIVE_PRODUCTS, MAX_OFFER_DAYS } from "@/lib/config";
import { shareMetadata } from "@/lib/seo";

const title = "Ερωτήσεις";
const description = "Απαντήσεις σε ό,τι ρωτούν αγοραστές και καταστήματα για το ξεστοκάρισμα.";

export const metadata: Metadata = {
  title,
  description,
  ...shareMetadata({ title, description, path: "/erotiseis" }),
};

const buyers: [string, string][] = [
  ["Χρειάζομαι λογαριασμό;", "Όχι. Βλέπεις όλες τις προσφορές χωρίς εγγραφή."],
  ["Αγοράζω από εδώ;", "Όχι. Αγοράζεις από το μαγαζί: τηλεφωνείς ή πας εκεί. Εμείς δεν πουλάμε τίποτα."],
  [
    "Είναι σίγουρη η τιμή;",
    "Την τιμή και τη διαθεσιμότητα τις δίνει το μαγαζί. Καλό είναι να τηλεφωνήσεις πριν πας. Αν δεις κάτι λάθος, πάτα «Κάτι δεν είναι σωστό;» στη σελίδα της προσφοράς.",
  ],
  [
    "Τι είναι η «χαμηλότερη τιμή των 30 ημερών πριν την έκπτωση»;",
    "Ο νόμος ορίζει ότι η έκπτωση υπολογίζεται από τη χαμηλότερη τιμή που είχε το προϊόν στο μαγαζί τις 30 ημέρες πριν ξεκινήσει η έκπτωση. Αυτή είναι η τιμή που βλέπεις διαγραμμένη.",
  ],
  ["Σε ποιες περιοχές;", "Σε μαγαζιά της Κορινθίας και της Αργολίδας."],
];

const shops: [string, string][] = [
  ["Πόσο κοστίζει;", "Τα πρώτα 30 καταστήματα μπαίνουν δωρεάν για 2 μήνες. Μετά, 15€ τον μήνα."],
  ["Πόσες προσφορές μπορώ να βάλω;", `Έως ${MAX_LIVE_PRODUCTS} προσφορές ανεβασμένες ταυτόχρονα.`],
  [
    "Πόσο διαρκεί μια προσφορά;",
    `${DEFAULT_OFFER_DAYS} μέρες, ή όσο ορίσεις εσύ, έως ${MAX_OFFER_DAYS}. Μετά κατεβαίνει μόνη της και την ανανεώνεις με ένα κλικ.`,
  ],
  ["Πότε φαίνονται οι προσφορές μου;", "Μόλις ελέγξουμε το κατάστημα, συνήθως μέσα σε μία μέρα."],
  ["Ποια παλιά τιμή γράφω;", "Τη χαμηλότερη τιμή που είχε το προϊόν στο μαγαζί σου τις 30 ημέρες πριν ξεκινήσει η έκπτωση, όπως ορίζει ο νόμος."],
  ["Ξέχασα τον κωδικό μου.", "Πάτα «Είσοδος» και μετά «Ξέχασες τον κωδικό;». Θα σου στείλουμε σύνδεσμο στο email."],
  ["Πώς διαγράφω τον λογαριασμό μου;", "Στο «Ο λογαριασμός μου» → «Στοιχεία καταστήματος» → «Διαγραφή λογαριασμού»."],
];

function List({ items }: { items: [string, string][] }) {
  return (
    <dl className="space-y-5">
      {items.map(([q, a]) => (
        <div key={q} className="space-y-1">
          <dt className="font-bold">{q}</dt>
          <dd className="text-ink/90">{a}</dd>
        </div>
      ))}
    </dl>
  );
}

export default function QuestionsPage() {
  const faqLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: [...buyers, ...shops].map(([q, a]) => ({
      "@type": "Question",
      name: q,
      acceptedAnswer: { "@type": "Answer", text: a },
    })),
  };

  return (
    <div className="mx-auto max-w-3xl space-y-8 py-2">
      <JsonLd data={faqLd} />
      <h1 className="text-3xl font-black">Ερωτήσεις</h1>
      <section className="space-y-4">
        <h2 className="text-xl font-black">Για αγοραστές</h2>
        <List items={buyers} />
      </section>
      <section className="space-y-4">
        <h2 className="text-xl font-black">Για καταστήματα</h2>
        <List items={shops} />
      </section>
      <p className="text-muted">
        Δεν βρήκες απάντηση; <Link href="/epikoinonia" className="font-semibold text-brand hover:underline">Γράψε μας</Link>.
      </p>
    </div>
  );
}
