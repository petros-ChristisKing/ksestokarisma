"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { Field, FormMessage, Input, Select, Textarea } from "@/components/ui/field";
import { PhotoUploader } from "@/components/photo-uploader";
import type { Shop, Town } from "@/lib/types";
import { saveShop, type FormState } from "./actions";

export function ShopForm({ shop, towns }: { shop: Shop | null; towns: Town[] }) {
  const [state, action, pending] = useActionState<FormState, FormData>(saveShop, null);
  const regions = Array.from(new Set(towns.map((t) => t.region)));

  return (
    <form action={action} className="space-y-4">
      {shop && (
        <Field label="Φωτογραφία ή λογότυπο καταστήματος">
          <PhotoUploader
            shopId={shop.id}
            name="photo_path"
            prefix="shop"
            initial={shop.photo_path ? [shop.photo_path] : []}
          />
        </Field>
      )}

      <Field label="Όνομα καταστήματος" htmlFor="name">
        <Input id="name" name="name" defaultValue={shop?.name} required maxLength={120} />
      </Field>

      <div className="grid gap-4 sm:grid-cols-[1fr_200px]">
        <Field label="Διεύθυνση" htmlFor="address" hint="Οδός και αριθμός">
          <Input id="address" name="address" defaultValue={shop?.address} required maxLength={200} />
        </Field>
        <Field label="Πόλη" htmlFor="town_id">
          <Select id="town_id" name="town_id" defaultValue={shop?.town_id ?? ""} required>
            <option value="" disabled>
              Διάλεξε…
            </option>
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
          </Select>
        </Field>
      </div>

      <Field label="Τηλέφωνο" htmlFor="phone" hint="Αυτό θα πατάνε οι πελάτες για να σας καλέσουν.">
        <Input id="phone" name="phone" type="tel" defaultValue={shop?.phone} required maxLength={30} />
      </Field>

      <Field label="Ωράριο (προαιρετικό)" htmlFor="opening_hours" hint="π.χ. Δευ–Παρ 8:00–14:00 & 17:30–20:30, Σάβ 8:00–14:00">
        <Textarea id="opening_hours" name="opening_hours" defaultValue={shop?.opening_hours ?? ""} maxLength={500} rows={2} />
      </Field>

      <Field label="Λίγα λόγια για το μαγαζί (προαιρετικό)" htmlFor="description">
        <Textarea id="description" name="description" defaultValue={shop?.description ?? ""} maxLength={1000} rows={3} />
      </Field>

      <FormMessage error={state?.error} success={state?.success} />
      <Button type="submit" disabled={pending} className="w-full sm:w-auto">
        {pending ? "Αποθήκευση…" : shop ? "Αποθήκευση" : "Καταχώρηση καταστήματος"}
      </Button>
    </form>
  );
}
