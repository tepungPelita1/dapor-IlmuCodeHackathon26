"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { CATEGORIES } from "@/lib/categories";
import { categorize, sameFood } from "@/lib/food-art";
import type { ShoppingListItem } from "@/lib/types";
import AppShell from "../components/AppShell";
import Button, { buttonClass } from "../components/ui/Button";
import EmptyState from "../components/ui/EmptyState";
import PageHeader from "../components/ui/PageHeader";
import AddItemBar from "./AddItemBar";
import CheckoutSheet from "./CheckoutSheet";
import EditItemSheet from "./EditItemSheet";
import ItemRow from "./ItemRow";
import type { NewItem } from "./parse-item";
import { useShoppingList, type SyncStatus } from "./use-shopping-list";

const STATUS: Record<SyncStatus, { label: string; dot: string }> = {
  live: { label: "Langsung", dot: "bg-success" },
  syncing: { label: "Menyegerak", dot: "bg-accent" },
  offline: { label: "Terputus", dot: "bg-danger" },
};

export default function SenaraiClient({
  listId,
  initialItems,
  viewerId,
  names,
  lowStock,
}: {
  listId: string;
  initialItems: ShoppingListItem[];
  viewerId: string;
  /** user_id → display name; the viewer is "Anda". */
  names: Record<string, string>;
  lowStock: NewItem[];
}) {
  const list = useShoppingList(listId, initialItems, viewerId);
  const [editId, setEditId] = useState<string | null>(null);
  const [checkoutOpen, setCheckoutOpen] = useState(false);

  // The page stays mounted when the user navigates away; sheets should not.
  useEffect(
    () => () => {
      setEditId(null);
      setCheckoutOpen(false);
    },
    []
  );

  // a row that was just ticked stays put until it has folded away
  const pending = list.items.filter(
    (i) => !i.is_completed || list.leaving.has(i.id)
  );
  const bought = list.items.filter(
    (i) => i.is_completed && !list.leaving.has(i.id)
  );
  const left = list.items.filter((i) => !i.is_completed).length;
  // when a draft will merge into an existing row, that row is the feedback
  const drafts = list.drafts.filter(
    (d) =>
      !pending.some(
        (i) =>
          i.name === d.name &&
          (i.unit ?? "").toLowerCase() === (d.unit ?? "").toLowerCase()
      )
  );
  const groups = CATEGORIES.map((category) => ({
    category,
    items: pending.filter((i) => categorize(i.name) === category.slug),
    drafts: drafts.filter((d) => categorize(d.name) === category.slug),
  })).filter((g) => g.items.length + g.drafts.length > 0);

  const suggestions = lowStock.filter(
    (low) =>
      !list.items.some((i) => sameFood(i.name, low.name)) &&
      !list.drafts.some((d) => sameFood(d.name, low.name))
  );
  const isEmpty = list.items.length + list.drafts.length === 0;
  const editing = list.items.find((i) => i.id === editId) ?? null;
  const status = STATUS[list.status];

  const by = (userId: string | null) =>
    userId && names[userId] ? `oleh ${names[userId]}` : undefined;

  const boughtPanel = (
    <section aria-labelledby="dah-beli" className="xl:sticky xl:top-10">
      {bought.length > 0 ? (
        <>
          <h2 id="dah-beli" className="text-[20px] leading-6 font-bold">
            Dah beli
          </h2>
          <ul className="mt-3">
            {bought.map((item) => (
              <ItemRow
                key={item.id}
                name={item.name}
                quantity={item.quantity}
                unit={item.unit}
                bought
                by={by(item.completed_by)}
                onToggle={() => list.toggle(item.id, false)}
                onMore={() => setEditId(item.id)}
              />
            ))}
          </ul>
          {/* docked on top of the bottom nav */}
          <div className="sticky bottom-[calc(64px+env(safe-area-inset-bottom))] -mx-5 bg-white px-5 py-3 lg:bottom-0 lg:mx-0 lg:px-0 xl:static">
            <Button onClick={() => setCheckoutOpen(true)} className="w-full">
              Susun atas rak ({bought.length})
            </Button>
          </div>
        </>
      ) : (
        <div className="hidden border-t-[3px] border-accent pt-5 xl:block">
          <h2 id="dah-beli" className="text-[20px] leading-6 font-bold">
            Dah beli
          </h2>
          <p className="mt-1.5 text-[16px] leading-[23px] text-ink-2">
            Barang yang ditanda akan berkumpul di sini, sedia untuk
            disusun atas rak.
          </p>
        </div>
      )}
    </section>
  );

  return (
    <AppShell aside={boughtPanel}>
      <PageHeader
        title="Nak beli"
        subtitle={
          isEmpty
            ? "Dikongsi seisi dapur"
            : left > 0
              ? `${left} barang belum beli`
              : "Semua dah dibeli"
        }
      >
        <p
          role="status"
          className="flex items-center gap-1.5 text-[14px] font-medium text-ink-2"
        >
          <span aria-hidden className={`size-2 rounded-full ${status.dot}`} />
          {status.label}
        </p>
      </PageHeader>

      <AddItemBar suggestions={suggestions} onAdd={list.add} />

      {isEmpty ? (
        <EmptyState
          art="/food/basket.png"
          title="Senarai masih kosong"
          body="Tulis barang pertama di atas, atau ambil bahan daripada resepi."
        >
          <Link href="/resepi" className={buttonClass("secondary")}>
            Cari resepi
          </Link>
        </EmptyState>
      ) : groups.length === 0 ? (
        <EmptyState
          art="/food/party-popper.png"
          title="Semua dah dibeli"
          body="Tinggal susun barang atas rak."
        />
      ) : (
        // a paper held to the fridge door by a magnet
        <div className="relative -mx-5 mt-6 bg-accent px-3 pt-9 pb-7 lg:mx-0 lg:rounded-lg lg:px-10 lg:pt-12 lg:pb-10">
          <span
            aria-hidden
            className="absolute top-5 left-1/2 z-[1] size-8 -translate-x-1/2 rounded-full bg-danger shadow-float lg:top-8"
          />
          <div className="rounded-[3px] bg-white px-3 pt-5 pb-6 lg:px-7">
            {groups.map(({ category, items, drafts: adding }) => (
              <section key={category.slug} aria-labelledby={`k-${category.slug}`}>
                <h2
                  id={`k-${category.slug}`}
                  className="pt-4 text-[15px] leading-5 font-bold text-ink-2"
                >
                  {category.label}
                </h2>
                <ul>
                  {items.map((item) => (
                    <ItemRow
                      key={item.id}
                      id={`barang-${item.id}`}
                      name={item.name}
                      quantity={item.quantity}
                      unit={item.unit}
                      bought={item.is_completed}
                      by={item.added_by === viewerId ? undefined : by(item.added_by)}
                      fromRecipe={item.source === "recipe"}
                      fresh={list.fresh.has(item.id)}
                      leaving={item.is_completed}
                      onToggle={() => list.toggle(item.id, !item.is_completed)}
                      onMore={() => setEditId(item.id)}
                    />
                  ))}
                  {adding.map((draft) => (
                    <ItemRow key={draft.id} {...draft} saving />
                  ))}
                </ul>
              </section>
            ))}
          </div>
        </div>
      )}

      <EditItemSheet
        item={editing}
        addedBy={editing?.added_by ? names[editing.added_by] : undefined}
        onSave={(input) => list.update(editId!, input)}
        onDelete={() => {
          if (editing) void list.remove(editing);
          setEditId(null);
        }}
        onClose={() => setEditId(null)}
      />
      <CheckoutSheet
        open={checkoutOpen}
        onClose={() => setCheckoutOpen(false)}
        bought={bought}
        onCheckout={list.checkout}
      />
    </AppShell>
  );
}
