"use client";

import { useEffect, useState, type ComponentProps } from "react";
import { capitalizeFirst } from "./pantry";
import Button from "../ui/Button";
import Sheet from "../ui/Sheet";
import { useToast } from "../ui/Toast";
import { addItem } from "@/lib/inventory-actions";
import type { ActionResult } from "@/lib/types";
import ItemForm from "./ItemForm";
import type { ItemValues } from "./item-values";

/** A button that opens the "Tambah barang" sheet. */
export default function AddItemButton(
  props: Pick<ComponentProps<typeof Button>, "variant" | "size" | "className" | "children">
) {
  const toast = useToast();
  const [open, setOpen] = useState(false);
  // one id per opening, so saving again after a lost reply adds nothing twice
  const [purchaseId, setPurchaseId] = useState("");

  // the page stays mounted when the user navigates away; the sheet should not
  useEffect(() => () => setOpen(false), []);

  const start = () => {
    setPurchaseId(crypto.randomUUID());
    setOpen(true);
  };

  const add = async (values: ItemValues): Promise<ActionResult> => {
    const result = await addItem(values, purchaseId);
    if (!result.ok) return result;
    const name = capitalizeFirst(values.name);
    toast(result.data ? `${name} dah atas rak` : "Dah masuk rak tadi. Semak semula di rak.");
    return { ok: true, data: undefined };
  };

  return (
    <>
      <Button {...props} onClick={start} />
      <Sheet open={open} onClose={() => setOpen(false)} title="Tambah barang">
        <ItemForm
          priceLabel="Jumlah dibayar"
          submitLabel="Susun atas rak"
          pendingLabel="Memasukkan…"
          onSubmit={add}
          onDone={() => setOpen(false)}
        />
      </Sheet>
    </>
  );
}
