"use client";

import { useState } from "react";
import { Check, Clock3 } from "lucide-react";
import { MAX_FOCUS, QUICK_MINUTES } from "@/lib/recipe-parse";
import type { Item } from "@/lib/types";
import Container from "../components/pantry/Container";
import Plank, { PlankRest } from "../components/pantry/Plank";
import Button, { chipClass } from "../components/ui/Button";
import { useToast } from "../components/ui/Toast";

const FIRST_LOOK = 20;

export type PantryItem = Pick<
  Item,
  "id" | "name" | "quantity" | "unit" | "full_quantity"
>;

/** The kitchen laid out: tap what should be used first, then ask. */
export default function PantryPicker({
  pantry,
  focusIds,
  onFocusChange,
  quick,
  onQuickChange,
  secondsLeft,
  onSubmit,
}: {
  pantry: PantryItem[];
  focusIds: string[];
  onFocusChange: (ids: string[]) => void;
  quick: boolean;
  onQuickChange: (quick: boolean) => void;
  secondsLeft: number;
  onSubmit: () => void;
}) {
  const toast = useToast();
  const [showAll, setShowAll] = useState(false);
  const shown = showAll ? pantry : pantry.slice(0, FIRST_LOOK);

  const toggle = (id: string) => {
    if (focusIds.includes(id)) onFocusChange(focusIds.filter((f) => f !== id));
    else if (focusIds.length < MAX_FOCUS) onFocusChange([...focusIds, id]);
    else toast(`Pilih ${MAX_FOCUS} bahan sahaja`, { tone: "error" });
  };

  return (
    <div className="lg:grid lg:grid-cols-[minmax(0,1fr)_320px] lg:items-start lg:gap-10">
      <section aria-labelledby="pantry-title">
        <h2 id="pantry-title" className="text-[20px] leading-6 font-bold">
          Nak guna yang mana dulu?
        </h2>
        <p className="mt-0.5 text-[16px] leading-[23px] text-ink-2 tabular-nums">
          {focusIds.length > 0
            ? `${focusIds.length} daripada ${MAX_FOCUS} dipilih`
            : `Pilih hingga ${MAX_FOCUS}, atau biar chef tentukan`}
        </p>
        <ul className="-mx-2 mt-4 grid grid-cols-4 gap-y-3 lg:mx-0 lg:grid-cols-6">
          {shown.map((item) => {
            const picked = focusIds.includes(item.id);
            return (
              <li key={item.id} className="min-w-0">
                <button
                  type="button"
                  aria-pressed={picked}
                  onClick={() => toggle(item.id)}
                  className="btn-press flex h-full w-full flex-col text-center"
                >
                  <span
                    className={`relative block w-full rounded-t-md pt-3 ${
                      picked ? "bg-accent-soft" : ""
                    }`}
                  >
                    <Container
                      name={item.name}
                      quantity={item.quantity}
                      unit={item.unit}
                      full={item.full_quantity}
                      className="mx-auto block h-[74px] w-[64px] lg:h-[88px] lg:w-[77px]"
                    />
                    {picked ? (
                      <span className="absolute top-1.5 right-1.5 flex size-6 animate-rise items-center justify-center rounded-full bg-accent text-white">
                        <Check size={15} strokeWidth={3} aria-hidden />
                      </span>
                    ) : null}
                  </span>
                  <Plank />
                  <span
                    className={`mt-3 line-clamp-2 w-full px-0.5 text-[15px] leading-[18px] break-words first-letter:uppercase ${
                      picked ? "font-extrabold" : "font-semibold"
                    }`}
                  >
                    {item.name}
                  </span>
                </button>
              </li>
            );
          })}
          <PlankRest
            count={shown.length}
            phone={4}
            desktop={6}
            className="pt-[86px] lg:pt-[100px]"
          />
        </ul>
        {pantry.length > FIRST_LOOK ? (
          <Button
            variant="ghost"
            size="sm"
            className="mt-4 -ml-4"
            onClick={() => setShowAll(!showAll)}
          >
            {showAll ? "Tunjuk sikit sahaja" : `Lihat semua ${pantry.length} bahan`}
          </Button>
        ) : null}
      </section>

      {/* phones: docked on top of the bottom nav */}
      <div className="sticky bottom-[calc(67px+env(safe-area-inset-bottom))] z-10 -mx-5 flex gap-2 bg-white px-5 pt-3 pb-3 lg:top-10 lg:bottom-auto lg:mx-0 lg:block lg:border-t-[3px] lg:border-accent lg:px-0 lg:pt-5">
        <h2 className="hidden text-[20px] leading-6 font-bold lg:block">Masa memasak</h2>
        <button
          type="button"
          aria-pressed={quick}
          onClick={() => onQuickChange(!quick)}
          className={chipClass(quick, "h-13 tabular-nums lg:mt-3 lg:h-11")}
        >
          {quick ? <Check size={18} aria-hidden /> : <Clock3 size={18} aria-hidden />}
          <span>
            {QUICK_MINUTES} minit<span className="max-lg:sr-only"> ke bawah</span>
          </span>
        </button>
        <Button
          onClick={onSubmit}
          disabled={secondsLeft > 0}
          className="min-w-0 flex-1 tabular-nums disabled:bg-surface-2 disabled:text-ink-2 disabled:opacity-100 lg:mt-7 lg:w-full"
        >
          {secondsLeft > 0 ? `Tunggu ${secondsLeft} saat` : "Cadangkan resepi"}
        </Button>
      </div>
    </div>
  );
}
