"use server";

import { actionContext, fail, NO_SESSION, refresh } from "@/lib/action-context";
import type { ActionResult, ShoppingListItem } from "@/lib/types";

/** Change how much of a list item to buy. RLS limits it to the household. */
export async function updateListItem(
  id: string,
  input: { quantity: number; unit: string | null }
): Promise<ActionResult<ShoppingListItem>> {
  const ctx = await actionContext();
  if (!ctx) return NO_SESSION;
  if (!Number.isFinite(input.quantity) || input.quantity <= 0) {
    return { ok: false, error: "Kuantiti mesti lebih daripada 0." };
  }

  const { data, error } = await ctx.supabase
    .from("shopping_list_items")
    .update({ quantity: input.quantity, unit: input.unit?.trim() || null })
    .eq("id", id)
    .select()
    .maybeSingle();
  if (error) return fail("updateListItem", error, "Gagal menyimpan. Cuba lagi.");
  if (!data) return { ok: false, error: "Barang ini sudah dipadam." };

  refresh();
  return { ok: true, data: data as ShoppingListItem };
}

/**
 * Undo a delete. It becomes a new row (new id), so a late DELETE event for
 * the old one cannot remove it again. RLS only accepts the caller as added_by.
 */
export async function restoreListItem(
  item: ShoppingListItem
): Promise<ActionResult<ShoppingListItem>> {
  const ctx = await actionContext();
  if (!ctx) return NO_SESSION;

  const { data, error } = await ctx.supabase
    .from("shopping_list_items")
    .insert({
      shopping_list_id: item.shopping_list_id,
      name: item.name,
      quantity: item.quantity,
      unit: item.unit,
      source: item.source,
      is_completed: item.is_completed,
      completed_by: item.completed_by,
      created_at: item.created_at,
      added_by: ctx.userId,
    })
    .select()
    .single();
  if (error) return fail("restoreListItem", error, "Gagal mengembalikan barang.");

  refresh();
  return { ok: true, data: data as ShoppingListItem };
}
