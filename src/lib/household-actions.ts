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

  // atomic RPC: inserts household + membership, returns the new row
  const { data: household, error } = await supabase.rpc("create_household", {
    p_name: name,
  });

  if (error || !household || household.length === 0)
    redirect("/onboarding?error=1");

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

  // atomic RPC: joins by invite code without needing SELECT access first
  const { data: ok, error } = await supabase.rpc("join_household", {
    p_invite_code: inviteCode,
  });

  if (error || !ok) redirect("/onboarding?error=tiada");

  revalidatePath("/", "layout");
  redirect("/");
}
