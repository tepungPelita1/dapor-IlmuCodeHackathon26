"use client";

import { useState } from "react";
import { formatQty, formatRM } from "@/lib/format";
import type { ActionResult, ShoppingListItem } from "@/lib/types";
import Button from "../components/ui/Button";
import { inputClass } from "../components/ui/Field";
import { FoodTile } from "../components/ui/Food";
import Sheet from "../components/ui/Sheet";
import { useToast } from "../components/ui/Toast";
import { sentence } from "./parse-item";

const PRICE = /^\d{0,6}(?:[.,]\d{0,2})?$/;

function toPrice(text: string | undefined): number | null {
  const value = Number.parseFloat((text ?? "").replace(",", "."));
  return Number.isFinite(value) ? value : null;
}

/** Optional prices, then everything bought goes into the pantry at once. */
export default function CheckoutSheet({
  open,
  onClose,
  bought,
  onCheckout,
}: {
  open: boolean;
  onClose: () => void;
  bought: ShoppingListItem[];
  onCheckout: (
    entries: { id: string; price: number | null }[]
  ) => Promise<ActionResult<number>>;
}) {
  const toast = useToast();
  // kept outside the Sheet, so closing it by accident loses nothing
  const [prices, setPrices] = useState<Record<string, string>>({});
  // what is being sent: the live list may already shrink while we wait
  const [sending, setSending] = useState<ShoppingListItem[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  const items = sending ?? bought;
  const total = items.reduce((sum, i) => sum + (toPrice(prices[i.id]) ?? 0), 0);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setSending(bought);
    setError(null);
    const result = await onCheckout(
      bought.map(({ id }) => ({ id, price: toPrice(prices[id]) }))
    );
    setSending(null);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    setPrices({});
    onClose();

    const moved = result.data;
    const missed = bought.length - moved;
    if (missed <= 0) toast(`${moved} barang dah tersusun atas rak`);
    else if (moved === 0) toast("Tiada yang disusun. Ahli lain dah ubah senarai ini.");
    else toast(`${moved} barang dah tersusun atas rak. ${missed} lagi dah diubah ahli lain`);
  };

  return (
    <Sheet open={open} onClose={onClose} title="Susun atas rak">
      {items.length === 0 ? (
        <>
          <p className="text-[16px] leading-[23px] text-ink-2">
            Semua barang yang dibeli dah tersusun atas rak.
          </p>
          <Button variant="secondary" onClick={onClose} className="mt-5 w-full">
            Tutup
          </Button>
        </>
      ) : (
        <form onSubmit={submit}>
          <p className="text-[16px] leading-[23px] text-ink-2">
            Tulis jumlah bayaran setiap barang kalau nak simpan harga. Boleh
            dibiarkan kosong.
          </p>
          <ul className="mt-4 space-y-3">
            {items.map((item) => (
              <li key={item.id} className="flex items-center gap-3">
                <FoodTile name={item.name} />
                <div className="min-w-0 flex-1">
                  <p className="line-clamp-2 text-[17px] leading-[21px] font-semibold break-words">
                    {sentence(item.name)}
                  </p>
                  <p className="text-[14px] leading-[18px] text-ink-2 tabular-nums">
                    {formatQty(item.quantity, item.unit)}
                  </p>
                </div>
                <label className="relative w-32 shrink-0">
                  <span
                    aria-hidden
                    className="absolute inset-y-0 left-4 flex items-center text-[15px] font-medium text-ink-2"
                  >
                    RM
                  </span>
                  <input
                    inputMode="decimal"
                    autoComplete="off"
                    aria-label={`Harga ${item.name} dalam ringgit`}
                    placeholder="0.00"
                    value={prices[item.id] ?? ""}
                    onChange={(event) => {
                      const text = event.target.value.trim();
                      if (PRICE.test(text)) {
                        setPrices((prev) => ({ ...prev, [item.id]: text }));
                      }
                    }}
                    className={`${inputClass} pl-12 text-right tabular-nums`}
                  />
                </label>
              </li>
            ))}
          </ul>

          <div className="sticky bottom-0 mt-3 bg-white pt-3">
            <p className="flex items-baseline justify-between gap-3">
              <span className="text-[15px] font-medium text-ink-2">Jumlah</span>
              <span className="text-[26px] leading-8 font-extrabold tabular-nums">
                {formatRM(total)}
              </span>
            </p>
            {error ? (
              <p
                role="alert"
                className="mt-3 rounded-md bg-danger-soft px-4 py-3 text-[15px] leading-5 font-medium text-danger"
              >
                {error}
              </p>
            ) : null}
            <Button
              type="submit"
              pending={sending !== null}
              className="mt-3 w-full"
            >
              {sending ? "Menyusun…" : `Susun ${items.length} barang atas rak`}
            </Button>
          </div>
        </form>
      )}
    </Sheet>
  );
}
