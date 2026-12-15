"use client";

import { useActionState, useState } from "react";
import { Button } from "@/components/ui/button";
import { Field, FormMessage, Input, Select, Textarea } from "@/components/ui/field";
import { PhotoUploader } from "@/components/photo-uploader";
import { DEFAULT_OFFER_DAYS, MAX_OFFER_DAYS, MAX_PHOTOS } from "@/lib/config";
import type { Category, Product } from "@/lib/types";
import { saveProduct, type FormState } from "./actions";

function isoDate(d: Date) {
  return d.toLocaleDateString("sv-SE", { timeZone: "Europe/Athens" }); // YYYY-MM-DD
}

function addDays(n: number) {
  return new Date(Date.now() + n * 86_400_000);
}

function toNumber(v: string) {
  const n = Number(v.replace(",", "."));
  return Number.isFinite(n) && n > 0 ? n : null;
}

export function ProductForm({
  shopId,
  categories,
  product,
}: {
  shopId: string;
  categories: Category[];
  product?: Product;
}) {
  const [state, action, pending] = useActionState<FormState, FormData>(saveProduct, null);
  const [oldPrice, setOldPrice] = useState(product ? String(product.old_price) : "");
  const [newPrice, setNewPrice] = useState(product ? String(product.new_price) : "");

  const o = toNumber(oldPrice);
  const n = toNumber(newPrice);
  const pct = o && n && n < o ? Math.round((1 - n / o) * 100) : null;

  const defaultEnd =
    product && new Date(product.ends_at) > new Date()
      ? isoDate(new Date(product.ends_at))
      : isoDate(addDays(DEFAULT_OFFER_DAYS));

  return (
    <form action={action} className="space-y-5">
      {product && <input type="hidden" name="id" value={product.id} />}

      <Field label="Φωτογραφίες">
        <PhotoUploader
          shopId={shopId}
          name="photo_paths"
          max={MAX_PHOTOS}
          initial={product?.photo_paths ?? []}
        />
      </Field>

      <Field label="Όνομα προϊόντος" htmlFor="title" hint="π.χ. Δραπανοκατσάβιδο Bosch 18V με 2 μπαταρίες">
        <Input id="title" name="title" defaultValue={product?.title} required maxLength={150} />
      </Field>

      <Field label="Κατηγορία" htmlFor="category_id">
        <Select id="category_id" name="category_id" defaultValue={product?.category_id ?? ""} required>
          <option value="" disabled>
            Διάλεξε…
          </option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </Select>
      </Field>

      <div className="grid grid-cols-2 gap-3">
        <Field label="Παλιά τιμή (€)" htmlFor="old_price">
          <Input
            id="old_price"
            name="old_price"
            inputMode="decimal"
            value={oldPrice}
            onChange={(e) => setOldPrice(e.target.value)}
            required
          />
        </Field>
        <Field label="Νέα τιμή (€)" htmlFor="new_price">
          <Input
            id="new_price"
            name="new_price"
            inputMode="decimal"
            value={newPrice}
            onChange={(e) => setNewPrice(e.target.value)}
            required
          />
        </Field>
      </div>
      {pct !== null && (
        <p className="-mt-2 text-sm font-semibold text-brand">Έκπτωση {pct}%</p>
      )}
      {o && n && n >= o && (
        <p className="-mt-2 text-sm text-brand-dark">Η νέα τιμή πρέπει να είναι μικρότερη από την παλιά.</p>
      )}

      <div className="grid grid-cols-2 gap-3">
        <Field label="Πόσα κομμάτια έχεις (προαιρετικό)" htmlFor="quantity" hint="Άφησέ το κενό αν δεν θες να φαίνεται.">
          <Input
            id="quantity"
            name="quantity"
            type="number"
            min={0}
            step={1}
            defaultValue={product?.quantity ?? ""}
          />
        </Field>
        <Field label="Ισχύει μέχρι" htmlFor="ends_at" hint={`Έως ${MAX_OFFER_DAYS} μέρες από σήμερα.`}>
          <Input
            id="ends_at"
            name="ends_at"
            type="date"
            defaultValue={defaultEnd}
            min={isoDate(addDays(0))}
            max={isoDate(addDays(MAX_OFFER_DAYS - 1))}
            required
          />
        </Field>
      </div>

      <Field label="Περιγραφή (προαιρετικό)" htmlFor="description">
        <Textarea id="description" name="description" defaultValue={product?.description ?? ""} maxLength={2000} rows={4} />
      </Field>

      <p className="rounded-lg bg-paper px-3 py-2 text-xs text-muted">
        Η «παλιά τιμή» πρέπει να είναι η χαμηλότερη τιμή που είχε το προϊόν στο μαγαζί σου τις
        τελευταίες 30 μέρες.
      </p>

      <FormMessage error={state?.error} />
      <Button type="submit" disabled={pending} className="w-full sm:w-auto">
        {pending ? "Αποθήκευση…" : product ? "Αποθήκευση αλλαγών" : "Ανέβασμα προσφοράς"}
      </Button>
    </form>
  );
}
