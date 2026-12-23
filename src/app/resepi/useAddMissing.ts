"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { attempt } from "@/lib/offline-action";
import { toShoppingItem } from "@/lib/recipe-parse";
import { addToShoppingList } from "@/lib/shopping-actions";
import type { RecipeIngredient } from "@/lib/types";
import { useToast } from "../components/ui/Toast";

/** Puts missing ingredients on the shopping list; the toast leads there. */
export function useAddMissing(missing: RecipeIngredient[], onLeave: () => void) {
  const toast = useToast();
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  const addMissing = () =>
    startTransition(async () => {
      const result = await attempt(() =>
        addToShoppingList(missing.map(toShoppingItem), "recipe")
      );
      if (!result.ok) {
        toast(result.error, { tone: "error" });
        return;
      }
      toast(`${missing.length} bahan masuk senarai`, {
        action: {
          label: "Lihat",
          onClick: () => {
            onLeave();
            router.push("/senarai");
          },
        },
      });
    });

  return { addMissing, pending };
}
