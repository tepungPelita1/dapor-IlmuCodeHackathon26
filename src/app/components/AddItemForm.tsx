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
      className="rounded-lg bg-orange-500 px-4 py-2.5 font-semibold text-white hover:bg-orange-600 disabled:opacity-50"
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
        className="w-full rounded-xl border-2 border-dashed border-orange-300 px-4 py-3 font-medium text-orange-600 hover:bg-orange-50"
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
      className="space-y-3 rounded-xl border border-neutral-200 bg-white p-4"
    >
      <input
        name="name"
        placeholder="Nama barang, cth. sos cili"
        required
        autoFocus
        className="w-full rounded-lg border border-neutral-300 px-3 py-2.5 text-base"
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
          className="rounded-lg border border-neutral-300 px-3 py-2.5 text-base"
        />
        <input
          name="unit"
          placeholder="Unit (kg, biji…)"
          aria-label="Unit"
          className="rounded-lg border border-neutral-300 px-3 py-2.5 text-base"
        />
        <input
          name="price"
          type="number"
          step="any"
          min="0"
          placeholder="Harga RM"
          aria-label="Harga"
          className="rounded-lg border border-neutral-300 px-3 py-2.5 text-base"
        />
      </div>
      <div className="flex justify-end gap-2">
        <button
          type="button"
          onClick={() => setOpen(false)}
          className="rounded-lg px-4 py-2.5 font-medium text-neutral-500 hover:bg-neutral-100"
        >
          Batal
        </button>
        <SubmitButton />
      </div>
    </form>
  );
}
