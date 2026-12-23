"use client";

import { useState } from "react";
import { formatQty, stepFor } from "@/lib/format";
import type { ActionResult, ShoppingListItem } from "@/lib/types";
import Button from "../components/ui/Button";
import Field from "../components/ui/Field";
import { FoodTile } from "../components/ui/Food";
import Sheet from "../components/ui/Sheet";
import Stepper from "../components/ui/Stepper";
import { sentence } from "./parse-item";

type Props = {
  item: ShoppingListItem;
  addedBy?: string;
  onSave: (input: {
    quantity: number;
    unit: string | null;
  }) => Promise<ActionResult<ShoppingListItem>>;
  onDelete: () => void;
  onClose: () => void;
};

export default function EditItemSheet({
  item,
  ...props
}: Omit<Props, "item"> & { item: ShoppingListItem | null }) {
  return (
    <Sheet
      open={item !== null}
      onClose={props.onClose}
      title={item ? sentence(item.name) : ""}
    >
      {item ? <EditForm item={item} {...props} /> : null}
    </Sheet>
  );
}

function EditForm({ item, addedBy, onSave, onDelete, onClose }: Props) {
  const [quantity, setQuantity] = useState(Number(item.quantity));
  const [unit, setUnit] = useState(item.unit ?? "");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const save = async (event: React.FormEvent) => {
    event.preventDefault();
    setPending(true);
    setError(null);
    const result = await onSave({ quantity, unit });
    setPending(false);
    if (result.ok) onClose();
    else setError(result.error);
  };

  return (
    <form onSubmit={save}>
      <div className="flex items-center gap-3">
        <FoodTile name={item.name} size={64} />
        <p className="min-w-0 text-[17px] leading-6 text-ink-2">
          {formatQty(item.quantity, item.unit)}
          {addedBy ? (
            <span className="block text-[15px] leading-5">
              Ditambah oleh {addedBy}
            </span>
          ) : null}
        </p>
      </div>

      <div className="mt-5 grid grid-cols-2 gap-3">
        <div>
          <p className="mb-1.5 text-[15px] leading-[1.5] font-semibold text-ink">
            Kuantiti
          </p>
          <Stepper
            value={quantity}
            onChange={setQuantity}
            step={stepFor(unit)}
            label={item.name}
          />
        </div>
        <Field
          label="Unit"
          value={unit}
          onChange={(event) => setUnit(event.target.value)}
          placeholder="kg, biji, botol"
          autoComplete="off"
          autoCapitalize="none"
          maxLength={20}
        />
      </div>

      {error ? (
        <p role="alert" className="mt-3 text-[15px] font-medium text-danger">
          {error}
        </p>
      ) : null}

      <div className="mt-6 flex gap-3">
        <Button variant="danger" onClick={onDelete} disabled={pending}>
          Padam
        </Button>
        <Button
          type="submit"
          pending={pending}
          disabled={quantity <= 0}
          className="flex-1"
        >
          {pending ? "Menyimpan…" : "Simpan"}
        </Button>
      </div>
    </form>
  );
}
