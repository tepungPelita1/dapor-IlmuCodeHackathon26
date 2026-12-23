"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { actionContext, fail, NO_SESSION, refresh } from "@/lib/action-context";
import { getHouseholdForUser, getUserId } from "@/lib/household";
import { cleanInviteCode, invitePath, withNext } from "@/lib/invite";
import type { ActionResult } from "@/lib/types";

/** `error` plus what was typed, so the form can show it again. */
export type OnboardingState = {
  error?: string;
  name?: string;
  invite_code?: string;
  display_name?: string;
};

const ALREADY_HOME =
  "Anda sudah ada dapur. Satu akaun boleh berada dalam satu dapur sahaja.";

/** Why this user can't create or join right now, or null when they can. */
async function onboardingBlocker(): Promise<string | null> {
  try {
    return (await getHouseholdForUser()) ? ALREADY_HOME : null;
  } catch (cause) {
    return fail("onboarding", cause, "Tak dapat hubungi server sekarang. Cuba lagi sebentar lagi.").error;
  }
}

export async function createHousehold(
  _state: OnboardingState,
  formData: FormData
): Promise<OnboardingState> {
  const name = String(formData.get("name") ?? "").trim().slice(0, 60);
  const display_name = String(formData.get("display_name") ?? "").trim();
  const typed = { name, display_name };

  if (!(await getUserId())) redirect(withNext("/login", "/onboarding"));
  if (!name) return { ...typed, error: "Beri nama untuk dapur anda." };
  const blocked = await onboardingBlocker();
  if (blocked) return { ...typed, error: blocked };

  // atomic RPC: inserts household + membership, returns the new row
  const supabase = await createClient();
  const { data: household, error } = await supabase.rpc("create_household", {
    p_name: name,
  });
  if (error || !household?.id) {
    return {
      ...typed,
      error: fail("createHousehold", error, "Dapur tak dapat dicipta. Cuba lagi sebentar lagi.").error,
    };
  }

  // a missing name is not worth failing for: Dapur saya can set it later
  if (display_name) await setDisplayName(display_name);
  refresh();
  redirect("/");
}

export async function joinHousehold(
  _state: OnboardingState,
  formData: FormData
): Promise<OnboardingState> {
  const invite_code = cleanInviteCode(String(formData.get("invite_code") ?? ""));
  const display_name = String(formData.get("display_name") ?? "").trim();
  const typed = { invite_code, display_name };

  if (!(await getUserId())) redirect(withNext("/login", invitePath(invite_code)));
  if (invite_code.length < 6) {
    return { ...typed, error: "Kod jemputan ada 6 aksara. Semak semula kod anda." };
  }
  const blocked = await onboardingBlocker();
  if (blocked) return { ...typed, error: blocked };

  // atomic RPC: joins by invite code without needing SELECT access first
  const supabase = await createClient();
  const { data: householdId, error } = await supabase.rpc("join_household", {
    p_invite_code: invite_code,
  });
  if (error) {
    return {
      ...typed,
      error: fail("joinHousehold", error, "Tak dapat sertai sekarang. Cuba lagi sebentar lagi.").error,
    };
  }
  if (!householdId) {
    return {
      ...typed,
      error: "Kod ini tidak dijumpai. Semak semula dengan ahli keluarga anda.",
    };
  }

  if (display_name) await setDisplayName(display_name);
  refresh();
  redirect("/");
}

export async function renameHousehold(name: string): Promise<ActionResult> {
  const ctx = await actionContext();
  if (!ctx) return NO_SESSION;
  const clean = name.trim().slice(0, 60);
  if (!clean) return { ok: false, error: "Nama dapur diperlukan." };

  const { error } = await ctx.supabase
    .from("households")
    .update({ name: clean })
    .eq("id", ctx.household.id);
  if (error) return fail("renameHousehold", error, "Gagal menukar nama dapur.");

  refresh();
  return { ok: true, data: undefined };
}

/** The name other members see next to things you add or buy. */
export async function setDisplayName(name: string): Promise<ActionResult> {
  const ctx = await actionContext();
  if (!ctx) return NO_SESSION;

  const { error } = await ctx.supabase.rpc("set_display_name", { p_name: name });
  if (error) return fail("setDisplayName", error, "Gagal menyimpan nama.");

  refresh();
  return { ok: true, data: undefined };
}
