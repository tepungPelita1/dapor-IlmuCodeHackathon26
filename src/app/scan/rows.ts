// Review rows: text while being edited, checked and converted on save.
import type { ParsedReceiptItem } from "@/lib/types";

export type Row = {
  id: string;
  name: string;
  quantity: string;
  unit: string;
  price: string;
  /** Kept in place until saved, so removing can be undone. */
  removed: boolean;
};

export type RowField = "name" | "quantity" | "price";
export type RowProblem = { field: RowField; message: string };

export const emptyRow = (): Row => ({
  id: crypto.randomUUID(),
  name: "",
  quantity: "1",
  unit: "",
  price: "",
  removed: false,
});

export const toRow = (item: ParsedReceiptItem): Row => ({
  id: crypto.randomUUID(),
  name: item.name,
  quantity: String(item.quantity),
  unit: item.unit ?? "",
  price: item.price === null ? "" : item.price.toFixed(2),
  removed: false,
});

/** null = left empty, NaN = not a number. Accepts a decimal comma. */
export function toNumber(text: string): number | null {
  const trimmed = text.trim().replace(",", ".");
  return trimmed === "" ? null : Number(trimmed);
}

/** Digits and one separator: what a numeric field accepts while typing. */
export const isNumberText = (text: string) => /^\d*[.,]?\d*$/.test(text);

export function rowProblem(row: Row): RowProblem | null {
  if (!row.name.trim()) {
    return { field: "name", message: "Isi nama barang, atau buang baris ini." };
  }
  const quantity = toNumber(row.quantity);
  if (quantity === null) return { field: "quantity", message: "Isi kuantiti." };
  if (!(quantity > 0)) {
    return { field: "quantity", message: "Kuantiti mesti lebih daripada 0." };
  }
  const price = toNumber(row.price);
  if (price !== null && !(price >= 0)) {
    return { field: "price", message: "Harga tidak sah." };
  }
  return null;
}

/** Only for rows that rowProblem() accepts. */
export const toItem = (row: Row): ParsedReceiptItem => ({
  name: row.name.trim().toLowerCase(),
  quantity: toNumber(row.quantity) ?? 1,
  unit: row.unit.trim() || null,
  price: toNumber(row.price),
});

export const sumPrices = (rows: Row[]) =>
  rows.reduce((sum, row) => sum + (toNumber(row.price) || 0), 0);
