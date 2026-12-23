export type ItemValues = {
  name: string;
  quantity: number;
  unit: string | null;
  price: number | null;
};

/** What the inputs hold while typing. */
export type ItemFields = Record<keyof ItemValues, string>;

/** Digits with one "." or ","; also allows the half-typed "1.". */
export const isDecimal = (text: string) => /^\d*[.,]?\d*$/.test(text);

function toNumber(text: string): number | null {
  const value = Number(text.replace(",", "."));
  return /\d/.test(text) && Number.isFinite(value) ? value : null;
}

export function toFields(item?: ItemValues): ItemFields {
  return {
    name: item?.name ?? "",
    quantity: "1",
    unit: item?.unit ?? "",
    price: item?.price?.toFixed(2) ?? "",
  };
}

/**
 * Checked values, or a BM sentence saying what to fix. When editing `item`
 * the quantity is not in the form, so it passes through as it is.
 */
export function parseFields(
  fields: ItemFields,
  item?: ItemValues
): { values: ItemValues } | { error: string } {
  const name = fields.name.trim();
  if (!name) return { error: "Tulis nama barang dahulu." };

  const quantity = item ? item.quantity : toNumber(fields.quantity);
  if (quantity === null || (!item && quantity === 0)) {
    return { error: "Tulis kuantiti, contohnya 1 atau 0.5." };
  }

  // the input rounds to 2 decimals, so an untouched price keeps the stored one
  const untouched = item !== undefined && fields.price === toFields(item).price;
  return {
    values: {
      name,
      quantity,
      unit: fields.unit.trim() || null,
      price: untouched ? item.price : toNumber(fields.price),
    },
  };
}
