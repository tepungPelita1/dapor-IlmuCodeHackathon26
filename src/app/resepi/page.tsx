// Owner: Aizam (feat/recipe-suggest)
// Inventori → POST /api/suggest-recipes → 3 resepi BM + bahan kurang →
// tambah ke senarai beli.
import { createClient } from "@/lib/supabase/server";
import { requireHousehold } from "@/lib/household";
import AppShell from "../components/AppShell";
import ResepiClient from "./ResepiClient";
import type { Item } from "@/lib/types";

// this page reads the auth session and inventory — dynamic by nature
export const instant = false;

export default async function ResepiPage() {
  const household = await requireHousehold();
  const supabase = await createClient();

  const { data: items } = await supabase
    .from("items")
    .select("*")
    .eq("household_id", household.id)
    .order("name");

  const inventory = (items ?? []) as Item[];

  return (
    <AppShell>
      <ResepiClient inventory={inventory} />
    </AppShell>
  );
}
