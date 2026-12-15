"use client";

import { useTransition } from "react";
import { Eye, EyeOff, RefreshCw, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { deleteProduct, renewProduct, setProductHidden } from "./actions";

export function ProductRowActions({
  id,
  hidden,
  expired,
}: {
  id: string;
  hidden: boolean;
  expired: boolean;
}) {
  const [pending, start] = useTransition();

  return (
    <div className="flex flex-wrap gap-2">
      {expired ? (
        <Button size="sm" variant="secondary" disabled={pending} onClick={() => start(async () => { await renewProduct(id); })}>
          <RefreshCw className="h-4 w-4" aria-hidden /> Ανανέωση για 30 μέρες
        </Button>
      ) : (
        <Button
          size="sm"
          variant="secondary"
          disabled={pending}
          onClick={() => start(async () => { await setProductHidden(id, !hidden); })}
        >
          {hidden ? <Eye className="h-4 w-4" aria-hidden /> : <EyeOff className="h-4 w-4" aria-hidden />}
          {hidden ? "Εμφάνιση" : "Απόκρυψη"}
        </Button>
      )}
      <Button
        size="sm"
        variant="danger"
        disabled={pending}
        onClick={() => {
          if (confirm("Να διαγραφεί οριστικά αυτή η προσφορά;")) start(async () => { await deleteProduct(id); });
        }}
      >
        <Trash2 className="h-4 w-4" aria-hidden /> Διαγραφή
      </Button>
    </div>
  );
}
