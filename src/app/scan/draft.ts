// The review in progress, kept for this tab. Phones drop background tabs and
// the nav is one tap away; typed rows must survive both.
import { useSyncExternalStore } from "react";
import type { Row } from "./rows";

export type Draft = {
  receiptId: string | null;
  /** Storage path of the photo. */
  path: string | null;
  printedTotal: number | null;
  rows: Row[];
};

const keyFor = (householdId: string) => `dapor-scan:${householdId}`;

const read = (householdId: string) => {
  try {
    return sessionStorage.getItem(keyFor(householdId));
  } catch {
    return null; // storage blocked
  }
};

export const hasContent = (rows: Row[]) =>
  rows.some((row) => !row.removed && (row.name || row.price));

export function saveDraft(householdId: string, draft: Draft | null) {
  try {
    if (draft && hasContent(draft.rows)) {
      sessionStorage.setItem(keyFor(householdId), JSON.stringify(draft));
    } else {
      sessionStorage.removeItem(keyFor(householdId));
    }
  } catch {
    // storage blocked or full: the review still works, it just isn't kept
  }
}

/** Unsaved review left behind earlier. Read again on every render. */
export function useDraft(householdId: string): Draft | null {
  const text = useSyncExternalStore(
    () => () => {},
    () => read(householdId),
    () => null
  );
  return text ? (JSON.parse(text) as Draft) : null;
}
