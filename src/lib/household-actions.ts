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

  const { data: household, error } = await supabase
    .from("households")
    .insert({ name })
    .select("id")
    .single();

  if (error || !household) redirect("/onboarding?error=1");

  const { error: memberError } = await supabase
    .from("household_members")
    .insert({ household_id: household.id, user_id: user.id });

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

  const { data: household } = await supabase
    .from("households")
    .select("id")
    .eq("invite_code", inviteCode)
    .single();

  if (!household) redirect("/onboarding?error=tiada");

  const { error } = await supabase
    .from("household_members")
    .insert({ household_id: household.id, user_id: user.id });

  if (error) redirect("/onboarding?error=1");

  revalidatePath("/", "layout");
  redirect("/");
}
