"use server";

import { actionContext, fail, NO_SESSION, refresh } from "@/lib/action-context";
import { normalizeItemName, type ActionResult, type Item } from "@/lib/types";

/**
 * Add to the inventory (merging same name + unit). `price` = total paid.
 * Safe to retry with the same purchaseId; resolves to false when an earlier
 * try had already been saved and nothing was added.
 */
export async function addItem(
  input: {
    name: string;
    quantity: number;
    unit: string | null;
    price: number | null;
  },
  purchaseId: string
): Promise<ActionResult<boolean>> {
  const ctx = await actionContext();
  if (!ctx) return NO_SESSION;
  if (!normalizeItemName(input.name)) {
    return { ok: false, error: "Nama barang diperlukan." };
  }

  const { data: added, error } = await ctx.supabase.rpc("add_to_inventory", {
    p_household_id: ctx.household.id,
    p_rows: [input],
    p_source: "manual",
    p_purchase_id: purchaseId,
  });
  if (error) return fail("addItem", error, "Gagal menambah barang. Cuba lagi.");

  refresh();
  return { ok: true, data: added > 0 };
}

/**
 * Edit an item's details. `price` here is per unit. The quantity is left alone
 * (see setItemQuantity): the one on screen may be older than the stored one.
 */
export async function updateItem(
  id: string,
  input: {
    name: string;
    unit: string | null;
    price: number | null;
  }
): Promise<ActionResult> {
  const ctx = await actionContext();
  if (!ctx) return NO_SESSION;
  const name = normalizeItemName(input.name);
  if (!name) return { ok: false, error: "Nama barang diperlukan." };

  const { data, error } = await ctx.supabase
    .from("items")
    .update({
      name,
      unit: input.unit?.trim() || null,
      price: input.price !== null && input.price >= 0 ? input.price : null,
    })
    .eq("id", id)
    .select("id");
  if (error) return fail("updateItem", error, "Gagal menyimpan. Cuba lagi.");
  if (data.length === 0) return { ok: false, error: "Barang ini sudah dipadam." };

  refresh();
  return { ok: true, data: undefined };
}

/** Quantity 0 keeps the item, shown as "habis". */
export async function setItemQuantity(
  id: string,
  quantity: number
): Promise<ActionResult> {
  const ctx = await actionContext();
  if (!ctx) return NO_SESSION;
  if (!Number.isFinite(quantity) || quantity < 0) {
    return { ok: false, error: "Kuantiti tidak sah." };
  }

  const { data, error } = await ctx.supabase
    .from("items")
    .update({ quantity })
    .eq("id", id)
    .select("id");
  if (error) return fail("setItemQuantity", error, "Gagal menukar kuantiti.");
  if (data.length === 0) return { ok: false, error: "Barang ini sudah dipadam." };

  refresh();
  return { ok: true, data: undefined };
}

export async function deleteItem(id: string): Promise<ActionResult> {
  const ctx = await actionContext();
  if (!ctx) return NO_SESSION;

  const { error } = await ctx.supabase.from("items").delete().eq("id", id);
  if (error) return fail("deleteItem", error, "Gagal memadam barang.");

  refresh();
  return { ok: true, data: undefined };
}

/** Undo for deleteItem: puts the same row back. */
export async function restoreItem(item: Item): Promise<ActionResult> {
  const ctx = await actionContext();
  if (!ctx) return NO_SESSION;

  const { error } = await ctx.supabase.from("items").insert({
    id: item.id,
    household_id: ctx.household.id,
    name: normalizeItemName(item.name),
    quantity: item.quantity,
    full_quantity: item.full_quantity,
    unit: item.unit,
    price: item.price,
    last_purchased_at: item.last_purchased_at,
    created_by: ctx.userId,
  });
  if (error) return fail("restoreItem", error, "Gagal memulihkan barang.");

  refresh();
  return { ok: true, data: undefined };
}
