"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { requireHousehold } from "@/lib/household";
import { normalizeItemName } from "@/lib/types";
import type { ParsedReceiptItem } from "@/lib/types";

export async function commitReceiptItems(formData: FormData) {
  const household = await requireHousehold();
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const receiptId = String(formData.get("receipt_id") ?? "");
  let rows: ParsedReceiptItem[];
  try {
    rows = JSON.parse(String(formData.get("items") ?? "[]")) as ParsedReceiptItem[];
  } catch {
    return;
  }
  if (!Array.isArray(rows) || rows.length === 0) return;

  for (const row of rows) {
    const name = normalizeItemName(String(row.name ?? ""));
    if (!name) continue;
    const quantity = Number(row.quantity) > 0 ? Number(row.quantity) : 1;
    const unit =
      typeof row.unit === "string" && row.unit.trim() ? row.unit.trim() : null;
    // receipts print the line total; items.price is per unit
    const price = Number(row.price) > 0 ? Number(row.price) / quantity : null;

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
  }

  if (receiptId) {
    await supabase.from("receipts").update({ status: "committed" }).eq("id", receiptId);
  }

  revalidatePath("/");
  revalidatePath("/inventori");
}
