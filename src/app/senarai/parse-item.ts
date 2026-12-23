// Relative .ts imports so `node --test` can load this file without a bundler.
import { parseQuantity, plainNumbers } from "../../lib/format.ts";
import { normalizeItemName } from "../../lib/types.ts";

export type NewItem = { name: string; quantity: number; unit: string | null };

// Longest first, so "liter" wins over "l" and "gram" over "g".
const UNITS = [
  "kilogram", "kilo", "kg", "gram", "g", "liter", "litre", "l", "ml",
  "bungkus", "paket", "peket", "pek", "botol", "tin", "kotak", "karton",
  "kampit", "guni", "beg", "balang", "biji", "ekor", "ikat", "papan",
  "sisir", "tandan", "keping", "helai", "batang", "ulas", "ketul",
  "buku", "bar", "gulung", "sachet", "dozen",
].sort((a, b) => b.length - a.length);

// One spelling per unit, so the same product merges into one row.
const SPELLING: Record<string, string> = {
  kilogram: "kg",
  kilo: "kg",
  gram: "g",
  litre: "liter",
  l: "liter",
  peket: "paket",
};

const NUM = String.raw`(\d+(?:[.,]\d+)?(?:\/\d+)?)`;
const UNIT = `(${UNITS.join("|")})`;
// "2 labu" is two pumpkins, but "bawang putih 2 labu" is two bulbs.
const UNIT_AFTER = `(${["labu", ...UNITS].join("|")})`;
const LEADING = new RegExp(String.raw`^${NUM}\s*(?:${UNIT}(?=\s))?\s+(.+)$`);
const WITH_UNIT = new RegExp(String.raw`^(.+?)\s+${NUM}\s*${UNIT_AFTER}(?:\s+(.+))?$`);
const TRAILING = new RegExp(String.raw`^(.+?)\s+x?\s*${NUM}$`);
const ONLY_QUANTITY = new RegExp(String.raw`^${NUM}\s*${UNIT}?$`);

/**
 * "2 kg ayam", "ayam 2kg", "ayam 2" and "ayam" all work. A number that is
 * part of a name ("100plus") stays in the name. Null when no name is left.
 */
export function parseItem(text: string): NewItem | null {
  const input = plainNumbers(normalizeItemName(text).replace(/\s+/g, " "));
  if (!input || ONLY_QUANTITY.test(input)) return null;

  let m = input.match(LEADING);
  if (m) return build(m[3], m[1], m[2]);
  m = input.match(WITH_UNIT);
  if (m) return build([m[1], m[4]].filter(Boolean).join(" "), m[2], m[3]);
  m = input.match(TRAILING);
  if (m) return build(m[1], m[2]);
  return { name: input, quantity: 1, unit: null };
}

function build(name: string, amount: string, unit?: string): NewItem {
  const { quantity } = parseQuantity(amount);
  return { name, quantity, unit: unit ? (SPELLING[unit] ?? unit) : null };
}

/** Names are stored in lower case; show them as "Ikan kembung". */
export function sentence(name: string): string {
  return name.charAt(0).toUpperCase() + name.slice(1);
}
