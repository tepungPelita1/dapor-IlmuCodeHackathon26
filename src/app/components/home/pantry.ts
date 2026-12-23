// What the inventory says in words. Relative .ts import so `node --test` can load it.
import { isLow } from "../../../lib/format.ts";

type Stock = { name: string; quantity: number; full_quantity: number | null };

export const capitalizeFirst = (name: string) =>
  name.charAt(0).toUpperCase() + name.slice(1);

/** Items running low, finished ones first, otherwise in the given order. */
export function lowStock<T extends Stock>(items: T[]): T[] {
  return items
    .filter(isLow)
    .sort((a, b) => Number(a.quantity > 0) - Number(b.quantity > 0));
}

/** "ayam", "ayam dan sawi", "ayam, sawi dan telur", "ayam, sawi dan 3 lagi" */
function nameList(names: string[]): string {
  const shown = names.length > 3 ? [...names.slice(0, 2), `${names.length - 2} lagi`] : names;
  return shown.length < 2
    ? shown.join("")
    : `${shown.slice(0, -1).join(", ")} dan ${shown.at(-1)}`;
}

/** "Cili padi dah habis. Kicap manis tinggal sikit." */
export function pantrySummary(items: Stock[]): string {
  const low = lowStock(items);
  const sentence = (group: Stock[], ending: string) =>
    group.length > 0
      ? [`${capitalizeFirst(nameList(group.map((item) => item.name)))} ${ending}.`]
      : [];

  return (
    [
      ...sentence(low.filter((item) => item.quantity <= 0), "dah habis"),
      ...sentence(low.filter((item) => item.quantity > 0), "tinggal sikit"),
    ].join(" ") || "Semua masih cukup."
  );
}
