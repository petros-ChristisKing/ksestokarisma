"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getUser, isAdmin } from "@/lib/supabase/server";
import { DEFAULT_OFFER_DAYS, MAX_OFFER_DAYS, MAX_PHOTOS, PHOTO_BUCKET } from "@/lib/config";
import { friendlyDbError, thumbPath } from "@/lib/utils";
import { parsePrice } from "@/lib/parse-price";

export type FormState = { error?: string; success?: string } | null;

function text(formData: FormData, key: string, max = 2000) {
  const v = String(formData.get(key) ?? "").trim();
  return v.slice(0, max);
}

function price(formData: FormData, key: string) {
  return parsePrice(String(formData.get(key) ?? ""));
}

/** Only accept photo paths our uploader creates, inside this shop's own folder. */
function validPhotoPath(shopId: string, path: string) {
  return new RegExp(`^${shopId}/(p|shop)-[0-9a-f-]{36}\\.(webp|jpg)$`).test(path);
}

async function myShop() {
  const { supabase, user } = await getUser();
  if (!user) redirect("/eisodos");
  const { data: shop } = await supabase
    .from("shops")
    .select("id, status, name")
    .eq("owner_id", user.id)
    .maybeSingle();
  return { supabase, user, shop };
}

/* ---------------- Shop ---------------- */

export async function saveShop(_prev: FormState, formData: FormData): Promise<FormState> {
  const { supabase, user, shop } = await myShop();

  const name = text(formData, "name", 120);
  const address = text(formData, "address", 200);
  const phone = text(formData, "phone", 30);
  const townId = Number(formData.get("town_id"));
  const openingHours = text(formData, "opening_hours", 500) || null;
  const description = text(formData, "description", 1000) || null;

  if (name.length < 2) return { error: "Γράψε το όνομα του καταστήματος." };
  if (address.length < 3) return { error: "Γράψε τη διεύθυνση." };
  if (!Number.isInteger(townId) || townId <= 0) return { error: "Διάλεξε πόλη." };
  if (phone.replace(/\D/g, "").length < 10) return { error: "Γράψε ένα σωστό τηλέφωνο (10 ψηφία)." };

  const fields = {
    name,
    address,
    phone,
    town_id: townId,
    opening_hours: openingHours,
    description,
  };

  if (!shop) {
    const { error } = await supabase.from("shops").insert({ ...fields, owner_id: user.id });
    if (error) return { error: friendlyDbError(error.message) };
    revalidatePath("/katastima-mou");
    redirect("/katastima-mou?neo=1");
  }

  const photoPath = text(formData, "photo_path", 300) || null;
  if (photoPath && !validPhotoPath(shop.id, photoPath)) return { error: "Μη έγκυρη φωτογραφία." };

  const { error } = await supabase
    .from("shops")
    .update({ ...fields, photo_path: photoPath })
    .eq("id", shop.id);
  if (error) return { error: friendlyDbError(error.message) };

  revalidatePath("/katastima-mou");
  revalidatePath(`/katastima/${shop.id}`);
  return { success: "Τα στοιχεία αποθηκεύτηκαν." };
}

/* ---------------- Products ---------------- */

/** 23:59 Greek time on the given YYYY-MM-DD, in winter (UTC+2) and in summer (UTC+3). */
function endOfDayAthens(date: string) {
  const asUtc = new Date(`${date}T23:59:00Z`);
  const inAthens = new Date(asUtc.toLocaleString("en-US", { timeZone: "Europe/Athens" }));
  const inUtc = new Date(asUtc.toLocaleString("en-US", { timeZone: "UTC" }));
  return new Date(asUtc.getTime() - (inAthens.getTime() - inUtc.getTime()));
}

export async function saveProduct(_prev: FormState, formData: FormData): Promise<FormState> {
  const { supabase, shop } = await myShop();
  if (!shop) redirect("/katastima-mou");

  const id = text(formData, "id", 40) || null;
  const title = text(formData, "title", 150);
  const description = text(formData, "description", 2000) || null;
  const categoryId = Number(formData.get("category_id"));
  const oldPrice = price(formData, "old_price");
  const newPrice = price(formData, "new_price");
  const qtyRaw = text(formData, "quantity", 10);
  const quantity = qtyRaw === "" ? null : Math.max(0, Math.floor(Number(qtyRaw)));
  const endsDate = text(formData, "ends_at", 10);
  const photoPaths = formData
    .getAll("photo_paths")
    .map(String)
    .filter((p) => validPhotoPath(shop.id, p))
    .slice(0, MAX_PHOTOS);

  if (title.length < 2) return { error: "Γράψε τι είναι το προϊόν." };
  if (!Number.isInteger(categoryId) || categoryId <= 0) return { error: "Διάλεξε κατηγορία." };
  if (oldPrice === null) return { error: "Γράψε σωστά την παλιά τιμή, π.χ. 120 ή 79,90." };
  if (newPrice === null) return { error: "Γράψε σωστά τη νέα τιμή, π.χ. 120 ή 79,90." };
  if (newPrice >= oldPrice) return { error: "Η νέα τιμή πρέπει να είναι μικρότερη από την παλιά." };
  if (quantity !== null && (!Number.isFinite(quantity) || quantity > 100_000))
    return { error: "Τα κομμάτια πρέπει να είναι αριθμός." };
  if (photoPaths.length === 0) return { error: "Βάλε τουλάχιστον μία φωτογραφία." };
  if (formData.get("prior_price_ok") !== "on")
    return { error: "Επιβεβαίωσε ότι η τιμή πριν την έκπτωση είναι η χαμηλότερη των 30 ημερών πριν την έκπτωση." };

  let endsAt: Date;
  if (/^\d{4}-\d{2}-\d{2}$/.test(endsDate)) {
    endsAt = endOfDayAthens(endsDate);
  } else {
    endsAt = new Date(Date.now() + DEFAULT_OFFER_DAYS * 86_400_000);
  }
  if (endsAt.getTime() <= Date.now()) return { error: "Η ημερομηνία λήξης πρέπει να είναι στο μέλλον." };
  if (endsAt.getTime() > Date.now() + MAX_OFFER_DAYS * 86_400_000)
    return { error: `Μια προσφορά μπορεί να διαρκεί έως ${MAX_OFFER_DAYS} μέρες.` };

  const fields = {
    title,
    description,
    category_id: categoryId,
    old_price: oldPrice,
    new_price: newPrice,
    prior_price_confirmed_at: new Date().toISOString(),
    quantity,
    ends_at: endsAt.toISOString(),
    photo_paths: photoPaths,
  };

  const { data: saved, error } = id
    ? await supabase.from("products").update(fields).eq("id", id).eq("shop_id", shop.id).select("id")
    : await supabase.from("products").insert({ ...fields, shop_id: shop.id }).select("id");

  if (error) return { error: friendlyDbError(error.message) };
  if (!saved?.length) return { error: "Δεν βρέθηκε η προσφορά." };

  revalidatePath("/");
  revalidatePath("/katastima-mou");
  revalidatePath(`/katastima/${shop.id}`);
  redirect("/katastima-mou?apothikeftike=1");
}

export async function setProductHidden(id: string, hidden: boolean) {
  const { supabase, shop } = await myShop();
  if (!shop) return { error: "Δεν βρέθηκε κατάστημα." };
  const { error } = await supabase
    .from("products")
    .update({ is_hidden: hidden })
    .eq("id", id)
    .eq("shop_id", shop.id);
  revalidatePath("/katastima-mou");
  revalidatePath("/");
  return error ? { error: friendlyDbError(error.message) } : { success: "ok" };
}

export async function renewProduct(id: string) {
  const { supabase, shop } = await myShop();
  if (!shop) return { error: "Δεν βρέθηκε κατάστημα." };
  const endsAt = new Date(Date.now() + DEFAULT_OFFER_DAYS * 86_400_000).toISOString();
  const { error } = await supabase
    .from("products")
    .update({ ends_at: endsAt })
    .eq("id", id)
    .eq("shop_id", shop.id);
  revalidatePath("/katastima-mou");
  revalidatePath("/");
  return error ? { error: friendlyDbError(error.message) } : { success: "ok" };
}

export async function deleteProduct(id: string) {
  const { supabase, shop } = await myShop();
  if (!shop) return { error: "Δεν βρέθηκε κατάστημα." };

  const { data: product } = await supabase
    .from("products")
    .select("photo_paths")
    .eq("id", id)
    .eq("shop_id", shop.id)
    .maybeSingle();

  const { error } = await supabase.from("products").delete().eq("id", id).eq("shop_id", shop.id);
  if (error) return { error: friendlyDbError(error.message) };

  if (product?.photo_paths?.length) {
    // Both versions of every photo: the full one and the small one.
    await supabase.storage
      .from(PHOTO_BUCKET)
      .remove(product.photo_paths.flatMap((p: string) => [p, thumbPath(p)]));
  }

  revalidatePath("/katastima-mou");
  revalidatePath("/");
  return { success: "ok" };
}

const LEAVE_REASONS = ["no_customers", "too_expensive", "too_hard", "closing", "other"];

/** The shop owner deletes everything: photos, offers, shop and login. Cannot be undone. */
export async function deleteMyAccount(_prev: FormState, formData: FormData): Promise<FormState> {
  const { supabase, shop } = await myShop();
  if (!shop) return { error: "Δεν βρέθηκε κατάστημα." };

  // Admin accounts are refused by the database; check first so no photos are deleted for nothing.
  if (await isAdmin()) return { error: "Λογαριασμός διαχειριστή: δεν διαγράφεται από εδώ." };

  const typed = text(formData, "confirm_name", 200);
  if (typed.toLocaleLowerCase("el") !== String(shop.name).trim().toLocaleLowerCase("el"))
    return { error: "Γράψε το όνομα του καταστήματος ακριβώς όπως φαίνεται, για επιβεβαίωση." };

  const reason = text(formData, "leave_reason", 30);
  if (LEAVE_REASONS.includes(reason)) {
    await supabase.from("leave_reasons").insert({ reason });
  }

  // Photos first (both sizes), while the login still owns the folder.
  const { data: files } = await supabase.storage.from(PHOTO_BUCKET).list(shop.id, { limit: 1000 });
  if (files?.length) {
    await supabase.storage.from(PHOTO_BUCKET).remove(files.map((f) => `${shop.id}/${f.name}`));
  }

  const { error } = await supabase.rpc("delete_my_account");
  if (error) {
    if (error.message.includes("admin_cannot_self_delete"))
      return { error: "Λογαριασμός διαχειριστή: δεν διαγράφεται από εδώ." };
    return { error: "Δεν έγινε η διαγραφή. Δοκίμασε ξανά ή γράψε μας." };
  }
  await supabase.auth.signOut();
  redirect("/?diagrafi=1");
}
