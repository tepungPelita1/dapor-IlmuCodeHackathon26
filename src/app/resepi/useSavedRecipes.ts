"use client";

import { startTransition, useOptimistic } from "react";
import { attempt } from "@/lib/offline-action";
import { saveRecipe, unsaveRecipe } from "@/lib/recipe-actions";
import type { RecipeSuggestion } from "@/lib/types";
import { useToast } from "../components/ui/Toast";

/** The household's bookmarks: optimistic toggle, undo after removing. */
export function useSavedRecipes(fromServer: RecipeSuggestion[]) {
  const toast = useToast();
  const [saved, change] = useOptimistic(
    fromServer,
    (current, { recipe, keep }: { recipe: RecipeSuggestion; keep: boolean }) => {
      const others = current.filter((r) => r.title !== recipe.title);
      return keep ? [recipe, ...others] : others;
    }
  );

  const isSaved = (recipe: RecipeSuggestion) =>
    saved.some((r) => r.title === recipe.title);

  const setSaved = (recipe: RecipeSuggestion, keep: boolean) =>
    startTransition(async () => {
      change({ recipe, keep });
      const result = await attempt(() =>
        keep ? saveRecipe(recipe) : unsaveRecipe(recipe.title)
      );
      if (!result.ok) toast(result.error, { tone: "error" });
      else if (keep) toast("Resepi disimpan");
      else {
        toast("Resepi dibuang dari simpanan", {
          action: { label: "Buat asal", onClick: () => setSaved(recipe, true) },
        });
      }
    });

  const toggleSaved = (recipe: RecipeSuggestion) => setSaved(recipe, !isSaved(recipe));

  return { saved, isSaved, toggleSaved };
}
