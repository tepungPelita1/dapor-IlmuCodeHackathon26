"use client";

import { Check, Trash2 } from "lucide-react";
import Button from "../ui/Button";
import { FoodArt } from "../ui/Food";
import Stepper from "../ui/Stepper";
import { useToast } from "../ui/Toast";
import { formatQty, formatRM, isLow, stepFor } from "@/lib/format";
import { updateItem } from "@/lib/inventory-actions";
import type { Item } from "@/lib/types";
import AddToListButton from "./AddToListButton";
import ItemForm from "./ItemForm";
import { useDeleteItem } from "./useDeleteItem";

/** One item: quantity saves by itself, the details save with the button. */
export default function ItemSheet({
  item,
  inList,
  onQuantity,
  onDeleted,
  onClose,
}: {
  /** With the quantity on screen, saved or not. */
  item: Item;
  inList: boolean;
  onQuantity: (quantity: number) => void;
  onDeleted: () => void;
  onClose: () => void;
}) {
  const toast = useToast();
  const { remove, pending: deleting } = useDeleteItem(item, onDeleted);
  const left = item.quantity <= 0 ? "Habis" : `Tinggal ${formatQty(item.quantity, item.unit)}`;

  return (
    <>
      <div className="flex items-center gap-5">
        <FoodArt
          name={item.name}
          quantity={item.quantity}
          unit={item.unit}
          full={item.full_quantity}
          size={112}
        />
        <div className="min-w-0 flex-1">
          <p
            aria-live="polite"
            className={`text-[17px] leading-6 font-bold tabular-nums ${
              isLow(item) ? "text-danger" : ""
            }`}
          >
            {left}
          </p>
          {item.price !== null ? (
            <p className="text-[15px] leading-[22px] text-ink-2 tabular-nums">
              {formatRM(item.price)} / {item.unit ?? "unit"}
            </p>
          ) : null}
          <div className="mt-2">
            <Stepper
              value={item.quantity}
              onChange={onQuantity}
              step={stepFor(item.unit)}
              label={item.name}
            />
          </div>
        </div>
      </div>

      {inList ? (
        <p className="mt-4 flex h-13 items-center justify-center gap-1.5 text-[17px] font-bold text-success">
          <Check size={18} strokeWidth={2.5} aria-hidden />
          Dalam senarai belian
        </p>
      ) : (
        <AddToListButton items={[item]} className="mt-4 w-full">
          Masukkan ke senarai belian
        </AddToListButton>
      )}

      <div className="mt-5 border-t-2 border-line pt-5">
        <ItemForm
          item={item}
          priceLabel="Harga seunit"
          submitLabel="Simpan"
          pendingLabel="Menyimpan…"
          onSubmit={(values) => updateItem(item.id, values)}
          onDone={() => {
            onClose();
            toast("Perubahan disimpan");
          }}
        />
        <Button variant="danger" pending={deleting} onClick={remove} className="mt-3 w-full">
          <Trash2 size={18} aria-hidden />
          {deleting ? "Memadam…" : "Padam barang"}
        </Button>
      </div>
    </>
  );
}
