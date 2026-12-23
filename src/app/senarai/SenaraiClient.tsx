"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useFormStatus } from "react-dom";
import {
  Check,
  ClipboardList,
  Plus,
  ShoppingCart,
  Trash2,
  X,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import {
  addShoppingItem,
  checkoutShoppingList,
  deleteShoppingItem,
  toggleShoppingItem,
} from "@/lib/shopping-actions";
import { SOURCE_LABEL, type ShoppingListItem } from "@/lib/types";

// Realtime is the primary sync path; the poll is a safety net for mobile
// networks that block websockets (and for DELETE events, which may not carry
// enough row data for RLS filtering).
const POLL_FAST_MS = 5000;
const POLL_SLOW_MS = 20000;
const CONNECT_GRACE_MS = 8000;
const FRESH_MS = 1400;

const SOURCE_STYLE: Record<ShoppingListItem["source"], string> = {
  recipe: "bg-recipe text-recipe-ink",
  manual: "bg-surface-2 text-ink-2",
  prediction: "bg-veg text-veg-ink",
};

type Props = {
  listId: string;
  initialItems: ShoppingListItem[];
  userId: string;
};

type RowProps = {
  item: ShoppingListItem;
  fresh: boolean;
  onToggle: (item: ShoppingListItem) => void;
  onDelete: (item: ShoppingListItem) => void;
};

function sortItems(items: ShoppingListItem[]) {
  return [...items].sort((a, b) => b.created_at.localeCompare(a.created_at));
}

function quantityLabel(item: ShoppingListItem) {
  const quantity = Number(item.quantity);
  const unit = item.unit ? ` ${item.unit}` : "";
  return `${Number.isFinite(quantity) ? quantity : 1}${unit}`;
}

function AddSubmitButton() {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className="btn-press mt-1 h-[52px] w-full rounded-full bg-accent text-[15px] font-semibold text-white disabled:opacity-60"
    >
      {pending ? "Menambah…" : "Tambah ke senarai"}
    </button>
  );
}

function CheckoutSubmitButton({ count }: { count: number }) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending || count === 0}
      className="btn-press mt-4 h-[52px] w-full rounded-full bg-accent text-[15px] font-semibold text-white disabled:opacity-60"
    >
      {pending ? "Memproses…" : `Masuk ke Inventori (${count})`}
    </button>
  );
}

function ItemRow({ item, fresh, onToggle, onDelete }: RowProps) {
  return (
    <li
      className={`flex min-h-14 items-center gap-3 rounded-md bg-white px-3 py-2 shadow-soft ${
        fresh ? "senarai-enter" : ""
      }`}
    >
      <button
        type="button"
        onClick={() => onToggle(item)}
        aria-pressed={item.is_completed}
        aria-label={
          item.is_completed
            ? `Tanda ${item.name} belum dibeli`
            : `Tanda ${item.name} sudah dibeli`
        }
        className={`btn-press relative flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 after:absolute after:-inset-2.5 after:content-[''] ${
          item.is_completed
            ? "border-success bg-success text-white"
            : "border-line bg-white text-transparent"
        }`}
      >
        <Check size={14} strokeWidth={3} aria-hidden />
      </button>

      <div className="min-w-0 flex-1">
        <p
          className={`truncate text-[15px] font-semibold capitalize ${
            item.is_completed ? "text-ink-3 line-through" : "text-ink"
          }`}
        >
          {item.name}
        </p>
        <p className="text-[13px] font-medium leading-[18px] text-ink-3">
          {quantityLabel(item)}
        </p>
      </div>

      <span
        className={`shrink-0 rounded-sm px-2 py-0.5 text-[11px] font-semibold leading-[14px] ${
          SOURCE_STYLE[item.source]
        }`}
      >
        {SOURCE_LABEL[item.source]}
      </span>

      <button
        type="button"
        onClick={() => onDelete(item)}
        aria-label={`Padam ${item.name}`}
        className="btn-press relative flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-ink-3 after:absolute after:-inset-1 after:content-[''] hover:bg-surface-2 hover:text-danger"
      >
        <Trash2 size={16} aria-hidden />
      </button>
    </li>
  );
}

export default function SenaraiClient({ listId, initialItems, userId }: Props) {
  const supabase = useMemo(() => createClient(), []);
  const [items, setItems] = useState(() => sortItems(initialItems));
  const [fresh, setFresh] = useState<Record<string, true>>({});
  const [status, setStatus] = useState<"connecting" | "live" | "polling">(
    "connecting",
  );
  const [open, setOpen] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [prices, setPrices] = useState<Record<string, string>>({});
  const [error, setError] = useState<string | null>(null);

  const knownIds = useRef(new Set(initialItems.map((item) => item.id)));
  const timers = useRef<number[]>([]);

  const markFresh = useCallback((ids: string[]) => {
    if (ids.length === 0) return;
    setFresh((prev) => {
      const next = { ...prev };
      ids.forEach((id) => {
        next[id] = true;
      });
      return next;
    });
    const timer = window.setTimeout(() => {
      setFresh((prev) => {
        const next = { ...prev };
        ids.forEach((id) => {
          delete next[id];
        });
        return next;
      });
    }, FRESH_MS);
    timers.current.push(timer);
  }, []);

  useEffect(() => {
    const pendingTimers = timers.current;
    return () => {
      pendingTimers.forEach((timer) => window.clearTimeout(timer));
    };
  }, []);

  const applyInsert = useCallback(
    (row: ShoppingListItem, highlight: boolean) => {
      setItems((prev) => {
        if (prev.some((item) => item.id === row.id)) return prev;
        return sortItems([...prev, row]);
      });
      if (highlight) markFresh([row.id]);
    },
    [markFresh],
  );

  const applyUpdate = useCallback((row: ShoppingListItem) => {
    setItems((prev) => {
      if (!prev.some((item) => item.id === row.id)) {
        return sortItems([...prev, row]);
      }
      return sortItems(prev.map((item) => (item.id === row.id ? row : item)));
    });
  }, []);

  const applyDelete = useCallback((id: string) => {
    setItems((prev) => prev.filter((item) => item.id !== id));
  }, []);

  // Realtime subscription + polling fallback.
  useEffect(() => {
    let pollTimer: number | null = null;
    let graceTimer: number | null = null;
    let pollMode: "fast" | "slow" | null = null;
    let stopped = false;

    const poll = async () => {
      const { data, error: pollError } = await supabase
        .from("shopping_list_items")
        .select("*")
        .eq("shopping_list_id", listId)
        .order("created_at", { ascending: false });

      if (stopped || pollError || !data) return;

      const rows = data as ShoppingListItem[];
      const newIds: string[] = [];
      rows.forEach((row) => {
        if (!knownIds.current.has(row.id)) {
          knownIds.current.add(row.id);
          if (row.added_by !== userId) newIds.push(row.id);
        }
      });

      setItems(sortItems(rows));
      markFresh(newIds);
    };

    const setPolling = (mode: "fast" | "slow") => {
      if (stopped || pollMode === mode) return;
      pollMode = mode;
      if (pollTimer !== null) window.clearInterval(pollTimer);
      pollTimer = window.setInterval(
        () => {
          void poll();
        },
        mode === "fast" ? POLL_FAST_MS : POLL_SLOW_MS,
      );
      if (mode === "fast") {
        setStatus("polling");
        void poll();
      }
    };

    const channel = supabase
      .channel(`shopping-list-${listId}`)
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "shopping_list_items",
          filter: `shopping_list_id=eq.${listId}`,
        },
        (payload) => {
          const row = payload.new as ShoppingListItem;
          knownIds.current.add(row.id);
          applyInsert(row, row.added_by !== userId);
        },
      )
      .on(
        "postgres_changes",
        {
          event: "UPDATE",
          schema: "public",
          table: "shopping_list_items",
          filter: `shopping_list_id=eq.${listId}`,
        },
        (payload) => {
          applyUpdate(payload.new as ShoppingListItem);
        },
      )
      .on(
        "postgres_changes",
        {
          event: "DELETE",
          schema: "public",
          table: "shopping_list_items",
        },
        (payload) => {
          const old = payload.old as { id?: string };
          if (!old.id) return;
          knownIds.current.delete(old.id);
          applyDelete(old.id);
        },
      )
      .subscribe((state) => {
        if (stopped) return;
        if (state === "SUBSCRIBED") {
          if (graceTimer !== null) {
            window.clearTimeout(graceTimer);
            graceTimer = null;
          }
          setStatus("live");
          setPolling("slow");
        } else if (
          state === "CHANNEL_ERROR" ||
          state === "TIMED_OUT" ||
          state === "CLOSED"
        ) {
          setPolling("fast");
        }
      });

    // If websockets are blocked, fall back to 5s polling after a short grace.
    graceTimer = window.setTimeout(() => {
      if (!stopped) setPolling("fast");
    }, CONNECT_GRACE_MS);

    const onVisibility = () => {
      if (document.visibilityState === "visible") void poll();
    };
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      stopped = true;
      if (pollTimer !== null) window.clearInterval(pollTimer);
      if (graceTimer !== null) window.clearTimeout(graceTimer);
      document.removeEventListener("visibilitychange", onVisibility);
      void supabase.removeChannel(channel);
    };
  }, [
    applyDelete,
    applyInsert,
    applyUpdate,
    listId,
    markFresh,
    supabase,
    userId,
  ]);

  // Close either sheet with Escape.
  useEffect(() => {
    if (!open && !checkoutOpen) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        setCheckoutOpen(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, checkoutOpen]);

  const handleAdd = async (formData: FormData) => {
    setError(null);
    const result = await addShoppingItem(formData);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    if (result.item) {
      knownIds.current.add(result.item.id);
      applyInsert(result.item, false);
    }
    setOpen(false);
  };

  const handleToggle = async (item: ShoppingListItem) => {
    const next = !item.is_completed;
    setError(null);
    applyUpdate({ ...item, is_completed: next });

    const formData = new FormData();
    formData.set("id", item.id);
    formData.set("completed", String(next));

    const result = await toggleShoppingItem(formData);
    if (!result.ok) {
      applyUpdate(item);
      setError(result.error);
    }
  };

  const handleDelete = async (item: ShoppingListItem) => {
    setError(null);
    applyDelete(item.id);
    knownIds.current.delete(item.id);

    const formData = new FormData();
    formData.set("id", item.id);

    const result = await deleteShoppingItem(formData);
    if (!result.ok) {
      knownIds.current.add(item.id);
      applyInsert(item, false);
      setError(result.error);
    }
  };

  const pending = items.filter((item) => !item.is_completed);
  const completed = items.filter((item) => item.is_completed);

  const checkoutTotal = completed.reduce((sum, item) => {
    const raw = prices[item.id]?.trim().replace(",", ".");
    const value = raw ? Number(raw) : 0;
    return sum + (Number.isFinite(value) ? value : 0);
  }, 0);

  const submitCheckout = async () => {
    setError(null);
    const payload = completed.map((item) => {
      const raw = prices[item.id]?.trim().replace(",", ".");
      const price =
        raw !== "" && Number.isFinite(Number(raw)) ? Number(raw) : null;
      return {
        id: item.id,
        quantity: Number(item.quantity),
        unit: item.unit,
        price,
      };
    });

    const result = await checkoutShoppingList(payload);
    if (!result.ok) {
      setCheckoutOpen(false); // the error banner sits behind the sheet
      setError(result.error);
      return;
    }

    completed.forEach((item) => {
      applyDelete(item.id);
      knownIds.current.delete(item.id);
    });
    setPrices({});
    setCheckoutOpen(false);
  };

  const statusLabel =
    status === "live"
      ? "Dikemas kini langsung"
      : status === "polling"
        ? "Menyegerak setiap 5s"
        : "Menyambung…";
  const statusDot =
    status === "live"
      ? "bg-success"
      : status === "polling"
        ? "bg-warning"
        : "bg-ink-3";

  return (
    <div className="space-y-6">
      <style>{`
        @keyframes senarai-enter {
          from {
            opacity: 0;
            transform: translateY(-8px);
            background-color: var(--color-accent-soft);
          }
          to {
            opacity: 1;
            transform: translateY(0);
            background-color: rgb(255 255 255);
          }
        }
        .senarai-enter {
          animation: senarai-enter 300ms var(--ease-soft) both;
        }
        @media (prefers-reduced-motion: reduce) {
          @keyframes senarai-enter {
            from { opacity: 0; }
            to { opacity: 1; }
          }
          .senarai-enter {
            animation-duration: 200ms;
          }
        }
      `}</style>

      <header className="space-y-2">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-[11px] font-semibold leading-[14px] text-ink-3">
              Dikongsi dengan keluarga
            </p>
            <h1 className="text-[22px] font-bold leading-[28px]">
              Senarai Belian
            </h1>
          </div>
          <span className="rounded-full border border-olive/20 bg-olive-light px-3 py-1 text-[13px] font-semibold tabular-nums text-ink">
            {pending.length} belum beli
          </span>
        </div>
        <p className="flex items-center gap-1.5 text-[11px] font-semibold text-ink-3">
          <span
            className={`h-1.5 w-1.5 rounded-full ${statusDot}`}
            aria-hidden
          />
          {statusLabel}
        </p>
      </header>

      {error ? (
        <div
          role="alert"
          className="flex items-start justify-between gap-2 rounded-md bg-danger-soft px-3 py-2 text-[13px] font-medium text-danger"
        >
          <span>{error}</span>
          <button
            type="button"
            onClick={() => setError(null)}
            aria-label="Tutup ralat"
            className="btn-press shrink-0"
          >
            <X size={16} aria-hidden />
          </button>
        </div>
      ) : null}

      {items.length === 0 ? (
        <div className="flex flex-col items-center gap-3 rounded-xl bg-white px-6 py-14 text-center shadow-card">
          <ClipboardList
            size={40}
            strokeWidth={1.75}
            className="text-ink-3"
            aria-hidden
          />
          <div>
            <p className="text-[15px] font-semibold">Senarai masih kosong</p>
            <p className="mt-1 text-[13px] font-medium text-ink-3">
              Tambah barang, atau tambah bahan dari cadangan resepi.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setOpen(true)}
            className="btn-press rounded-full bg-accent px-5 py-3 text-[13px] font-semibold text-white"
          >
            Tambah barang pertama
          </button>
        </div>
      ) : (
        <>
          <section className="space-y-2">
            <h2 className="flex items-center justify-between text-[15px] font-semibold">
              Belum beli
              <span className="text-[13px] font-medium tabular-nums text-ink-3">
                {pending.length}
              </span>
            </h2>
            {pending.length === 0 ? (
              <p className="rounded-md bg-white px-3 py-6 text-center text-[13px] font-medium text-ink-3 shadow-soft">
                Semua barang dah dibeli.
              </p>
            ) : (
              <ul className="space-y-2">
                {pending.map((item) => (
                  <ItemRow
                    key={item.id}
                    item={item}
                    fresh={Boolean(fresh[item.id])}
                    onToggle={handleToggle}
                    onDelete={handleDelete}
                  />
                ))}
              </ul>
            )}
          </section>

          {completed.length > 0 ? (
            <section className="space-y-2">
              <h2 className="flex items-center justify-between text-[15px] font-semibold">
                Dah beli
                <span className="text-[13px] font-medium tabular-nums text-ink-3">
                  {completed.length}
                </span>
              </h2>
              <ul className="space-y-2">
                {completed.map((item) => (
                  <ItemRow
                    key={item.id}
                    item={item}
                    fresh={Boolean(fresh[item.id])}
                    onToggle={handleToggle}
                    onDelete={handleDelete}
                  />
                ))}
              </ul>
              <button
                type="button"
                onClick={() => setCheckoutOpen(true)}
                className="btn-press flex h-12 w-full items-center justify-center gap-2 rounded-full bg-ink text-[15px] font-semibold text-white"
              >
                <ShoppingCart size={18} aria-hidden />
                Masuk Inventori ({completed.length})
              </button>
            </section>
          ) : null}
        </>
      )}

      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label="Tambah barang ke senarai"
        className="btn-press fixed bottom-[calc(104px+env(safe-area-inset-bottom))] right-[max(1.25rem,calc(50%-260px))] z-20 flex h-14 w-14 items-center justify-center rounded-full bg-accent text-white shadow-float"
      >
        <Plus size={24} aria-hidden />
      </button>

      {open ? (
        <div
          className="fixed inset-0 z-30 flex items-end justify-center bg-ink/35 lg:items-center"
          onClick={() => setOpen(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="tambah-barang-title"
            className="w-full max-w-[560px] rounded-t-xl bg-white p-5 pb-[calc(20px+env(safe-area-inset-bottom))] lg:rounded-xl lg:pb-5"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="mx-auto mb-4 h-1 w-9 rounded-full bg-line lg:hidden" />
            <div className="mb-4 flex items-center justify-between">
              <h2
                id="tambah-barang-title"
                className="text-[18px] font-semibold leading-[24px]"
              >
                Tambah barang
              </h2>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Tutup"
                className="btn-press flex h-9 w-9 items-center justify-center rounded-full bg-surface text-ink-2"
              >
                <X size={18} aria-hidden />
              </button>
            </div>

            <form action={handleAdd} className="space-y-3">
              <label className="block">
                <span className="mb-1 block text-[13px] font-medium text-ink-2">
                  Nama barang
                </span>
                <input
                  name="name"
                  required
                  placeholder="cth. santan"
                  className="h-12 w-full rounded-md bg-surface px-4 text-[15px] font-medium outline-none focus:ring-2 focus:ring-accent"
                />
              </label>
              <div className="flex gap-3">
                <label className="w-28">
                  <span className="mb-1 block text-[13px] font-medium text-ink-2">
                    Kuantiti
                  </span>
                  <input
                    name="quantity"
                    type="number"
                    min="0.1"
                    step="any"
                    defaultValue={1}
                    className="h-12 w-full rounded-md bg-surface px-4 text-[15px] font-medium tabular-nums outline-none focus:ring-2 focus:ring-accent"
                  />
                </label>
                <label className="flex-1">
                  <span className="mb-1 block text-[13px] font-medium text-ink-2">
                    Unit
                  </span>
                  <input
                    name="unit"
                    placeholder="kg, bungkus…"
                    className="h-12 w-full rounded-md bg-surface px-4 text-[15px] font-medium outline-none focus:ring-2 focus:ring-accent"
                  />
                </label>
              </div>
              <AddSubmitButton />
            </form>
          </div>
        </div>
      ) : null}

      {checkoutOpen ? (
        <div
          className="fixed inset-0 z-30 flex items-end justify-center bg-ink/35 lg:items-center"
          onClick={() => setCheckoutOpen(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="checkout-title"
            className="w-full max-w-[560px] rounded-t-xl bg-white p-5 pb-[calc(20px+env(safe-area-inset-bottom))] lg:rounded-xl lg:pb-5"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="mx-auto mb-4 h-1 w-9 rounded-full bg-line lg:hidden" />
            <div className="mb-4 flex items-center justify-between">
              <h2
                id="checkout-title"
                className="text-[18px] font-semibold leading-[24px]"
              >
                Checkout
              </h2>
              <button
                type="button"
                onClick={() => setCheckoutOpen(false)}
                aria-label="Tutup"
                className="btn-press flex h-9 w-9 items-center justify-center rounded-full bg-surface text-ink-2"
              >
                <X size={18} aria-hidden />
              </button>
            </div>

            <form action={submitCheckout}>
              <div className="max-h-[42dvh] space-y-4 overflow-y-auto pb-1">
                {completed.map((item) => (
                  <div key={item.id} className="space-y-1.5">
                    <div className="flex items-center justify-between gap-3">
                      <p className="truncate text-[13px] font-bold capitalize">
                        {item.name}
                      </p>
                      <p className="shrink-0 text-[12px] font-medium text-ink-3">
                        {quantityLabel(item)}
                      </p>
                    </div>
                    <input
                      type="text"
                      inputMode="decimal"
                      value={prices[item.id] ?? ""}
                      onChange={(event) =>
                        setPrices((prev) => ({
                          ...prev,
                          [item.id]: event.target.value,
                        }))
                      }
                      placeholder="Harga (RM) — pilihan"
                      className="h-11 w-full rounded-md bg-surface px-4 text-[15px] font-medium tabular-nums outline-none focus:ring-2 focus:ring-accent"
                    />
                  </div>
                ))}
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-line pt-4">
                <p className="text-[15px] font-semibold">Jumlah</p>
                <p className="text-[18px] font-extrabold tabular-nums">
                  RM{checkoutTotal.toFixed(2)}
                </p>
              </div>

              <CheckoutSubmitButton count={completed.length} />
            </form>
          </div>
        </div>
      ) : null}
    </div>
  );
}
