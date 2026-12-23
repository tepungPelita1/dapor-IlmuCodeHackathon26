"use client";

import { useTransition } from "react";
import { capitalizeFirst } from "./pantry";
import { useToast } from "../ui/Toast";
import { deleteItem, restoreItem } from "@/lib/inventory-actions";
import type { Item } from "@/lib/types";

const OFFLINE = "Tiada sambungan. Cuba lagi.";

/** Delete with an undo toast. */
export function useDeleteItem(item: Item, onDeleted: () => void) {
  const toast = useToast();
  const [pending, startTransition] = useTransition();

  const restore = async () => {
    const result = await restoreItem(item).catch(() => null);
    if (result?.ok) toast(`${capitalizeFirst(item.name)} dikembalikan`);
    else toast(result?.error ?? OFFLINE, { tone: "error" });
  };

  const remove = () =>
    startTransition(async () => {
      const result = await deleteItem(item.id).catch(() => null);
      if (!result?.ok) {
        toast(result?.error ?? OFFLINE, { tone: "error" });
        return;
      }
      onDeleted();
      toast(`${capitalizeFirst(item.name)} dipadam`, {
        action: { label: "Kembalikan", onClick: restore },
      });
    });

  return { remove, pending };
}
