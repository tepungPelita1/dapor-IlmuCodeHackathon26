import Logo from "./Logo";
import Container from "./pantry/Container";
import Plank from "./pantry/Plank";

type Row = [name: string, quantity: number, unit: string, full: number][];

// A kitchen mid-week: some things full, some low, one gone.
const SHELVES: Row[] = [
  [
    ["susu segar", 1, "liter", 2],
    ["telur", 10, "biji", 30],
    ["ayam", 1.5, "kg", 1.5],
    ["keju", 1, "pek", 1],
    ["ikan kembung", 0.5, "kg", 0.5],
  ],
  [
    ["sawi", 1, "ikat", 1],
    ["bawang besar", 6, "biji", 6],
    ["cili padi", 0, "g", 100],
    ["tomato", 5, "biji", 5],
    ["pisang", 6, "biji", 6],
  ],
  [
    ["beras", 5, "kg", 10],
    ["kicap manis", 1, "botol", 5],
    ["gula", 600, "g", 1000],
    ["minyak masak", 2, "kg", 3],
    ["kopi", 1, "balang", 1],
  ],
];

function ShelfPicture({ rows, className }: { rows: Row[]; className: string }) {
  return (
    <div aria-hidden className={className}>
      {rows.map((row, i) => (
        <div key={i}>
          <div className="flex items-end justify-around gap-2 px-2 lg:px-4">
            {row.map(([name, quantity, unit, full]) => (
              <Container
                key={name}
                name={name}
                quantity={quantity}
                unit={unit}
                full={full}
                className="block h-auto w-1/6"
              />
            ))}
          </div>
          <Plank />
        </div>
      ))}
    </div>
  );
}

/**
 * Signed-out and first-run screens. Desktop: a wall of shelves beside the
 * form. Phone: one shelf on top, unless `compact` drops it.
 */
export default function AuthLayout({
  compact = false,
  children,
}: {
  compact?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div className="grid min-h-dvh lg:grid-cols-[1.15fr_1fr]">
      <div className="hidden flex-col justify-between border-r-[3px] border-accent px-12 pt-12 pb-16 lg:flex">
        <p className="max-w-[15ch] text-[44px] leading-[46px] font-extrabold tracking-[-0.01em] text-balance">
          Cili padi habis pun, seisi rumah tahu.
        </p>
        <ShelfPicture rows={SHELVES} className="mt-10 space-y-10" />
      </div>
      <main className="mx-auto flex w-full max-w-[440px] flex-col px-5 pt-[calc(20px+env(safe-area-inset-top))] pb-[calc(24px+env(safe-area-inset-bottom))] lg:justify-center lg:py-10">
        <div className="mb-6 lg:mb-10">
          <Logo />
        </div>
        {compact ? null : (
          <ShelfPicture rows={SHELVES.slice(1, 2)} className="mb-9 lg:hidden" />
        )}
        {children}
      </main>
    </div>
  );
}
