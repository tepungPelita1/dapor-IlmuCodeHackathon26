import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { getHouseholdForUser, getUserId } from "@/lib/household";

/** Session + household for a server action, or null when signed out. */
export async function actionContext() {
  const userId = await getUserId();
  if (!userId) return null;
  const household = await getHouseholdForUser();
  if (!household) return null;
  return { userId, household, supabase: await createClient() };
}

export const NO_SESSION = {
  ok: false,
  error: "Sesi tamat. Log masuk semula.",
} as const;

/** Log the cause server-side, show the user a BM sentence. */
export function fail(where: string, cause: unknown, error: string) {
  console.error(`${where}:`, cause);
  return { ok: false, error } as const;
}

/** Everything reads the same tables, so refresh every page at once. */
export function refresh() {
  revalidatePath("/", "layout");
}
