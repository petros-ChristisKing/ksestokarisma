"use client";

import { useTransition } from "react";
import { Button } from "@/components/ui/button";
import type { ShopStatus } from "@/lib/types";
import { resolveReport, setProductRemoved, setShopStatus } from "./actions";

export function ShopStatusButtons({ id, status }: { id: string; status: ShopStatus }) {
  const [pending, start] = useTransition();
  const go = (s: ShopStatus) => start(async () => { await setShopStatus(id, s); });

  return (
    <div className="flex flex-wrap gap-2">
      {status !== "approved" && (
        <Button size="sm" disabled={pending} onClick={() => go("approved")}>
          {status === "pending" ? "Έγκριση" : "Επανενεργοποίηση"}
        </Button>
      )}
      {status === "approved" && (
        <Button
          size="sm"
          variant="danger"
          disabled={pending}
          onClick={() => confirm("Αναστολή καταστήματος; Οι προσφορές του θα κρυφτούν.") && go("suspended")}
        >
          Αναστολή
        </Button>
      )}
      {status === "pending" && (
        <Button size="sm" variant="secondary" disabled={pending} onClick={() => go("suspended")}>
          Απόρριψη
        </Button>
      )}
    </div>
  );
}

export function ProductRemoveButton({ id, removed }: { id: string; removed: boolean }) {
  const [pending, start] = useTransition();
  return (
    <Button
      size="sm"
      variant={removed ? "secondary" : "danger"}
      disabled={pending}
      onClick={() => start(async () => { await setProductRemoved(id, !removed); })}
    >
      {removed ? "Επαναφορά" : "Κατέβασμα"}
    </Button>
  );
}

export function ResolveReportButton({ id }: { id: string }) {
  const [pending, start] = useTransition();
  return (
    <Button size="sm" variant="secondary" disabled={pending} onClick={() => start(async () => { await resolveReport(id); })}>
      Έγινε
    </Button>
  );
}
