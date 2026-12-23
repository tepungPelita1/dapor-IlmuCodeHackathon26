// Owner: Kirin (feat/household-realtime)
// Senarai belian default dapur, realtime sync merentas device, badge sumber.
import { createClient } from "@/lib/supabase/server";
import { requireHousehold } from "@/lib/household";
import AppShell from "../components/AppShell";
import SenaraiClient from "./SenaraiClient";
import type { ShoppingListItem } from "@/lib/types";

// this page always reads the auth session and shopping list — dynamic by nature
export const instant = false;

export default async function SenaraiPage() {
  const household = await requireHousehold();
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: listId, error: listError } = await supabase.rpc(
    "get_or_create_shopping_list",
    { p_household_id: household.id }
  );

  if (listError || !listId) {
    return (
      <AppShell>
        <div className="space-y-6">
          <h1 className="text-[22px] font-bold leading-[28px]">
            Senarai Belian
          </h1>
          <div className="rounded-xl bg-danger-soft px-5 py-8 text-center">
            <p className="text-[15px] font-semibold text-danger">
              Senarai tidak dapat dibuka
            </p>
            <p className="mt-1 text-[13px] font-medium text-danger">
              Cuba muat semula halaman ini.
            </p>
          </div>
        </div>
      </AppShell>
    );
  }

  const { data: items } = await supabase
    .from("shopping_list_items")
    .select("*")
    .eq("shopping_list_id", listId)
    .order("created_at", { ascending: false });

  return (
    <AppShell>
      <SenaraiClient
        listId={listId as string}
        initialItems={(items ?? []) as ShoppingListItem[]}
        userId={user?.id ?? ""}
      />
    </AppShell>
  );
}
