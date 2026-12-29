import Link from "next/link";

export function SiteFooter() {
  return (
    <footer className="mt-12 border-t border-line bg-white">
      <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-8 text-sm text-muted sm:flex-row sm:items-center sm:justify-between">
        <p>
          <span className="font-bold text-ink">ξεστοκάρισμα</span> · Προσφορές από τα μαγαζιά
          της Κορινθίας και της Αργολίδας
        </p>
        <nav className="flex flex-wrap gap-x-4 gap-y-2">
          <Link href="/pos-leitourgei" className="hover:text-ink hover:underline">
            Πώς λειτουργεί
          </Link>
          <Link href="/erotiseis" className="hover:text-ink hover:underline">
            Ερωτήσεις
          </Link>
          <Link href="/epikoinonia" className="hover:text-ink hover:underline">
            Επικοινωνία
          </Link>
          <Link href="/eisodos" className="font-semibold text-brand hover:underline">
            Έχεις μαγαζί; Γράψου
          </Link>
        </nav>
      </div>
    </footer>
  );
}
