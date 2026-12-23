"use client";

import { useEffect, useState, type ComponentProps } from "react";
import { capitalizeFirst } from "./pantry";
import Button from "../ui/Button";
import Sheet from "../ui/Sheet";
import { useToast } from "../ui/Toast";
import { addItem } from "@/lib/inventory-actions";
import ItemForm from "./ItemForm";

/** A button that opens the "Tambah barang" sheet. */
export default function AddItemButton(
  props: Pick<ComponentProps<typeof Button>, "variant" | "size" | "className" | "children">
) {
  const toast = useToast();
  const [open, setOpen] = useState(false);

  // the page stays mounted when the user navigates away; the sheet should not
  useEffect(() => () => setOpen(false), []);

  return (
    <>
      <Button {...props} onClick={() => setOpen(true)} />
      <Sheet open={open} onClose={() => setOpen(false)} title="Tambah barang">
        <ItemForm
          priceLabel="Jumlah dibayar"
          submitLabel="Masukkan ke inventori"
          pendingLabel="Memasukkan…"
          onSubmit={addItem}
          onDone={(values) => {
            setOpen(false);
            toast(`${capitalizeFirst(values.name)} masuk inventori`);
          }}
        />
      </Sheet>
    </>
  );
}
