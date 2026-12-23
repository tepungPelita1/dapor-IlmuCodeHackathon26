"use server";

import { actionContext, fail, NO_SESSION, refresh } from "@/lib/action-context";
import {
  normalizeItemName,
  type ActionResult,
  type ShoppingListItem,
} from "@/lib/types";

type NewItem = { name: string; quantity: number; unit: string | null };

const sameUnit = (a: string | null, b: string | null) =>
  (a ?? "").toLowerCase() === (b ?? "").toLowerCase();

/**
 * Add items to the household list. An unbought item with the same name and
 * unit gets its quantity raised instead of a duplicate row.
 * Returns the rows that were added or changed.
 */
export async function addToShoppingList(
  items: NewItem[],
  source: ShoppingListItem["source"]
): Promise<ActionResult<ShoppingListItem[]>> {
  const ctx = await actionContext();
  if (!ctx) return NO_SESSION;

  const clean = items
    .map((i) => ({
      name: normalizeItemName(i.name),
      quantity: Number.isFinite(i.quantity) && i.quantity > 0 ? i.quantity : 1,
      unit: i.unit?.trim() || null,
    }))
    .filter((i) => i.name);
  if (clean.length === 0) return { ok: false, error: "Nama barang diperlukan." };

  const { data: listId, error: listError } = await ctx.supabase.rpc(
    "get_or_create_shopping_list",
    { p_household_id: ctx.household.id }
  );
  if (listError || !listId) {
    return fail("addToShoppingList: list", listError, "Senarai tidak dapat dibuka.");
  }

  const { data: existing, error: readError } = await ctx.supabase
    .from("shopping_list_items")
    .select("*")
    .eq("shopping_list_id", listId)
    .eq("is_completed", false);
  if (readError) {
    return fail("addToShoppingList: read", readError, "Senarai tidak dapat dibuka.");
  }

  const open = (existing ?? []) as ShoppingListItem[];
  const changed: ShoppingListItem[] = [];

  for (const item of clean) {
    const match = open.find(
      (o) => normalizeItemName(o.name) === item.name && sameUnit(o.unit, item.unit)
    );
    const query = match
      ? ctx.supabase
          .from("shopping_list_items")
          .update({ quantity: Number(match.quantity) + item.quantity })
          .eq("id", match.id)
      : ctx.supabase.from("shopping_list_items").insert({
          ...item,
          shopping_list_id: listId,
          source,
          added_by: ctx.userId,
        });
    const { data, error } = await query.select().single();
    if (error) {
      refresh();
      return fail("addToShoppingList: write", error, `Gagal menambah ${item.name}.`);
    }
    const row = data as ShoppingListItem;
    if (match) match.quantity = row.quantity;
    else open.push(row);
    changed.push(row);
  }

  refresh();
  return { ok: true, data: changed };
}

export async function toggleShoppingItem(
  id: string,
  isCompleted: boolean
): Promise<ActionResult> {
  const ctx = await actionContext();
  if (!ctx) return NO_SESSION;

  const { error } = await ctx.supabase
    .from("shopping_list_items")
    .update({
      is_completed: isCompleted,
      completed_by: isCompleted ? ctx.userId : null,
    })
    .eq("id", id);
  if (error) return fail("toggleShoppingItem", error, "Gagal mengemas kini barang.");

  refresh();
  return { ok: true, data: undefined };
}

export async function deleteShoppingItem(id: string): Promise<ActionResult> {
  const ctx = await actionContext();
  if (!ctx) return NO_SESSION;

  const { error } = await ctx.supabase
    .from("shopping_list_items")
    .delete()
    .eq("id", id);
  if (error) return fail("deleteShoppingItem", error, "Gagal memadam barang.");

  refresh();
  return { ok: true, data: undefined };
}

/**
 * Move bought items into the inventory, all or nothing. `price` = total
 * paid for that line, or null. Returns how many items moved.
 */
export async function checkoutShoppingList(
  entries: { id: string; price: number | null }[]
): Promise<ActionResult<number>> {
  const ctx = await actionContext();
  if (!ctx) return NO_SESSION;
  if (entries.length === 0) {
    return { ok: false, error: "Tiada barang untuk disusun atas rak." };
  }

  const { data, error } = await ctx.supabase.rpc("checkout_shopping_list", {
    p_household_id: ctx.household.id,
    p_entries: entries,
  });
  if (error) {
    return fail(
      "checkoutShoppingList",
      error,
      "Barang gagal disusun atas rak. Senarai anda tidak berubah."
    );
  }

  refresh();
  return { ok: true, data: data as number };
}
