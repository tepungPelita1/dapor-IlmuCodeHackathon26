"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export async function createHousehold(formData: FormData) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const name = String(formData.get("name") ?? "").trim();
  if (!name) redirect("/onboarding?error=nama");

  // RLS "members can read household" hides the row until the membership insert
  // lands, so we can't chain .select() on the household insert — generate the id
  // ourselves and skip reading it back.
  const householdId = crypto.randomUUID();
  const { error } = await supabase
    .from("households")
    .insert({ id: householdId, name });
  if (error) redirect("/onboarding?error=1");

  const { error: memberError } = await supabase
    .from("household_members")
    .insert({ household_id: householdId, user_id: user.id });

  if (memberError) redirect("/onboarding?error=1");

  revalidatePath("/", "layout");
  redirect("/");
}

export async function joinHousehold(formData: FormData) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const inviteCode = String(formData.get("invite_code") ?? "")
    .trim()
    .toUpperCase();
  if (!inviteCode) redirect("/onboarding?error=kod");

  // Joiners aren't members yet, so RLS hides the household row from a plain
  // select — read the id through the invite code without fetching the row.
  const { data: householdId, error } = await supabase.rpc(
    "get_household_id_by_invite_code",
    { p_invite_code: inviteCode }
  );

  if (error || !householdId) redirect("/onboarding?error=tiada");

  const { error: memberError } = await supabase
    .from("household_members")
    .insert({ household_id: householdId, user_id: user.id });

  if (memberError) redirect("/onboarding?error=1");

  revalidatePath("/", "layout");
  redirect("/");
}
