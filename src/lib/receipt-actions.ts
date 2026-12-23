"use server";

import { actionContext, fail, NO_SESSION, refresh } from "@/lib/action-context";
import type { ActionResult, ParsedReceiptItem } from "@/lib/types";

/**
 * Save reviewed rows (price = line total) as one purchase; receiptId is null
 * when they were typed in by hand. Safe to retry with the same purchaseId:
 * if the first save did get through, nothing is added again and this resolves
 * to false.
 */
export async function commitReviewedItems(
  purchaseId: string,
  receiptId: string | null,
  rows: ParsedReceiptItem[]
): Promise<ActionResult<boolean>> {
  const ctx = await actionContext();
  if (!ctx) return NO_SESSION;
  if (!Array.isArray(rows) || !rows.some((r) => r.name.trim())) {
    return { ok: false, error: "Tiada barang untuk disimpan." };
  }

  const { data: added, error } = await ctx.supabase.rpc("add_to_inventory", {
    p_household_id: ctx.household.id,
    p_rows: rows,
    p_source: receiptId ? "receipt" : "manual",
    p_receipt_id: receiptId,
    p_purchase_id: purchaseId,
  });
  if (error) {
    return fail("commitReviewedItems", error, "Gagal menyimpan. Cuba lagi.");
  }

  refresh();
  return { ok: true, data: added > 0 };
}
