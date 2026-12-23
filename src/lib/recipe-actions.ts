"use server";

import { actionContext, fail, NO_SESSION, refresh } from "@/lib/action-context";
import type { ActionResult, RecipeSuggestion } from "@/lib/types";

/** Bookmark a recipe for the whole household. Saving twice is a no-op. */
export async function saveRecipe(
  recipe: RecipeSuggestion
): Promise<ActionResult> {
  const ctx = await actionContext();
  if (!ctx) return NO_SESSION;

  const { error } = await ctx.supabase.from("saved_recipes").insert({
    household_id: ctx.household.id,
    title: recipe.title,
    recipe,
    created_by: ctx.userId,
  });
  // 23505 = already saved by someone in the household
  if (error && error.code !== "23505") {
    return fail("saveRecipe", error, "Gagal menyimpan resepi.");
  }

  refresh();
  return { ok: true, data: undefined };
}

export async function unsaveRecipe(title: string): Promise<ActionResult> {
  const ctx = await actionContext();
  if (!ctx) return NO_SESSION;

  const { error } = await ctx.supabase
    .from("saved_recipes")
    .delete()
    .eq("household_id", ctx.household.id)
    .eq("title", title);
  if (error) return fail("unsaveRecipe", error, "Gagal membuang resepi.");

  refresh();
  return { ok: true, data: undefined };
}
