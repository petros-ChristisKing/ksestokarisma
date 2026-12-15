import Link from "next/link";

export function SiteFooter() {
  return (
    <footer className="mt-12 border-t border-line bg-white">
      <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-8 text-sm text-muted sm:flex-row sm:items-center sm:justify-between">
        <p>
          <span className="font-bold text-ink">ξεστοκάρισμα</span> · Προσφορές από τα μαγαζιά
          της Κορινθίας και της Αργολίδας
        </p>
        <div className="flex gap-4">
          <Link href="/katastima-mou" className="font-semibold text-brand hover:underline">
            Έχεις μαγαζί; Γράψου
          </Link>
        </div>
      </div>
    </footer>
  );
}
