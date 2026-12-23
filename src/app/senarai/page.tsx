import type { Metadata } from "next";
import { isLow } from "@/lib/format";
import { getMembers, getUserId, requireHousehold } from "@/lib/household";
import { memberNames } from "@/lib/members";
import { createClient } from "@/lib/supabase/server";
import type { Item, ShoppingListItem } from "@/lib/types";
import SenaraiClient from "./SenaraiClient";

export const metadata: Metadata = { title: "Senarai belian" };

type PantryRow = Pick<Item, "name" | "quantity" | "unit" | "full_quantity">;

// Always reads the auth session, so it can never be prerendered.
export const instant = false;

export default async function SenaraiPage() {
  const household = await requireHousehold();
  const supabase = await createClient();

  const [userId, members, list, pantry] = await Promise.all([
    getUserId(),
    getMembers(household.id),
    supabase.rpc("get_or_create_shopping_list", { p_household_id: household.id }),
    supabase
      .from("items")
      .select("name, quantity, unit, full_quantity")
      .eq("household_id", household.id)
      .order("quantity"),
  ]);
  // error.tsx takes over: an outage must not look like an empty list
  if (list.error || !list.data) {
    throw new Error(`senarai: ${list.error?.message ?? "no list"}`);
  }

  const { data: items, error } = await supabase
    .from("shopping_list_items")
    .select("*")
    .eq("shopping_list_id", list.data);
  if (error) throw new Error(`senarai: ${error.message}`);

  // only suggestions, the page works without them
  if (pantry.error) console.error("senarai: pantry", pantry.error);
  const lowStock = ((pantry.data ?? []) as PantryRow[])
    .filter(isLow)
    .slice(0, 8)
    // suggest buying back what a full restock was
    .map(({ name, unit, full_quantity }) => ({
      name,
      unit,
      quantity: full_quantity || 1,
    }));

  return (
    <SenaraiClient
      key={list.data}
      listId={list.data as string}
      initialItems={items as ShoppingListItem[]}
      viewerId={userId!}
      names={memberNames(members, userId!)}
      lowStock={lowStock}
    />
  );
}
