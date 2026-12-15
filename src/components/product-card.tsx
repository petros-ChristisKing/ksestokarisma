import Link from "next/link";
import { ImageOff, MapPin } from "lucide-react";
import type { ProductCardData } from "@/lib/types";
import { formatPrice, photoUrl } from "@/lib/utils";

export function ProductCard({ product }: { product: ProductCardData }) {
  const img = photoUrl(product.photo_paths[0]);

  return (
    <Link
      href={`/prosfora/${product.id}`}
      className="group flex flex-col overflow-hidden rounded-2xl border border-line bg-white transition-shadow hover:shadow-md"
    >
      <div className="relative aspect-square bg-paper">
        {img ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={img}
            alt={product.title}
            loading="lazy"
            className="h-full w-full object-cover transition-transform group-hover:scale-[1.02]"
          />
        ) : (
          <div className="grid h-full place-items-center text-muted">
            <ImageOff className="h-8 w-8" aria-hidden />
          </div>
        )}
        {product.discount_pct ? (
          <span className="absolute left-2 top-2 rounded-lg bg-accent px-2 py-1 text-sm font-black text-ink">
            −{product.discount_pct}%
          </span>
        ) : null}
      </div>
      <div className="flex flex-1 flex-col gap-1 p-3">
        <h3 className="line-clamp-2 break-words text-sm font-semibold leading-snug">{product.title}</h3>
        <div className="mt-auto flex items-baseline gap-2 pt-1">
          <span className="text-lg font-black text-brand">{formatPrice(product.new_price)}</span>
          <span className="text-sm text-muted line-through">{formatPrice(product.old_price)}</span>
        </div>
        {product.shop && (
          <p className="flex items-center gap-1 truncate text-xs text-muted">
            <MapPin className="h-3 w-3 shrink-0" aria-hidden />
            <span className="truncate">
              {product.shop.town ? `${product.shop.town.name} · ` : ""}
              {product.shop.name}
            </span>
          </p>
        )}
      </div>
    </Link>
  );
}

export function ProductGrid({ products }: { products: ProductCardData[] }) {
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
      {products.map((p) => (
        <ProductCard key={p.id} product={p} />
      ))}
    </div>
  );
}
