"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useTransition, type FormEvent } from "react";
import { Search } from "lucide-react";
import type { Category, Town } from "@/lib/types";
import { cn } from "@/lib/utils";

export function Filters({ towns, categories }: { towns: Town[]; categories: Category[] }) {
  const router = useRouter();
  const params = useSearchParams();
  const [pending, startTransition] = useTransition();

  const current = {
    town: params.get("poli") ?? "",
    category: params.get("katigoria") ?? "",
    sort: params.get("taxinomisi") ?? "",
    q: params.get("q") ?? "",
  };

  function update(key: string, value: string) {
    const next = new URLSearchParams(params.toString());
    if (value) next.set(key, value);
    else next.delete(key);
    startTransition(() => router.push(`/?${next.toString()}`, { scroll: false }));
  }

  function onSearch(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const q = new FormData(e.currentTarget).get("q")?.toString().trim() ?? "";
    update("q", q);
  }

  const regions = Array.from(new Set(towns.map((t) => t.region)));

  return (
    <div className={cn("space-y-3", pending && "opacity-70")}>
      <form onSubmit={onSearch} className="relative" role="search">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-muted" aria-hidden />
        <input
          name="q"
          defaultValue={current.q}
          placeholder="Τι ψάχνεις; π.χ. τρυπάνι, σκάλα, λάστιχο"
          className="h-12 w-full rounded-xl border border-line bg-white pl-10 pr-3 focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20"
        />
      </form>

      <div className="flex gap-2 overflow-x-auto pb-1">
        <Chip active={!current.category} onClick={() => update("katigoria", "")}>
          Όλα
        </Chip>
        {categories.map((c) => (
          <Chip
            key={c.id}
            active={current.category === c.slug}
            onClick={() => update("katigoria", c.slug)}
          >
            {c.name}
          </Chip>
        ))}
      </div>

      <div className="grid grid-cols-2 gap-2 sm:max-w-md">
        <select
          aria-label="Πόλη"
          value={current.town}
          onChange={(e) => update("poli", e.target.value)}
          className="h-11 rounded-lg border border-line bg-white px-2 text-base"
        >
          <option value="">Όλες οι πόλεις</option>
          {regions.map((r) => (
            <optgroup key={r} label={r}>
              {towns
                .filter((t) => t.region === r)
                .map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name}
                  </option>
                ))}
            </optgroup>
          ))}
        </select>
        <select
          aria-label="Ταξινόμηση"
          value={current.sort}
          onChange={(e) => update("taxinomisi", e.target.value)}
          className="h-11 rounded-lg border border-line bg-white px-2 text-base"
        >
          <option value="">Πιο πρόσφατες</option>
          <option value="ekptosi">Μεγαλύτερη έκπτωση</option>
          <option value="fthinotera">Φθηνότερα πρώτα</option>
          <option value="ligei">Λήγουν σύντομα</option>
        </select>
      </div>
    </div>
  );
}

function Chip({
  active,
  children,
  onClick,
}: {
  active: boolean;
  children: React.ReactNode;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={cn(
        "h-11 shrink-0 rounded-full border px-4 text-sm font-semibold transition-colors",
        active ? "border-brand bg-brand text-white" : "border-line bg-white text-ink hover:border-brand/50",
      )}
    >
      {children}
    </button>
  );
}
