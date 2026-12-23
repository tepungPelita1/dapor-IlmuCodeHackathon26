"use server";

import { actionContext, fail, NO_SESSION, refresh } from "@/lib/action-context";
import type { ActionResult, ParsedReceiptItem } from "@/lib/types";

/** Save reviewed receipt rows (price = line total). Returns how many. */
export async function commitReceiptItems(
  receiptId: string,
  rows: ParsedReceiptItem[]
): Promise<ActionResult<number>> {
  const ctx = await actionContext();
  if (!ctx) return NO_SESSION;
  if (!Array.isArray(rows) || !rows.some((r) => r.name.trim())) {
    return { ok: false, error: "Tiada barang untuk disimpan." };
  }

  const { data, error } = await ctx.supabase.rpc("add_to_inventory", {
    p_household_id: ctx.household.id,
    p_rows: rows,
    p_source: "receipt",
    p_receipt_id: receiptId,
  });
  if (error) {
    return fail("commitReceiptItems", error, "Gagal menyimpan resit. Cuba lagi.");
  }

  refresh();
  return { ok: true, data: data as number };
}
