"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { formatDay, formatQty, formatRM } from "@/lib/format";
import type { Purchase } from "@/lib/types";
import Button from "../components/ui/Button";
import { FoodArt, FoodTile } from "../components/ui/Food";

const SOURCE: Record<Purchase["source"], { label: string; art: string }> = {
  receipt: { label: "Imbas resit", art: "/food/receipt.png" },
  checkout: { label: "Senarai belian", art: "/food/shopping-cart.png" },
  manual: { label: "Tambah sendiri", art: "/food/basket.png" },
};

export type HistoryEntry = Pick<
  Purchase,
  "id" | "source" | "total" | "item_count" | "items" | "created_at"
> & { by: string | null };

const FIRST = 6;

export default function History({ purchases }: { purchases: HistoryEntry[] }) {
  const [all, setAll] = useState(false);
  const shown = all ? purchases : purchases.slice(0, FIRST);

  return (
    <>
      <ul className="mt-3 space-y-2">
        {shown.map((purchase) => (
          <li key={purchase.id}>
            <Trip purchase={purchase} />
          </li>
        ))}
      </ul>
      {purchases.length > shown.length ? (
        <Button
          variant="ghost"
          size="sm"
          onClick={() => setAll(true)}
          className="mt-2 w-full"
        >
          Tunjuk {purchases.length - shown.length} lagi
        </Button>
      ) : null}
    </>
  );
}

function Trip({ purchase }: { purchase: HistoryEntry }) {
  const { label, art } = SOURCE[purchase.source];
  const total = Number(purchase.total);
  const meta = [
    formatDay(purchase.created_at),
    `${purchase.item_count} barang`,
    purchase.by,
  ].filter(Boolean);

  return (
    <details className="group rounded-md bg-surface">
      <summary className="flex min-h-16 list-none items-center gap-3 rounded-md px-3 py-2.5 [&::-webkit-details-marker]:hidden">
        <FoodArt src={art} size={40} />
        <span className="min-w-0 flex-1">
          <span className="block truncate text-[15px] leading-[22px] font-semibold">
            {label}
          </span>
          <span className="block text-[13px] leading-[18px] text-ink-2 tabular-nums">
            {meta.join(" · ")}
          </span>
        </span>
        <span className="text-[15px] font-bold tabular-nums">
          {total > 0 ? (
            formatRM(total)
          ) : (
            <span className="text-[13px] font-medium text-ink-3">
              Tiada harga
            </span>
          )}
        </span>
        <ChevronDown
          size={18}
          aria-hidden
          className="shrink-0 text-ink-3 transition-transform group-open:rotate-180"
        />
      </summary>
      <ul className="space-y-2 px-3 pt-1 pb-4">
        {purchase.items.map((item, i) => (
          <li key={i} className="flex items-center gap-3 text-[15px]">
            <FoodTile name={item.name} size={36} />
            <span className="min-w-0 flex-1 font-medium wrap-anywhere first-letter:uppercase">
              {item.name}
            </span>
            <span className="text-[13px] text-ink-2 tabular-nums">
              {formatQty(item.quantity, item.unit)}
            </span>
            <span className="w-20 text-right font-semibold tabular-nums">
              {item.price === null ? (
                <span className="text-[13px] font-medium text-ink-3">
                  Tiada harga
                </span>
              ) : (
                formatRM(Number(item.price))
              )}
            </span>
          </li>
        ))}
      </ul>
    </details>
  );
}
