"use client";

import { useMemo, useState } from "react";
import { Search, SlidersHorizontal, X } from "lucide-react";
import { deleteItem, updateItemQuantity } from "@/lib/inventory-actions";
import { CATEGORIES, categorize } from "@/lib/categories";
import type { Item } from "@/lib/types";

// Grid inventori dengan carian + tapis kategori (gaya templat grocery app):
// bar carian pil, chip kategori boleh skrol, kad produk dengan tile pastel
// ilustrasi, harga tebal dan stepper kuantiti boleh edit.

type Chip = { slug: string | null; emoji: string; label: string };

const CHIPS: Chip[] = [
  { slug: null, emoji: "🧺", label: "Semua" },
  ...CATEGORIES.map((c) => ({
    slug: c.slug,
    emoji: c.emoji,
    label: c.label,
  })),
];

function ItemCard({ item }: { item: Item }) {
  // draft = kuantiti yang sedang diedit; null bila tiada suntingan
  const [draft, setDraft] = useState<number | null>(null);
  // teks mentah semasa menaip ("", "1.") — hanya disimpan bila sah
  const [text, setText] = useState<string | null>(null);
  const qty = draft ?? item.quantity;

  // clear the draft once the server value catches up with it
  if (draft !== null && draft === item.quantity) setDraft(null);

  const apply = async (next: number) => {
    const clamped = Math.max(next, 0);
    setDraft(clamped);
    const formData = new FormData();
    formData.set("id", item.id);
    formData.set("quantity", String(clamped));
    await updateItemQuantity(formData);
  };

  const commit = () => {
    const next = Number(text);
    // empty or zero restores the old value; removing goes through ✕ or −
    if (text !== null && next > 0 && next !== item.quantity) void apply(next);
    setText(null);
  };

  return (
    <li className="relative flex flex-col rounded-lg bg-white p-3 shadow-card">
      <form action={deleteItem} className="absolute right-1.5 top-1.5">
        <input type="hidden" name="id" value={item.id} />
        <button
          type="submit"
          aria-label={`Padam ${item.name}`}
          className="btn-press flex h-7 w-7 items-center justify-center rounded-full text-ink-3 hover:text-danger"
        >
          ✕
        </button>
      </form>

      <div
        className={`mb-2 flex h-16 items-center justify-center rounded-xl ${
          CATEGORIES.find((c) => c.slug === categorize(item.name))?.tile ??
          "bg-surface"
        }`}
      >
        <span className="text-3xl leading-none" aria-hidden>
          {CATEGORIES.find((c) => c.slug === categorize(item.name))?.emoji ??
            "🧺"}
        </span>
      </div>

      <p className="truncate pr-6 text-[15px] font-bold capitalize">
        {item.name}
      </p>
      <p className="text-[12px] font-medium leading-[16px] text-ink-3">
        {item.unit ?? "unit"}
      </p>

      <div className="mt-2">
        <p className="text-[15px] font-extrabold">
          {item.price != null ? `RM${(item.price * qty).toFixed(2)}` : "—"}
        </p>
        <div className="mt-2 flex items-center justify-between rounded-full bg-surface p-1">
          <button
            type="button"
            onClick={() => void apply(qty - 1)}
            aria-label={`Kurangkan ${item.name}`}
            className="btn-press flex h-8 w-8 items-center justify-center rounded-full bg-white text-base font-bold text-ink shadow-soft"
          >
            −
          </button>
          <input
            type="text"
            inputMode="decimal"
            value={text ?? qty}
            onChange={(event) => {
              const raw = event.target.value.replace(",", ".");
              if (/^\d*\.?\d*$/.test(raw)) setText(raw);
            }}
            onBlur={commit}
            onKeyDown={(event) => {
              if (event.key === "Enter")
                (event.target as HTMLInputElement).blur();
            }}
            aria-label={`Kuantiti ${item.name}`}
            className="h-8 min-w-0 flex-1 bg-transparent text-center text-sm font-bold tabular-nums outline-none"
          />
          <button
            type="button"
            onClick={() => void apply(qty + 1)}
            aria-label={`Tambah kuantiti ${item.name}`}
            className="btn-press flex h-8 w-8 items-center justify-center rounded-full bg-ink text-base font-bold text-white"
          >
            +
          </button>
        </div>
      </div>
    </li>
  );
}

export default function InventoryGrid({ items }: { items: Item[] }) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<string | null>(null);
  const [showFilters, setShowFilters] = useState(true);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter((item) => {
      if (q && !item.name.toLowerCase().includes(q)) return false;
      if (category && categorize(item.name) !== category) return false;
      return true;
    });
  }, [items, query, category]);

  return (
    <div className="space-y-4">
      {/* bar carian + butang tapis */}
      <div className="flex items-center gap-2">
        <div className="flex h-12 flex-1 items-center gap-2 rounded-full bg-surface px-4">
          <Search size={18} className="shrink-0 text-ink-3" aria-hidden />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Cari barang di dapur…"
            className="w-full bg-transparent text-[15px] outline-none placeholder:text-ink-3"
          />
          {query ? (
            <button
              type="button"
              onClick={() => setQuery("")}
              aria-label="Kosongkan carian"
              className="btn-press shrink-0 text-ink-3"
            >
              <X size={16} aria-hidden />
            </button>
          ) : null}
        </div>
        <button
          type="button"
          onClick={() => setShowFilters((v) => !v)}
          aria-label="Tapis kategori"
          aria-pressed={showFilters}
          className={`btn-press flex h-12 w-12 shrink-0 items-center justify-center rounded-full ${
            showFilters ? "bg-ink text-white" : "bg-surface text-ink"
          }`}
        >
          <SlidersHorizontal size={18} aria-hidden />
        </button>
      </div>

      {/* chip kategori */}
      {showFilters ? (
        <div className="no-scrollbar -mx-5 flex gap-2 overflow-x-auto px-5">
          {CHIPS.map((chip) => {
            const active = category === chip.slug;
            return (
              <button
                key={chip.label}
                type="button"
                onClick={() => setCategory(chip.slug)}
                className={`btn-press flex shrink-0 items-center gap-1.5 rounded-full px-3.5 py-2 text-[13px] font-semibold ${
                  active
                    ? "bg-ink text-white"
                    : "bg-white text-ink-2 shadow-soft"
                }`}
              >
                <span aria-hidden>{chip.emoji}</span>
                {chip.label}
              </button>
            );
          })}
        </div>
      ) : null}

      {filtered.length === 0 ? (
        <div className="rounded-xl bg-white px-4 py-10 text-center shadow-card">
          <p className="text-[15px] font-semibold">Tiada barang jumpa</p>
          <p className="mt-1 text-[13px] font-medium text-ink-3">
            Cuba kata kunci atau kategori lain.
          </p>
        </div>
      ) : (
        <ul className="grid grid-cols-2 gap-3">
          {filtered.map((item) => (
            <ItemCard key={item.id} item={item} />
          ))}
        </ul>
      )}
    </div>
  );
}
