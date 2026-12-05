// Inventori penuh — semua barang dapur (dah pindah dari halaman utama;
// halaman utama sekarang dashboard ringkasan).
import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { requireHousehold } from "@/lib/household";
import { deleteItem, updateItemQuantity } from "@/lib/inventory-actions";
import { CATEGORIES, categorize } from "@/lib/categories";
import AddItemForm from "../components/AddItemForm";
import AppShell from "../components/AppShell";
import type { Item } from "@/lib/types";

// this page always reads the auth session and inventory — dynamic by nature
export const instant = false;

export default async function InventoriPage() {
  const household = await requireHousehold();
  const supabase = await createClient();

  const { data: items } = await supabase
    .from("items")
    .select("*")
    .eq("household_id", household.id)
    .order("name");

  const list = (items ?? []) as Item[];

  return (
    <AppShell>
      <div className="space-y-7">
        <header className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link
              href="/"
              aria-label="Kembali ke Utama"
              className="btn-press flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-white shadow-soft"
            >
              <ChevronLeft size={22} strokeWidth={2} className="text-ink" />
            </Link>
            <div>
              <p className="text-[11px] font-semibold leading-[14px] text-ink-3">
                {household.name}
              </p>
              <h1 className="text-[22px] font-bold leading-[28px]">
                Inventori
              </h1>
            </div>
          </div>
          <div className="rounded-sm bg-surface px-3 py-2 text-right">
            <p className="text-[11px] font-semibold leading-[14px] text-ink-3">
              Kod jemputan
            </p>
            <p className="font-mono text-sm font-bold tracking-widest text-accent">
              {household.invite_code}
            </p>
          </div>
        </header>

        <AddItemForm />

        {list.length === 0 ? (
          <div className="py-16 text-center">
            <p className="text-[15px] font-medium text-ink-2">
              Dapur masih kosong
            </p>
            <p className="mt-1 text-[13px] font-medium text-ink-3">
              Imbas resit pertama anda, atau tambah barang manual.
            </p>
          </div>
        ) : (
          <>
            <section>
              <div className="mb-3 flex items-center justify-between">
                <h2 className="text-[15px] font-semibold text-ink">Kategori</h2>
              </div>
              <div className="-mx-5 flex gap-3 overflow-x-auto px-5 pb-1">
                {CATEGORIES.map((cat) => (
                  <div
                    key={cat.slug}
                    className={`flex h-24 w-[108px] shrink-0 flex-col justify-between rounded-lg p-3 ${cat.tile}`}
                  >
                    <span
                      className={`text-2xl leading-none ${cat.ink}`}
                      aria-hidden
                    >
                      {cat.emoji}
                    </span>
                    <span
                      className={`text-[13px] font-semibold leading-[18px] ${cat.ink}`}
                    >
                      {cat.label}
                    </span>
                  </div>
                ))}
              </div>
            </section>

            <section>
              <div className="mb-3 flex items-center justify-between">
                <h2 className="text-[15px] font-semibold text-ink">
                  Semua barang
                </h2>
                <span className="text-[13px] font-medium text-ink-3">
                  {list.length} barang
                </span>
              </div>
              <ul className="grid grid-cols-2 gap-3">
                {list.map((item) => (
                  <li
                    key={item.id}
                    className="flex flex-col rounded-lg bg-white p-3.5 shadow-card"
                  >
                    <span className="mb-2 text-3xl leading-none" aria-hidden>
                      {CATEGORIES.find((c) => c.slug === categorize(item.name))
                        ?.emoji ?? "🧺"}
                    </span>
                    <p className="truncate text-[15px] font-semibold capitalize">
                      {item.name}
                    </p>
                    <p className="text-[13px] font-medium leading-[18px] text-ink-3">
                      {item.quantity} {item.unit ?? "unit"}
                      {item.price != null
                        ? ` · RM${item.price.toFixed(2)}`
                        : ""}
                    </p>
                    <div className="mt-3 flex items-center justify-between">
                      <form
                        action={updateItemQuantity}
                        className="flex items-center gap-1 rounded-full bg-surface p-0.5"
                      >
                        <input type="hidden" name="id" value={item.id} />
                        <input
                          type="hidden"
                          name="quantity"
                          value={Math.max(item.quantity - 1, 0)}
                        />
                        <button
                          type="submit"
                          aria-label="Kurangkan"
                          className="btn-press flex h-7 w-7 items-center justify-center rounded-full text-sm font-bold text-ink-2"
                        >
                          −
                        </button>
                        <span className="min-w-8 text-center text-sm font-semibold tabular-nums">
                          {item.quantity}
                        </span>
                        <span className="h-7" />
                      </form>
                      <form action={updateItemQuantity}>
                        <input type="hidden" name="id" value={item.id} />
                        <input
                          type="hidden"
                          name="quantity"
                          value={item.quantity + 1}
                        />
                        <button
                          type="submit"
                          aria-label="Tambah"
                          className="btn-press flex h-8 w-8 items-center justify-center rounded-full bg-surface text-base font-bold text-ink"
                        >
                          +
                        </button>
                      </form>
                      <form action={deleteItem}>
                        <input type="hidden" name="id" value={item.id} />
                        <button
                          type="submit"
                          aria-label="Padam"
                          className="btn-press flex h-8 w-8 items-center justify-center rounded-full text-ink-3 hover:text-danger"
                        >
                          ✕
                        </button>
                      </form>
                    </div>
                  </li>
                ))}
              </ul>
            </section>
          </>
        )}
      </div>
    </AppShell>
  );
}
