"use client";

import { useState } from "react";
import { useFormStatus } from "react-dom";
import { addItem } from "@/lib/inventory-actions";

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className="btn-press h-12 rounded-md bg-surface px-4 font-semibold text-ink disabled:opacity-50"
    >
      {pending ? "Menambah…" : "Tambah"}
    </button>
  );
}

export default function AddItemForm() {
  const [open, setOpen] = useState(false);

  if (!open) {
    return (
      <button
        onClick={() => setOpen(true)}
        className="btn-press w-full rounded-lg bg-surface px-4 py-3 text-[15px] font-semibold text-ink-2 hover:bg-surface-2"
      >
        + Tambah barang
      </button>
    );
  }

  return (
    <form
      action={async (formData) => {
        await addItem(formData);
        setOpen(false);
      }}
      className="space-y-3 rounded-lg bg-white p-4 shadow-card"
    >
      <input
        name="name"
        placeholder="Nama barang, cth. sos cili"
        required
        autoFocus
        className="h-12 w-full rounded-md bg-surface px-4 text-[15px] outline-none focus:ring-2 focus:ring-accent"
      />
      <div className="grid grid-cols-3 gap-3">
        <input
          name="quantity"
          type="number"
          step="any"
          min="0"
          defaultValue={1}
          placeholder="Kuantiti"
          aria-label="Kuantiti"
          className="h-12 rounded-md bg-surface px-3 text-[15px] outline-none focus:ring-2 focus:ring-accent"
        />
        <input
          name="unit"
          placeholder="Unit (kg, biji…)"
          aria-label="Unit"
          className="h-12 rounded-md bg-surface px-3 text-[15px] outline-none focus:ring-2 focus:ring-accent"
        />
        <input
          name="price"
          type="number"
          step="any"
          min="0"
          placeholder="Harga RM"
          aria-label="Harga RM"
          className="h-12 rounded-md bg-surface px-3 text-[15px] outline-none focus:ring-2 focus:ring-accent"
        />
      </div>
      <div className="flex justify-end gap-2">
        <button
          type="button"
          onClick={() => setOpen(false)}
          className="btn-press h-12 rounded-md px-4 font-semibold text-ink-3 hover:bg-surface"
        >
          Batal
        </button>
        <SubmitButton />
      </div>
    </form>
  );
}
