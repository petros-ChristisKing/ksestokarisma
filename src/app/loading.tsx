/** Grey shapes shaped like the offer list, shown the instant someone taps. */
export default function Loading() {
  return (
    <div className="space-y-6" aria-busy="true" aria-label="Φόρτωση">
      <div className="space-y-2">
        <div className="h-8 w-3/4 max-w-md animate-pulse rounded-lg bg-black/5" />
        <div className="h-5 w-1/2 max-w-xs animate-pulse rounded-lg bg-black/5" />
      </div>
      <div className="h-12 w-full animate-pulse rounded-xl bg-black/5" />
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
        {Array.from({ length: 8 }, (_, i) => (
          <div key={i} className="overflow-hidden rounded-2xl border border-line bg-white">
            <div className="aspect-square animate-pulse bg-black/5" />
            <div className="space-y-2 p-3">
              <div className="h-4 w-full animate-pulse rounded bg-black/5" />
              <div className="h-5 w-1/2 animate-pulse rounded bg-black/5" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
