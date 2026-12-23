import type { ShoppingListItem } from "@/lib/types";
import type { NewItem } from "./parse-item";

type Bought = Pick<ShoppingListItem, "is_completed" | "completed_by">;

/** A local change shown on top of server data until the server agrees. */
type Overlay = {
  change: Bought | "deleted";
  /** The matching realtime event has arrived. */
  echoed: boolean;
  /** Tick at which the server accepted it; null while the request runs. */
  savedAt: number | null;
};

/** An item being added: visible at once, replaced by the real row. */
export type Draft = NewItem & { id: string };

export type ListView = {
  /** Oldest first. */
  items: ShoppingListItem[];
  drafts: Draft[];
  /** Just arrived: highlighted briefly. */
  fresh: ReadonlySet<string>;
  /** Just ticked: still shown in its old place while it folds away. */
  leaving: ReadonlySet<string>;
};

const FRESH_MS = 1400;
export const LEAVE_MS = 600;

/**
 * The list as this device knows it. Three sources race each other: realtime
 * events, full reads (polls) and the user's own unsaved changes. Rules:
 * - a logical clock (`tick`) orders them, and a read never overrides anything
 *   that happened after the read was started;
 * - own changes live in overlays, so no event or read can undo them early;
 * - ids are never reused, so a deleted id is ignored for good.
 */
export class ListStore {
  private rows = new Map<string, ShoppingListItem>();
  private touched = new Map<string, number>();
  private gone = new Set<string>();
  private overlays = new Map<string, Overlay>();
  private drafts: Draft[] = [];
  private fresh = new Set<string>();
  private leaving = new Set<string>();
  private tick = 0;
  private lastRead = 0;
  private listeners = new Set<() => void>();
  private view: ListView;
  private readonly viewerId: string;

  constructor(initial: ShoppingListItem[], viewerId: string) {
    this.viewerId = viewerId;
    for (const row of initial) this.rows.set(row.id, row);
    this.view = this.build();
  }

  subscribe = (listener: () => void) => {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  };

  getView = () => this.view;

  // ---- full reads ----

  /** Call right before reading the list; pass the result to applyRead. */
  beginRead(): number {
    return ++this.tick;
  }

  /** A read started later has already landed. */
  isStaleRead(startedAt: number): boolean {
    return startedAt < this.lastRead;
  }

  applyRead(startedAt: number, rows: ShoppingListItem[]) {
    if (this.isStaleRead(startedAt)) return;
    this.lastRead = startedAt;

    const newer = (id: string) => (this.touched.get(id) ?? 0) > startedAt;
    const next = new Map<string, ShoppingListItem>();
    for (const row of rows) {
      if (!this.gone.has(row.id) && !newer(row.id)) next.set(row.id, row);
    }
    for (const [id, row] of this.rows) {
      if (newer(id)) next.set(id, row);
    }
    this.rows = next;

    for (const [id, at] of this.touched) {
      if (at <= startedAt) this.touched.delete(id);
    }
    for (const [id, { savedAt }] of this.overlays) {
      if (savedAt !== null && savedAt < startedAt) this.overlays.delete(id);
    }
    this.commit();
  }

  // ---- single rows: realtime events and action results ----

  put(...rows: ShoppingListItem[]) {
    for (const row of rows) {
      if (this.gone.has(row.id)) continue;
      this.rows.set(row.id, row);
      this.touched.set(row.id, ++this.tick);

      const overlay = this.overlays.get(row.id);
      if (
        overlay &&
        overlay.change !== "deleted" &&
        overlay.change.is_completed === row.is_completed
      ) {
        overlay.echoed = true;
        if (overlay.savedAt !== null) this.overlays.delete(row.id);
      }
    }
    this.commit();
  }

  remove(...ids: string[]) {
    for (const id of ids) {
      this.gone.add(id);
      this.rows.delete(id);
      this.touched.delete(id);
      this.overlays.delete(id);
    }
    this.commit();
  }

  // ---- the user's own changes ----

  change(id: string, change: Overlay["change"]) {
    this.overlays.set(id, { change, echoed: false, savedAt: null });
    this.commit();
  }

  /** What the user last asked for, or null when nothing is waiting. */
  wanted(id: string): Overlay["change"] | null {
    return this.overlays.get(id)?.change ?? null;
  }

  /**
   * The server accepted the change. Until its echo arrives an older event may
   * still be on the way, so the overlay stays. Returns true while it waits.
   */
  saved(id: string): boolean {
    const overlay = this.overlays.get(id);
    if (!overlay || overlay.change === "deleted") return false;
    const row = this.rows.get(id);
    if (row) this.rows.set(id, { ...row, ...overlay.change });
    this.touched.set(id, ++this.tick);
    overlay.savedAt = this.tick;
    if (overlay.echoed) this.overlays.delete(id);
    this.commit();
    return this.overlays.has(id);
  }

  /** The server refused: back to what it last told us. */
  revert(id: string) {
    this.overlays.delete(id);
    this.commit();
  }

  addDraft(draft: Draft) {
    this.drafts = [...this.drafts, draft];
    this.commit();
  }

  /**
   * Swap a draft for the saved rows (none when the add failed). `merged` are
   * the ones that were on the list before: highlighted, since no row appears.
   */
  finishDraft(id: string, rows: ShoppingListItem[], merged: string[] = []) {
    this.drafts = this.drafts.filter((d) => d.id !== id);
    this.flag("fresh", merged, FRESH_MS);
    this.put(...rows);
  }

  // ---- view ----

  private flag(set: "fresh" | "leaving", ids: string[], ms: number) {
    if (ids.length === 0) return;
    this[set] = new Set([...this[set], ...ids]);
    setTimeout(() => {
      this[set] = new Set([...this[set]].filter((id) => !ids.includes(id)));
      this.publish();
    }, ms);
  }

  private commit() {
    const before = new Map(this.view.items.map((item) => [item.id, item]));
    const after = this.build().items;
    this.flag(
      "fresh",
      after
        .filter((item) => !before.has(item.id) && item.added_by !== this.viewerId)
        .map((item) => item.id),
      FRESH_MS
    );
    this.flag(
      "leaving",
      after
        .filter((item) => item.is_completed && before.get(item.id)?.is_completed === false)
        .map((item) => item.id),
      LEAVE_MS
    );
    this.publish();
  }

  private publish() {
    this.view = this.build();
    this.listeners.forEach((listener) => listener());
  }

  private build(): ListView {
    const items: ShoppingListItem[] = [];
    for (const row of this.rows.values()) {
      const change = this.overlays.get(row.id)?.change;
      if (change !== "deleted") items.push(change ? { ...row, ...change } : row);
    }
    items.sort(
      (a, b) =>
        Date.parse(a.created_at) - Date.parse(b.created_at) ||
        a.id.localeCompare(b.id)
    );
    return {
      items,
      drafts: this.drafts,
      fresh: this.fresh,
      leaving: this.leaving,
    };
  }
}
