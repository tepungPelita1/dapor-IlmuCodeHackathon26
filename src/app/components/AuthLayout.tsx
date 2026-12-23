import Image from "next/image";

/** One step of the Dapor loop: a pastel tile, its caption only on desktop. */
function Tile({
  label,
  className,
  children,
}: {
  label: string;
  className: string;
  children: React.ReactNode;
}) {
  return (
    <div
      className={`relative flex items-center justify-center overflow-hidden rounded-lg lg:rounded-xl lg:pb-9 ${className}`}
    >
      {children}
      <p className="absolute bottom-5 left-6 hidden text-[15px] leading-[22px] font-bold lg:block">
        {label}
      </p>
    </div>
  );
}

/** Above the fold and sized per breakpoint, so not the shared FoodArt. */
function Art({ food, className }: { food: string; className: string }) {
  return (
    <Image
      src={`/food/${food}.png`}
      alt=""
      width={160}
      height={160}
      loading="eager"
      className={`h-auto ${className}`}
    />
  );
}

/** Receipt → pantry → recipe → shared list. */
function Showcase({ className }: { className: string }) {
  return (
    <div
      aria-hidden
      className={`grid grid-cols-4 grid-rows-2 gap-2 lg:gap-3 ${className}`}
    >
      <Tile
        label="Imbas resit"
        className="col-span-2 row-span-2 bg-accent-soft text-accent-ink lg:row-span-1"
      >
        <Art food="receipt" className="w-28 lg:w-40" />
      </Tile>
      <Tile
        label="Barang masuk dapur"
        className="col-span-2 bg-veg text-veg-ink"
      >
        <div className="flex items-end justify-center">
          <Art food="glass-of-milk" className="w-11 lg:w-22" />
          <Art food="leafy-green" className="-mx-2 w-16 lg:-mx-4 lg:w-32" />
          <Art food="egg" className="w-9 lg:w-18" />
        </div>
      </Tile>
      <Tile
        label="Dapat idea resepi"
        className="bg-dry text-dry-ink lg:col-span-2"
      >
        <Art food="pot-of-food" className="w-14 lg:w-40" />
      </Tile>
      <Tile
        label="Kongsi senarai belian"
        className="bg-fish text-fish-ink lg:col-span-2"
      >
        <Art food="shopping-bags" className="w-14 lg:w-40" />
      </Tile>
    </div>
  );
}

/**
 * Signed-out and first-run screens. Desktop: picture half + form half.
 * Phone: the same picture shrunk on top, unless `compact` drops it.
 */
export default function AuthLayout({
  compact = false,
  children,
}: {
  compact?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div className="grid min-h-dvh lg:grid-cols-2">
      <div className="hidden flex-col p-3 lg:flex">
        <p className="px-6 pt-7 pb-8 text-[28px] leading-[34px] font-bold tracking-[-0.02em] text-balance">
          Dari resit ke meja makan, seisi rumah tahu apa ada di dapur.
        </p>
        <Showcase className="flex-1" />
      </div>
      <main className="mx-auto flex w-full max-w-[440px] flex-col px-5 pt-[calc(16px+env(safe-area-inset-top))] pb-[calc(24px+env(safe-area-inset-bottom))] lg:justify-center lg:py-10">
        <div className="mb-4 flex items-center gap-2.5 lg:mb-10">
          <Image
            src="/icon-192.png"
            alt=""
            width={36}
            height={36}
            className="rounded-sm"
          />
          <span className="text-[20px] font-extrabold tracking-[-0.02em]">
            Dapor
          </span>
        </div>
        {compact ? null : <Showcase className="mb-7 h-44 lg:hidden" />}
        {children}
      </main>
    </div>
  );
}
