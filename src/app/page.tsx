import { Suspense } from "react";
import AppShell from "./components/AppShell";
import FirstRun from "./components/home/FirstRun";
import HomeSkeleton from "./components/home/HomeSkeleton";
import InventoryView from "./components/home/InventoryView";
import { requireHousehold } from "@/lib/household";
import { createClient } from "@/lib/supabase/server";
import { normalizeItemName, type Item } from "@/lib/types";

// this page always reads the auth session, so it is dynamic by nature
export const instant = false;

// A root loading.tsx would wrap every route, so the skeleton lives here.
export default function RakPage() {
  return (
    <Suspense fallback={<HomeSkeleton />}>
      <Rak />
    </Suspense>
  );
}

async function Rak() {
  const household = await requireHousehold();
  const supabase = await createClient();

  const [itemsResult, listResult] = await Promise.all([
    supabase.from("items").select("*").eq("household_id", household.id).order("name"),
    supabase
      .from("shopping_list_items")
      .select("name, shopping_lists!inner(household_id)")
      .eq("shopping_lists.household_id", household.id)
      .eq("is_completed", false),
  ]);

  // an outage goes to error.tsx; it must not look like an empty kitchen
  const error = itemsResult.error ?? listResult.error;
  if (error) throw new Error(`Rak: ${error.message}`);

  const items = itemsResult.data as Item[];
  return (
    <AppShell>
      {items.length > 0 ? (
        <InventoryView
          kitchen={household.name}
          items={items}
          listNames={(listResult.data ?? []).map((row) => normalizeItemName(row.name))}
        />
      ) : (
        <FirstRun kitchen={household.name} />
      )}
    </AppShell>
  );
}
