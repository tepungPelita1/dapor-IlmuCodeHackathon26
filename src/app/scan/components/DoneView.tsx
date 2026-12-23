import Link from "next/link";
import Button, { buttonClass } from "../../components/ui/Button";
import Container from "../../components/pantry/Container";
import Plank from "../../components/pantry/Plank";
import { foodArt } from "@/lib/food-art";
import { formatRM } from "@/lib/format";
import type { Saved } from "../useScan";

const MAX_PICTURES = 4;

export default function DoneView({
  title,
  saved: { names, total, earlier },
  onAgain,
}: {
  title: string;
  saved: Saved;
  onAgain: () => void;
}) {
  // one picture per kind of food
  const pictures = [...new Map(names.map((name) => [foodArt(name), name])).values()].slice(
    0,
    MAX_PICTURES
  );

  return (
    <div className="mx-auto max-w-[440px] pt-10 lg:pt-20">
      {/* what was bought, already on the shelf */}
      <div aria-hidden className="animate-rise">
        <div className="flex items-end justify-around gap-2 px-3">
          {pictures.map((name) => (
            <Container key={name} name={name} className="block h-auto w-1/5" />
          ))}
        </div>
        <Plank />
      </div>
      <h1 className="mt-9 text-[31px] leading-[33px] font-extrabold tracking-[-0.01em] text-balance">
        {title}
      </h1>
      <p className="mt-2 text-[17px] leading-6 text-ink-2">
        {earlier
          ? "Rupanya dah tersimpan pada cubaan tadi, jadi tak ditambah lagi. Kalau ada yang diubah selepas itu, betulkan di rak."
          : `${names.length} barang dah tersusun atas rak${total > 0 ? `, jumlah ${formatRM(total)}` : ""}.`}
      </p>

      <Link href="/" className={buttonClass("primary", "lg", "mt-8 w-full")}>
        Lihat rak
      </Link>
      <Button variant="ghost" className="mt-2 w-full" onClick={onAgain}>
        Imbas lagi
      </Button>
    </div>
  );
}
