"use client";

import { useEffect, useState } from "react";
import { Plus, Search, X } from "lucide-react";
import Shelf, { byPlace } from "../pantry/Shelf";
import Button from "../ui/Button";
import EmptyState from "../ui/EmptyState";
import { inputClass } from "../ui/Field";
import PageHeader from "../ui/PageHeader";
import Sheet from "../ui/Sheet";
import { normalizeItemName, type Item } from "@/lib/types";
import AddItemButton from "./AddItemButton";
import AddToListButton from "./AddToListButton";
import ItemSheet from "./ItemSheet";
import { capitalizeFirst, lowStock, pantrySummary } from "./pantry";
import { useInventoryFilter } from "./useInventoryFilter";
import { useQuantities } from "./useQuantities";
import { useRefreshOnReturn } from "./useRefreshOnReturn";

export default function InventoryView({
  kitchen,
  items: savedItems,
  listNames,
}: {
  kitchen: string;
  /** Sorted by name. */
  items: Item[];
  /** Normalized names of unbought shopping list items. */
  listNames: string[];
}) {
  const { items, setQuantity, drop } = useQuantities(savedItems);
  const { query, setQuery, category, shown, clear } = useInventoryFilter(items);
  const [openId, setOpenId] = useState<string | null>(null);
  useRefreshOnReturn();

  // the page stays mounted when the user navigates away; the sheet should not
  useEffect(() => () => setOpenId(null), []);

  const names = new Set(listNames);
  const inList = (item: Item) => names.has(normalizeItemName(item.name));
  const toBuy = lowStock(items).filter((item) => !inList(item));
  const open = items.find((item) => item.id === openId);

  return (
    <>
      <p className="text-[15px] leading-[22px] font-semibold text-ink-2">{kitchen}</p>
      <PageHeader title={pantrySummary(items)} />
      {toBuy.length > 0 ? (
        <AddToListButton items={toBuy} size="sm" className="mt-4">
          Masukkan {toBuy.length} barang ke senarai
        </AddToListButton>
      ) : null}

      <div className="mt-6 flex items-center gap-3">
        <div className="relative min-w-0 flex-1">
          <Search
            size={20}
            className="pointer-events-none absolute top-3.5 left-4 text-ink-3"
            aria-hidden
          />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Cari barang"
            aria-label="Cari barang di dapur"
            enterKeyHint="search"
            autoComplete="off"
            className={`${inputClass} pr-12 pl-12`}
          />
          {query ? (
            <button
              type="button"
              onClick={() => setQuery("")}
              aria-label="Kosongkan carian"
              className="btn-press absolute top-0.5 right-0.5 flex size-11 items-center justify-center rounded-md text-ink-2"
            >
              <X size={18} aria-hidden />
            </button>
          ) : null}
        </div>
        <AddItemButton size="sm">
          <Plus size={18} aria-hidden />
          Tambah
        </AddItemButton>
      </div>

      {category ? (
        <p className="mt-3 flex min-h-11 items-center gap-1 text-[15px] text-ink-2">
          Hanya {category.label.toLowerCase()}.
          <Button variant="ghost" size="sm" onClick={clear}>
            Tunjuk semua
          </Button>
        </p>
      ) : null}

      {shown.length > 0 ? (
        <div className="mt-7 space-y-8">
          {byPlace(shown).map((place) => (
            <Shelf
              key={place.label}
              label={place.label}
              items={place.items}
              onOpen={(item) => setOpenId(item.id)}
            />
          ))}
        </div>
      ) : (
        <EmptyState
          art="/food/basket.png"
          title={query.trim() ? "Barang tak dijumpai" : "Belum ada barang di sini"}
          body={
            query.trim()
              ? `Tiada “${query.trim()}” ${category ? "dalam kategori ini" : "di dapur anda"}.`
              : "Barang akan muncul bila anda tambah atau imbas resit."
          }
        >
          <Button variant="secondary" onClick={clear}>
            Tunjuk semua barang
          </Button>
        </EmptyState>
      )}

      <Sheet
        open={open !== undefined}
        onClose={() => setOpenId(null)}
        title={open ? capitalizeFirst(open.name) : ""}
      >
        {open ? (
          <ItemSheet
            item={open}
            inList={inList(open)}
            onQuantity={(quantity) => setQuantity(open.id, quantity)}
            onDeleted={() => {
              drop(open.id);
              setOpenId(null);
            }}
            onClose={() => setOpenId(null)}
          />
        ) : null}
      </Sheet>
    </>
  );
}
