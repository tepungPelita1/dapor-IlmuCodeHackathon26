"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { getHouseholdForUser } from "@/lib/household";
import { normalizeItemName } from "@/lib/types";

// Server action for the recipe card "Tambah bahan ke senarai" button.
// Adds missing ingredients to the household's default shopping list with
// source='recipe'. Existing items with the same name are merged (quantity
// summed) instead of duplicated. Returns false so the UI can show failure.
export async function addMissingToShoppingList(
  missing: { name: string; quantity: string }[]
): Promise<boolean> {
  if (missing.length === 0) return true;

  const household = await getHouseholdForUser();
  if (!household) return false;

  const supabase = await createClient();
  const { data: userData } = await supabase.auth.getUser();
  const userId = userData.user?.id ?? null;

  const { data: listId, error: rpcError } = await supabase.rpc(
    "get_or_create_shopping_list",
    { p_household_id: household.id }
  );
  if (rpcError || !listId) {
    console.error("addMissingToShoppingList: rpc failed", rpcError);
    return false;
  }

  // fetch existing names on the list so we merge instead of duplicate
  const { data: existing } = await supabase
    .from("shopping_list_items")
    .select("id, name, quantity")
    .eq("shopping_list_id", listId);

  const existingByName = new Map(
    (existing ?? []).map((row) => [normalizeItemName(row.name), row])
  );

  let ok = true;
  for (const ing of missing) {
    const normalized = normalizeItemName(ing.name);
    if (normalized === "") continue;

    const match = existingByName.get(normalized);
    if (match) {
      // merge: bump quantity by 1 (quantity column is numeric)
      const { error } = await supabase
        .from("shopping_list_items")
        .update({ quantity: Number(match.quantity) + 1 })
        .eq("id", match.id);
      if (error) {
        console.error("addMissingToShoppingList: update", error);
        ok = false;
      }
    } else {
      const { error } = await supabase.from("shopping_list_items").insert({
        shopping_list_id: listId,
        name: normalized,
        quantity: 1,
        unit: null,
        source: "recipe",
        added_by: userId,
      });
      if (error) {
        console.error("addMissingToShoppingList: insert", error);
        ok = false;
      } else {
        existingByName.set(normalized, { id: "new", name: normalized, quantity: 1 });
      }
    }
  }

  revalidatePath("/senarai");
  return ok;
}
