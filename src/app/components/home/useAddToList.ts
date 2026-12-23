"use client";

import { useTransition } from "react";
import { useToast } from "../ui/Toast";
import { addToShoppingList } from "@/lib/shopping-actions";
import { capitalizeFirst } from "./pantry";

/** Buying "1 g" makes no sense; small units go on the list as 100. */
function buyAmount(unit: string | null): number {
  return ["g", "gram", "ml"].includes((unit ?? "").toLowerCase()) ? 100 : 1;
}

/**
 * One-tap "put this on the shopping list". `pending` lasts until the page
 * has refreshed, so a second tap can't raise the quantity by accident.
 */
export function useAddToList() {
  const toast = useToast();
  const [pending, startTransition] = useTransition();

  const add = (items: { name: string; unit: string | null }[]) =>
    startTransition(async () => {
      try {
        const result = await addToShoppingList(
          items.map(({ name, unit }) => ({ name, unit, quantity: buyAmount(unit) })),
          "manual"
        );
        if (!result.ok) return toast(result.error, { tone: "error" });
        const what =
          items.length === 1 ? capitalizeFirst(items[0].name) : `${items.length} barang`;
        toast(`${what} masuk senarai belian`);
      } catch {
        toast("Tiada sambungan. Cuba lagi.", { tone: "error" });
      }
    });

  return { add, pending };
}
