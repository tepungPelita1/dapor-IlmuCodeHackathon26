"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { requireHousehold } from "@/lib/household";
import { normalizeItemName, type ShoppingListItem } from "@/lib/types";

export type ShoppingActionResult =
  { ok: true; item?: ShoppingListItem } | { ok: false; error: string };

export async function addShoppingItem(
  formData: FormData,
): Promise<ShoppingActionResult> {
  const household = await requireHousehold();
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const name = normalizeItemName(String(formData.get("name") ?? ""));
  if (!name) return { ok: false, error: "Nama barang diperlukan." };

  const rawQuantity = Number(formData.get("quantity") ?? 1);
  const quantity =
    Number.isFinite(rawQuantity) && rawQuantity > 0 ? rawQuantity : 1;
  const unitRaw = String(formData.get("unit") ?? "").trim();
  const unit = unitRaw || null;

  const { data: listId, error: listError } = await supabase.rpc(
    "get_or_create_shopping_list",
    { p_household_id: household.id },
  );
  if (listError || !listId) {
    return { ok: false, error: "Senarai belian tidak dapat dibuka." };
  }

  const { data, error } = await supabase
    .from("shopping_list_items")
    .insert({
      shopping_list_id: listId as string,
      name,
      quantity,
      unit,
      source: "manual",
      added_by: user.id,
    })
    .select()
    .single();

  if (error || !data) {
    return { ok: false, error: "Gagal menambah barang. Cuba lagi." };
  }

  revalidatePath("/senarai");
  return { ok: true, item: data as ShoppingListItem };
}

export async function toggleShoppingItem(
  formData: FormData,
): Promise<ShoppingActionResult> {
  await requireHousehold();
  const supabase = await createClient();

  const id = String(formData.get("id") ?? "");
  const isCompleted = String(formData.get("completed") ?? "") === "true";
  if (!id) return { ok: false, error: "Barang tidak dijumpai." };

  const { error } = await supabase
    .from("shopping_list_items")
    .update({ is_completed: isCompleted })
    .eq("id", id);

  if (error) return { ok: false, error: "Gagal mengemas kini barang." };

  revalidatePath("/senarai");
  return { ok: true };
}

export type CheckoutItemInput = {
  id: string;
  quantity: number;
  unit: string | null;
  price: number | null;
};

// Checkout: merge every dah-beli item into the household inventory
// (with the price entered on the checkout sheet, if any) and clear them
// from the list. The items table already has a price column, so no
// database change is needed for this flow.
export async function checkoutShoppingList(
  entries: CheckoutItemInput[],
): Promise<ShoppingActionResult> {
  const household = await requireHousehold();
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  if (!Array.isArray(entries) || entries.length === 0) {
    return { ok: false, error: "Tiada barang untuk masuk inventori." };
  }

  for (const entry of entries) {
    if (!entry?.id) continue;

    // read the row fresh — skips items another member already deleted
    const { data: row } = await supabase
      .from("shopping_list_items")
      .select("name, quantity, unit")
      .eq("id", entry.id)
      .maybeSingle();

    if (!row) continue;
    const listItem = row as {
      name: string;
      quantity: number;
      unit: string | null;
    };

    const name = normalizeItemName(listItem.name);
    const price =
      typeof entry.price === "number" && Number.isFinite(entry.price)
        ? entry.price
        : null;

    const { data: existing } = await supabase
      .from("items")
      .select("id, quantity, price")
      .eq("household_id", household.id)
      .ilike("name", name)
      .maybeSingle();

    const existingRow = existing as {
      id: string;
      quantity: number;
      price: number | null;
    } | null;

    const inventoryRow = {
      quantity: existingRow
        ? existingRow.quantity + listItem.quantity
        : listItem.quantity,
      unit: listItem.unit,
      price: price ?? existingRow?.price ?? null,
      last_purchased_at: new Date().toISOString(),
    };

    if (existingRow) {
      await supabase
        .from("items")
        .update(inventoryRow)
        .eq("id", existingRow.id);
    } else {
      await supabase.from("items").insert({
        household_id: household.id,
        name,
        created_by: user.id,
        ...inventoryRow,
      });
    }

    await supabase.from("shopping_list_items").delete().eq("id", entry.id);
  }

  revalidatePath("/senarai");
  revalidatePath("/inventori");
  revalidatePath("/");
  return { ok: true };
}

export async function deleteShoppingItem(
  formData: FormData,
): Promise<ShoppingActionResult> {
  await requireHousehold();
  const supabase = await createClient();

  const id = String(formData.get("id") ?? "");
  if (!id) return { ok: false, error: "Barang tidak dijumpai." };

  const { error } = await supabase
    .from("shopping_list_items")
    .delete()
    .eq("id", id);

  if (error) return { ok: false, error: "Gagal memadam barang." };

  revalidatePath("/senarai");
  return { ok: true };
}
