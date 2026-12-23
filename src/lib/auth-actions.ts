"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { authErrorMessage } from "@/lib/auth-errors";
import { safeNext, withNext } from "@/lib/invite";
import { createClient } from "@/lib/supabase/server";

export type AuthState = {
  error?: string;
  /** Typed email, handed back so the form keeps it. */
  email?: string;
  /** Signed up, but the email has to be confirmed first. */
  confirmEmail?: boolean;
};

function credentials(formData: FormData) {
  return {
    email: String(formData.get("email") ?? "").trim(),
    password: String(formData.get("password") ?? ""),
    next: safeNext(formData.get("next")),
  };
}

export async function login(
  _state: AuthState,
  formData: FormData
): Promise<AuthState> {
  const { email, password, next } = credentials(formData);
  if (!email || !password) {
    return { email, error: "Isi email dan kata laluan anda." };
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) {
    console.error("login:", error.code ?? error.name, error.status);
    return { email, error: authErrorMessage(error) };
  }

  redirect(next);
}

export async function signup(
  _state: AuthState,
  formData: FormData
): Promise<AuthState> {
  const { email, password, next } = credentials(formData);
  if (!email) return { email, error: "Isi email anda." };
  if (password.length < 6) {
    return { email, error: "Kata laluan perlu sekurang-kurangnya 6 aksara." };
  }

  const supabase = await createClient();
  const origin = (await headers()).get("origin");
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    // keeps the invite link alive through the confirmation email
    options: origin
      ? { emailRedirectTo: origin + withNext("/login", next) }
      : undefined,
  });
  if (error) {
    console.error("signup:", error.code ?? error.name, error.status);
    return { email, error: authErrorMessage(error) };
  }
  // with email confirmation on, Supabase answers a taken email with a
  // stand-in user that has no identities instead of an error
  if (data.user?.identities?.length === 0) {
    return { email, error: authErrorMessage({ code: "user_already_exists" }) };
  }
  if (!data.session) return { email, confirmEmail: true };

  redirect(next);
}

export async function logout() {
  const supabase = await createClient();
  // this device only; the family laptop stays signed in
  await supabase.auth.signOut({ scope: "local" });
  redirect("/login");
}
