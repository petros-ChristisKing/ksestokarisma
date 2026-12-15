import Link from "next/link";
import { Clock, MapPin, Navigation, Phone } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { cn, mapsUrl, telHref } from "@/lib/utils";

export function ShopContact({
  shop,
  showName = true,
}: {
  shop: {
    id: string;
    name: string;
    address: string;
    phone: string;
    opening_hours: string | null;
    town: { name: string } | null;
  };
  showName?: boolean;
}) {
  const town = shop.town?.name ?? "";
  return (
    <div className="space-y-4">
      {showName && (
        <Link href={`/katastima/${shop.id}`} className="text-lg font-bold hover:text-brand">
          {shop.name}
        </Link>
      )}
      <ul className="space-y-2 text-sm">
        <li className="flex gap-2">
          <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-muted" aria-hidden />
          <span>
            {shop.address}
            {town ? `, ${town}` : ""}
          </span>
        </li>
        <li className="flex gap-2">
          <Phone className="mt-0.5 h-4 w-4 shrink-0 text-muted" aria-hidden />
          <span>{shop.phone}</span>
        </li>
        {shop.opening_hours && (
          <li className="flex gap-2">
            <Clock className="mt-0.5 h-4 w-4 shrink-0 text-muted" aria-hidden />
            <span className="whitespace-pre-line">{shop.opening_hours}</span>
          </li>
        )}
      </ul>
      <div className="grid grid-cols-2 gap-2">
        <a href={telHref(shop.phone)} className={cn(buttonVariants({ variant: "primary" }))}>
          <Phone className="h-4 w-4" aria-hidden />
          Κλήση
        </a>
        <a
          href={mapsUrl(shop.address, town)}
          target="_blank"
          rel="noopener noreferrer"
          className={cn(buttonVariants({ variant: "secondary" }))}
        >
          <Navigation className="h-4 w-4" aria-hidden />
          Οδηγίες
        </a>
      </div>
    </div>
  );
}
