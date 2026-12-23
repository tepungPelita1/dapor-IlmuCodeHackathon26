import Link from "next/link";
import { FoodArt } from "../ui/Food";
import PageHeader from "../ui/PageHeader";
import { buttonClass } from "../ui/Button";
import AddItemButton from "./AddItemButton";

const STEPS = [
  { art: "/food/receipt.png", title: "Imbas resit", body: "Ambil gambar resit runcit anda." },
  { art: "/food/house-with-garden.png", title: "Rak terisi sendiri", body: "Nampak apa yang ada dan apa yang nak habis." },
  { art: "/food/pot-of-food.png", title: "Idea masak", body: "Resepi ikut apa yang ada di dapur." },
];

/** Home for a kitchen with nothing in it yet. */
export default function FirstRun({ kitchen }: { kitchen: string }) {
  return (
    <>
      <p className="text-[15px] leading-[22px] font-semibold text-ink-2">{kitchen}</p>
      <PageHeader title="Rak masih kosong. Jom isi." />
      <p className="mt-2 max-w-[44ch] text-[17px] leading-6 text-ink-2">
        Mula dengan resit runcit terbaru. Dapor akan senaraikan barangnya untuk anda.
      </p>
      <div className="mt-6 flex flex-col gap-3 sm:flex-row">
        <Link href="/scan" className={buttonClass()}>
          Imbas resit pertama
        </Link>
        <AddItemButton variant="secondary">Tambah barang sendiri</AddItemButton>
      </div>

      <ol className="mt-10 lg:grid lg:grid-cols-3 lg:gap-10">
        {STEPS.map(({ art, title, body }) => (
          <li
            key={title}
            className="flex items-center gap-4 border-t-2 border-line py-4 lg:items-start"
          >
            <FoodArt src={art} size={72} />
            <div>
              <h2 className="text-[17px] leading-6 font-bold">{title}</h2>
              <p className="text-[15px] leading-[22px] text-ink-2">{body}</p>
            </div>
          </li>
        ))}
      </ol>
    </>
  );
}
