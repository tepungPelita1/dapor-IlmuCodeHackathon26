import { cache } from "react";
import { redirect } from "next/navigation";
import { isAuthRetryableFetchError } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/server";
import type { Household, Member } from "@/lib/types";

/** The signed-in user's id, or null. Cached per request. */
export const getUserId = cache(async (): Promise<string | null> => {
  const supabase = await createClient();
  const { data, error } = await supabase.auth.getUser();
  // an outage must not look like being signed out
  if (isAuthRetryableFetchError(error)) throw error;
  return data.user?.id ?? null;
});

/** Get the user's household, or null if they haven't joined one. */
export const getHouseholdForUser = cache(async (): Promise<Household | null> => {
  const userId = await getUserId();
  if (!userId) return null;
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("households")
    .select("id, name, invite_code, created_at, household_members!inner (user_id)")
    .eq("household_members.user_id", userId)
    .order("created_at")
    .limit(1)
    .maybeSingle();

  // an outage must not look like "no household" and send people to onboarding
  if (error) throw new Error(`getHouseholdForUser: ${error.message}`);
  if (!data) return null;
  const { id, name, invite_code, created_at } = data;
  return { id, name, invite_code, created_at };
});

/** Get the household, redirecting to login/onboarding when missing. */
export async function requireHousehold(): Promise<Household> {
  if (!(await getUserId())) redirect("/login");
  const household = await getHouseholdForUser();
  if (!household) redirect("/onboarding");
  return household;
}

/** Members in joining order. Cached per request. */
export const getMembers = cache(async (householdId: string): Promise<Member[]> => {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("household_members")
    .select("user_id, display_name, role, joined_at")
    .eq("household_id", householdId)
    .order("joined_at");
  // names are a nicety: pages still work with "Ahli 1", so log and go on
  if (error) console.error("getMembers:", error);
  return (data ?? []) as Member[];
});
