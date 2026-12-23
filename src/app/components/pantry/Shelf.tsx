import Container from "./Container";
import { categorize, type CategorySlug } from "@/lib/food-art";
import { formatQty, isLow } from "@/lib/format";
import type { Item } from "@/lib/types";

const PLACES: { label: string; holds: CategorySlug[] }[] = [
  { label: "Peti sejuk", holds: ["daging", "ikan", "tenusu"] },
  { label: "Sayur dan buah", holds: ["sayur"] },
  { label: "Rak kering", holds: ["kering", "sos"] },
  { label: "Lain-lain", holds: ["lain"] },
];

/** Where things live in the kitchen; empty places are left out. */
export function byPlace<T extends { name: string }>(items: T[]) {
  return PLACES.map(({ label, holds }) => ({
    label,
    items: items.filter((item) => holds.includes(categorize(item.name))),
  })).filter((place) => place.items.length > 0);
}

/**
 * Items standing on planks, four to a row on phones and eight on desktop.
 * Every item is a button; the parent decides what opening one does.
 */
export default function Shelf({
  label,
  items,
  onOpen,
}: {
  label: string;
  items: Item[];
  onOpen: (item: Item) => void;
}) {
  // bare plank so the last row still reaches the wall
  const short = (columns: number) => (columns - (items.length % columns)) % columns;
  const onPhone = short(4);
  const onDesktop = short(8);

  return (
    <section>
      <h2 className="text-[18px] leading-6 font-bold">{label}</h2>
      <ul className="-mx-2 mt-1 grid grid-cols-4 lg:mx-0 lg:grid-cols-8">
        {items.map((item) => {
          const gone = item.quantity <= 0;
          const low = isLow(item);
          return (
            <li key={item.id} className="min-w-0">
              <button
                type="button"
                onClick={() => onOpen(item)}
                aria-haspopup="dialog"
                className="btn-press flex h-full w-full flex-col pt-2 pb-4 text-center"
              >
                <Container
                  name={item.name}
                  quantity={item.quantity}
                  unit={item.unit}
                  full={item.full_quantity}
                  className="mx-auto block h-[88px] w-[77px] max-w-full lg:h-[104px] lg:w-[90px]"
                />
                <Plank />
                <span className="mt-3 block w-full px-0.5">
                  <span className="line-clamp-2 text-[15px] leading-[18px] font-semibold break-words first-letter:uppercase">
                    {item.name}
                  </span>
                  <span
                    className={`mt-0.5 block text-[14px] leading-[18px] tabular-nums ${
                      low ? "font-bold text-danger" : "text-ink-2"
                    }`}
                  >
                    {gone ? "Habis" : formatQty(item.quantity, item.unit)}
                    {low && !gone ? " lagi" : ""}
                  </span>
                </span>
              </button>
            </li>
          );
        })}
        {Array.from({ length: Math.max(onPhone, onDesktop) }, (_, i) => (
          <li
            key={i}
            aria-hidden
            className={`pt-24 lg:pt-28 ${i < onPhone ? "" : "max-lg:hidden"} ${
              i < onDesktop ? "" : "lg:hidden"
            }`}
          >
            <Plank />
          </li>
        ))}
      </ul>
    </section>
  );
}

function Plank() {
  return <span aria-hidden className="block h-2 w-full bg-accent shadow-[0_5px_0_var(--color-line)]" />;
}
