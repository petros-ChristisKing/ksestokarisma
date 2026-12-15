import Link from "next/link";
import { Store } from "lucide-react";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-20 border-b border-line bg-white/95 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4">
        <Link href="/" className="flex items-center gap-2" aria-label="Ξεστοκάρισμα, αρχική">
          <span className="grid h-9 w-9 place-items-center rounded-lg bg-brand text-xl font-black text-white">
            ξ
          </span>
          <span className="text-xl font-black tracking-tight text-brand">ξεστοκάρισμα</span>
        </Link>
        <Link
          href="/katastima-mou"
          className="flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-semibold text-ink hover:bg-black/5"
        >
          <Store className="h-4 w-4" aria-hidden />
          <span className="hidden sm:inline">Για καταστήματα</span>
          <span className="sm:hidden">Κατάστημα</span>
        </Link>
      </div>
    </header>
  );
}
