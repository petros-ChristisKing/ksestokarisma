/** Grey shapes shaped like an offer page. */
export default function Loading() {
  return (
    <div className="space-y-4" aria-busy="true" aria-label="Φόρτωση">
      <div className="h-5 w-40 animate-pulse rounded bg-black/5" />
      <div className="grid gap-6 md:grid-cols-2">
        <div className="aspect-square animate-pulse rounded-2xl bg-black/5 md:aspect-[4/3]" />
        <div className="space-y-4">
          <div className="h-8 w-3/4 animate-pulse rounded-lg bg-black/5" />
          <div className="h-10 w-1/2 animate-pulse rounded-lg bg-black/5" />
          <div className="h-40 w-full animate-pulse rounded-2xl bg-black/5" />
        </div>
      </div>
    </div>
  );
}
