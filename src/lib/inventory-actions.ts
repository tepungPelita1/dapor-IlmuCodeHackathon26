"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { requireHousehold } from "@/lib/household";
import { normalizeItemName } from "@/lib/types";

export async function addItem(formData: FormData) {
  const household = await requireHousehold();
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const name = normalizeItemName(String(formData.get("name") ?? ""));
  if (!name) return;

  const quantity = Number(formData.get("quantity") ?? 1) || 1;
  const unitRaw = String(formData.get("unit") ?? "").trim();
  const unit = unitRaw || null;
  const priceRaw = String(formData.get("price") ?? "").trim();
  const price = priceRaw ? Number(priceRaw) || null : null;

  // merge into an existing item with the same name instead of duplicating
  const { data: existing } = await supabase
    .from("items")
    .select("id, quantity, price")
    .eq("household_id", household.id)
    .ilike("name", name)
    .maybeSingle();

  if (existing) {
    await supabase
      .from("items")
      .update({
        quantity: existing.quantity + quantity,
        price: price ?? existing.price,
        last_purchased_at: new Date().toISOString(),
      })
      .eq("id", existing.id);
  } else {
    await supabase.from("items").insert({
      household_id: household.id,
      name,
      quantity,
      unit,
      price,
      last_purchased_at: new Date().toISOString(),
      created_by: user.id,
    });
  }

  revalidatePath("/");
  revalidatePath("/inventori");
}

export async function updateItemQuantity(formData: FormData) {
  await requireHousehold();
  const supabase = await createClient();

  const id = String(formData.get("id") ?? "");
  const quantity = Number(formData.get("quantity") ?? 0);
  if (!id) return;

  if (quantity <= 0) {
    await supabase.from("items").delete().eq("id", id);
  } else {
    await supabase.from("items").update({ quantity }).eq("id", id);
  }

  revalidatePath("/");
  revalidatePath("/inventori");
}

export async function deleteItem(formData: FormData) {
  await requireHousehold();
  const supabase = await createClient();

  const id = String(formData.get("id") ?? "");
  if (!id) return;

  await supabase.from("items").delete().eq("id", id);

  revalidatePath("/");
  revalidatePath("/inventori");
}
