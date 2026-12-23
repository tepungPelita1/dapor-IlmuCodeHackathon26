"use client";

import { useCallback, useEffect, useState, useSyncExternalStore } from "react";
import { createClient } from "@/lib/supabase/client";
import {
  addToShoppingList,
  checkoutShoppingList,
  deleteShoppingItem,
  toggleShoppingItem,
} from "@/lib/shopping-actions";
import type { ActionResult, ShoppingListItem } from "@/lib/types";
import { useToast } from "../components/ui/Toast";
import { restoreListItem, updateListItem } from "./actions";
import { ListStore } from "./list-store";
import { sentence, type NewItem } from "./parse-item";

const POLL_MS = 5_000;
// Even when live, a slow poll repairs anything the socket dropped silently.
const LIVE_POLL_MS = 30_000;
const REOPEN_MS = 5_000;
const ECHO_MS = 2_000;

let draftCount = 0;

export type SyncStatus = "live" | "syncing" | "offline";

/** Server actions reject when the network is down; turn that into a message. */
async function attempt<T>(
  run: () => Promise<ActionResult<T>>
): Promise<ActionResult<T>> {
  try {
    return await run();
  } catch {
    return { ok: false, error: "Tiada sambungan. Cuba lagi sekejap." };
  }
}

export function useShoppingList(
  listId: string,
  initialItems: ShoppingListItem[],
  viewerId: string
) {
  const toast = useToast();
  const [store] = useState(() => new ListStore(initialItems, viewerId));
  const view = useSyncExternalStore(store.subscribe, store.getView, store.getView);
  const [joined, setJoined] = useState(false);
  const [reachable, setReachable] = useState(true);
  const [toggling] = useState(() => new Set<string>());

  const refetch = useCallback(async () => {
    const supabase = createClient();
    const startedAt = store.beginRead();
    try {
      // Without a session RLS answers "no rows", which would look like an
      // empty list instead of a problem.
      const { data: auth } = await supabase.auth.getSession();
      if (!auth.session) throw new Error("no session");
      const { data, error } = await supabase
        .from("shopping_list_items")
        .select("*")
        .eq("shopping_list_id", listId)
        .retry(false) // the next poll is the retry
        .abortSignal(AbortSignal.timeout(8_000));
      if (error) throw error;
      store.applyRead(startedAt, data as ShoppingListItem[]);
      setReachable(true);
    } catch {
      if (!store.isStaleRead(startedAt)) setReachable(false);
    }
  }, [listId, store]);

  // Runs again each time the page is shown: Next keeps visited pages mounted
  // but hidden, with effects off, so coming back must catch up on its own.
  useEffect(() => {
    const supabase = createClient();
    type Channel = ReturnType<typeof supabase.channel>;
    let channel: Channel | null = null;
    let stopped = false;
    let live: boolean | null = null;
    let pollTimer: number | undefined;
    let reopenTimer: number | undefined;

    const setLive = (next: boolean) => {
      if (live === next) return;
      live = next;
      setJoined(next);
      window.clearInterval(pollTimer);
      pollTimer = window.setInterval(refetch, next ? LIVE_POLL_MS : POLL_MS);
    };

    const open = async () => {
      void refetch();
      // The join message carries the token RLS is checked with; joining before
      // it is loaded would subscribe as anon and receive nothing.
      await supabase.realtime.setAuth();
      if (stopped) return;

      const table = { schema: "public", table: "shopping_list_items" };
      const filter = `shopping_list_id=eq.${listId}`;
      const onRow = ({ new: row }: { new: object }) => {
        if ("id" in row) store.put(row as ShoppingListItem);
        else void refetch();
      };

      const current = supabase
        // unique topic: removing the previous channel is asynchronous
        .channel(`senarai:${listId}:${Date.now()}`, {
          // SUBSCRIBED only once row changes are really flowing
          config: { postgres_changes_options: { wait: true } },
        })
        .on("postgres_changes", { event: "INSERT", ...table, filter }, onRow)
        .on("postgres_changes", { event: "UPDATE", ...table, filter }, onRow)
        // DELETE only carries the primary key, so a list filter would drop it
        .on("postgres_changes", { event: "DELETE", ...table }, ({ old }) => {
          if (old.id) store.remove(old.id as string);
        });
      channel = current;
      current.subscribe((state) => {
        if (stopped || channel !== current) return;
        setLive(state === "SUBSCRIBED");
        void refetch(); // cover the gap before joining or after dropping
        if (state === "CLOSED") {
          // errors and timeouts rejoin by themselves, a closed channel does not
          channel = null;
          reopenTimer = window.setTimeout(open, REOPEN_MS);
        }
      });
    };

    const onVisible = () => {
      if (document.visibilityState === "visible") void refetch();
    };
    const onOffline = () => setReachable(false);

    setLive(false);
    void open();
    document.addEventListener("visibilitychange", onVisible);
    window.addEventListener("online", refetch);
    window.addEventListener("offline", onOffline);

    return () => {
      stopped = true;
      window.clearInterval(pollTimer);
      window.clearTimeout(reopenTimer);
      document.removeEventListener("visibilitychange", onVisible);
      window.removeEventListener("online", refetch);
      window.removeEventListener("offline", onOffline);
      if (channel) void supabase.removeChannel(channel);
    };
  }, [listId, refetch, store]);

  /** Resolves to the ids it ended up in, or an error to show. */
  const add = async (
    item: NewItem,
    source: ShoppingListItem["source"] = "manual"
  ): Promise<ActionResult<string[]>> => {
    const draftId = `draft-${++draftCount}`;
    const before = new Set(store.getView().items.map((i) => i.id));
    store.addDraft({ ...item, id: draftId });
    const result = await attempt(() => addToShoppingList([item], source));
    if (!result.ok) {
      store.finishDraft(draftId, []);
      return result;
    }
    const ids = result.data.map((row) => row.id);
    store.finishDraft(draftId, result.data, ids.filter((id) => before.has(id)));
    return { ok: true, data: ids };
  };

  /**
   * One request at a time per item. Taps made meanwhile only change what is
   * wanted; the loop sends the final state if it differs from what was sent.
   */
  const toggle = async (id: string, completed: boolean) => {
    store.change(id, {
      is_completed: completed,
      completed_by: completed ? viewerId : null,
    });
    if (toggling.has(id)) return;
    toggling.add(id);
    try {
      for (;;) {
        const wanted = store.wanted(id);
        if (!wanted || wanted === "deleted") return;
        const sent = wanted.is_completed;
        const result = await attempt(() => toggleShoppingItem(id, sent));
        const now = store.wanted(id);
        if (!now || now === "deleted") return;
        if (now.is_completed !== sent) continue;
        if (!result.ok) {
          store.revert(id);
          toast(result.error, { tone: "error" });
        } else if (store.saved(id)) {
          window.setTimeout(refetch, ECHO_MS);
        }
        return;
      }
    } finally {
      toggling.delete(id);
    }
  };

  const update = async (
    id: string,
    input: { quantity: number; unit: string | null }
  ): Promise<ActionResult<ShoppingListItem>> => {
    const result = await attempt(() => updateListItem(id, input));
    if (result.ok) store.put(result.data);
    else void refetch();
    return result;
  };

  const remove = async (item: ShoppingListItem) => {
    store.change(item.id, "deleted");
    const deleting = attempt(() => deleteShoppingItem(item.id));
    toast(`${sentence(item.name)} dipadam`, {
      action: {
        label: "Batal",
        onClick: async () => {
          if (!(await deleting).ok) return; // never left, already back
          const restored = await attempt(() => restoreListItem(item));
          if (restored.ok) store.put(restored.data);
          else toast(restored.error, { tone: "error" });
        },
      },
    });
    const result = await deleting;
    if (result.ok) {
      store.remove(item.id);
    } else {
      store.revert(item.id);
      toast(result.error, { tone: "error" });
    }
  };

  /** Resolves to how many items moved; fewer than sent = someone was first. */
  const checkout = async (
    entries: { id: string; price: number | null }[]
  ): Promise<ActionResult<number>> => {
    const result = await attempt(() => checkoutShoppingList(entries));
    // moved by us or by someone else, either way they left the list
    if (result.ok) store.remove(...entries.map((e) => e.id));
    else void refetch();
    return result;
  };

  const status: SyncStatus = !reachable ? "offline" : joined ? "live" : "syncing";
  return { ...view, status, add, toggle, update, remove, checkout };
}
