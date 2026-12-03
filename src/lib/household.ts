import { cache } from "react";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import type { Household } from "@/lib/types";

/** Get the user's household, or null if they haven't joined one. */
export const getHouseholdForUser = cache(async (): Promise<Household | null> => {
  const supabase = await createClient();

  const { data } = await supabase
    .from("households")
    .select(
      `id, name, invite_code, created_at,
       household_members!inner (user_id)`
    )
    .eq("household_members.user_id", (await supabase.auth.getUser()).data?.user?.id ?? "")
    .maybeSingle();

  return data ?? null;
});

/** Get the household, redirecting to onboarding if none. */
export async function requireHousehold(): Promise<Household> {
  const household = await getHouseholdForUser();
  if (!household) redirect("/onboarding");
  return household;
}
