"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { requireHousehold } from "@/lib/household";
import { normalizeItemName, type ShoppingListItem } from "@/lib/types";

export type ShoppingActionResult =
  { ok: true; item?: ShoppingListItem } | { ok: false; error: string };

const PRICE_MIGRATION_CODES = new Set(["42703", "PGRST204"]);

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

  const priceRaw = String(formData.get("price") ?? "")
    .trim()
    .replace(",", ".");
  const price =
    priceRaw !== "" && Number.isFinite(Number(priceRaw))
      ? Number(priceRaw)
      : null;

  const { data: listId, error: listError } = await supabase.rpc(
    "get_or_create_shopping_list",
    { p_household_id: household.id },
  );
  if (listError || !listId) {
    return { ok: false, error: "Senarai belian tidak dapat dibuka." };
  }

  const payload: Record<string, unknown> = {
    shopping_list_id: listId as string,
    name,
    quantity,
    unit,
    source: "manual",
    added_by: user.id,
    ...(price != null ? { price } : {}),
  };

  // The price column only exists after migration 004 — if the migration
  // has not been applied yet, retry without it so adding still works.
  let { data, error } = (await supabase
    .from("shopping_list_items")
    .insert(payload)
    .select()
    .single()) as { data: unknown; error: { code?: string } | null };

  if (error && PRICE_MIGRATION_CODES.has(error.code ?? "")) {
    const rest = { ...payload };
    delete rest.price;
    ({ data, error } = (await supabase
      .from("shopping_list_items")
      .insert(rest)
      .select()
      .single()) as { data: unknown; error: { code?: string } | null });
  }

  if (error || !data) {
    return { ok: false, error: "Gagal menambah barang. Cuba lagi." };
  }

  revalidatePath("/senarai");
  return { ok: true, item: data as ShoppingListItem };
}

export async function toggleShoppingItem(
  formData: FormData,
): Promise<ShoppingActionResult> {
  const household = await requireHousehold();
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const id = String(formData.get("id") ?? "");
  const isCompleted = String(formData.get("completed") ?? "") === "true";
  if (!id) return { ok: false, error: "Barang tidak dijumpai." };

  // Ticking an item as bought merges it into the household inventory
  // (new item, or quantity added to an existing one). One-way: un-ticking
  // does not undo the stock.
  if (isCompleted) {
    const { data: row } = await supabase
      .from("shopping_list_items")
      .select("name, quantity, unit, price")
      .eq("id", id)
      .single();

    const listItem = row as {
      name: string;
      quantity: number;
      unit: string | null;
      price: number | null;
    } | null;

    if (listItem) {
      const name = normalizeItemName(listItem.name);
      const { data: existing } = await supabase
        .from("items")
        .select("id, quantity, unit, price")
        .eq("household_id", household.id)
        .ilike("name", name)
        .maybeSingle();

      const inventoryRow = {
        quantity: existing
          ? existing.quantity + listItem.quantity
          : listItem.quantity,
        unit: listItem.unit ?? existing?.unit ?? null,
        // harga terkini yang dibayar menggantikan harga lama (jika ada)
        price: listItem.price ?? existing?.price ?? null,
        last_purchased_at: new Date().toISOString(),
      };

      if (existing) {
        await supabase
          .from("items")
          .update(inventoryRow)
          .eq("id", (existing as { id: string }).id);
      } else {
        await supabase.from("items").insert({
          household_id: household.id,
          name,
          created_by: user.id,
          ...inventoryRow,
        });
      }
    }
  }

  const { error } = await supabase
    .from("shopping_list_items")
    .update({ is_completed: isCompleted })
    .eq("id", id);

  if (error) return { ok: false, error: "Gagal mengemas kini barang." };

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
