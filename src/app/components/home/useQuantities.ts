"use client";

import { useRef, useState } from "react";
import { useToast } from "../ui/Toast";
import { setItemQuantity } from "@/lib/inventory-actions";
import type { Item } from "@/lib/types";

const SETTLE_MS = 500;

type Draft = { quantity: number; busy: boolean };

const omit = (drafts: Record<string, Draft>, id: string) =>
  Object.fromEntries(Object.entries(drafts).filter(([key]) => key !== id));

/**
 * Quantities that change on tap and are written once the tapping stops.
 * While an edit is waiting or in flight the draft wins; after that the next
 * server refresh does, so another member's change is never hidden.
 */
export function useQuantities(items: Item[]) {
  const toast = useToast();
  const [drafts, setDrafts] = useState<Record<string, Draft>>({});
  const [seen, setSeen] = useState(items);
  const latest = useRef(new Map<string, number>());
  const timers = useRef(new Map<string, ReturnType<typeof setTimeout>>());

  // every refresh brings a new array, even when nothing changed
  if (items !== seen) {
    setSeen(items);
    setDrafts(Object.fromEntries(Object.entries(drafts).filter(([, d]) => d.busy)));
  }

  const save = async (id: string, quantity: number) => {
    let error: string | null = null;
    try {
      const result = await setItemQuantity(id, quantity);
      if (!result.ok) error = result.error;
    } catch {
      error = "Tiada sambungan. Kuantiti tidak disimpan.";
    }
    // tapped again meanwhile: the newer save decides
    if (latest.current.get(id) !== quantity) return;
    latest.current.delete(id);
    if (error) {
      setDrafts((current) => omit(current, id));
      toast(error, { tone: "error" });
    } else {
      setDrafts((current) =>
        current[id] ? { ...current, [id]: { quantity, busy: false } } : current
      );
    }
  };

  // not cleared on unmount: leaving the page must not lose the last tap
  const setQuantity = (id: string, quantity: number) => {
    latest.current.set(id, quantity);
    setDrafts((current) => ({ ...current, [id]: { quantity, busy: true } }));
    clearTimeout(timers.current.get(id));
    timers.current.set(id, setTimeout(() => save(id, quantity), SETTLE_MS));
  };

  /** Forget an unsaved change, for an item that has just been deleted. */
  const drop = (id: string) => {
    clearTimeout(timers.current.get(id));
    latest.current.delete(id);
    setDrafts((current) => omit(current, id));
  };

  const shown = items.map((item) => {
    const draft = drafts[item.id];
    if (!draft) return item;
    const { quantity } = draft;
    // going above the last full level is a restock, as in the database
    return { ...item, quantity, full_quantity: Math.max(item.full_quantity ?? 0, quantity) };
  });

  return { items: shown, setQuantity, drop };
}
