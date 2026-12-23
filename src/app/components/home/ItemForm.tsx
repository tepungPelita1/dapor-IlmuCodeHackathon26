"use client";

import { useId } from "react";
import Button, { chipClass } from "../ui/Button";
import Field, { inputClass } from "../ui/Field";
import type { ActionResult } from "@/lib/types";
import type { ItemValues } from "./item-values";
import { useItemForm } from "./useItemForm";

const UNITS = ["kg", "g", "biji", "ikat", "bungkus", "botol", "liter", "tin"];

/** Name, unit and price of an item, plus quantity when adding a new one. */
export default function ItemForm({
  item,
  priceLabel,
  submitLabel,
  pendingLabel,
  onSubmit,
  onDone,
}: {
  /** Leave out to add a new item. */
  item?: ItemValues;
  priceLabel: string;
  submitLabel: string;
  pendingLabel: string;
  onSubmit: (values: ItemValues) => Promise<ActionResult>;
  onDone: (values: ItemValues) => void;
}) {
  const errorId = useId();
  const { fields, setField, submit, pending, error } = useItemForm({
    item,
    onSubmit,
    onDone,
  });

  return (
    <form
      noValidate
      aria-describedby={error ? errorId : undefined}
      onSubmit={(event) => {
        event.preventDefault();
        submit();
      }}
      className="space-y-4"
    >
      <Field
        label="Nama barang"
        value={fields.name}
        onChange={(event) => setField("name", event.target.value)}
        placeholder="Contoh: ayam"
        autoComplete="off"
        autoCapitalize="none"
        maxLength={80}
        data-autofocus={item ? undefined : true}
      />
      <div className={item ? "" : "grid grid-cols-2 gap-3"}>
        {item ? null : (
          <Field
            label="Kuantiti"
            inputMode="decimal"
            autoComplete="off"
            value={fields.quantity}
            onFocus={(event) => event.target.select()}
            onChange={(event) => setField("quantity", event.target.value)}
          />
        )}
        <label className="block min-w-0">
          <span className="mb-1.5 block text-[15px] font-semibold text-ink">
            {priceLabel}
          </span>
          <span className="relative block">
            <span className="pointer-events-none absolute inset-y-0 left-4 flex items-center text-[17px] font-medium text-ink-2">
              RM
            </span>
            <input
              inputMode="decimal"
              autoComplete="off"
              placeholder="Pilihan"
              value={fields.price}
              onChange={(event) => setField("price", event.target.value)}
              className={`${inputClass} pl-12`}
            />
          </span>
        </label>
      </div>
      <div>
        <Field
          label="Unit"
          value={fields.unit}
          onChange={(event) => setField("unit", event.target.value)}
          placeholder="Contoh: kg"
          autoComplete="off"
          autoCapitalize="none"
          maxLength={20}
        />
        <div className="mt-2 flex flex-wrap gap-2">
          {UNITS.map((option) => {
            const selected = fields.unit.trim().toLowerCase() === option;
            return (
              <button
                key={option}
                type="button"
                aria-pressed={selected}
                onClick={() => setField("unit", selected ? "" : option)}
                className={chipClass(selected)}
              >
                {option}
              </button>
            );
          })}
        </div>
      </div>
      {error ? (
        <p id={errorId} role="alert" className="text-[15px] font-semibold text-danger">
          {error}
        </p>
      ) : null}
      <Button type="submit" pending={pending} className="w-full">
        {pending ? pendingLabel : submitLabel}
      </Button>
    </form>
  );
}
