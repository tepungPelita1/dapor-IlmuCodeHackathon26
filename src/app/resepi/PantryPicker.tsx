"use client";

import { useState } from "react";
import { Check, Clock3 } from "lucide-react";
import { categoryOf } from "@/lib/categories";
import { MAX_FOCUS, QUICK_MINUTES } from "@/lib/recipe-parse";
import type { Item } from "@/lib/types";
import Button from "../components/ui/Button";
import { FoodArt } from "../components/ui/Food";
import { useToast } from "../components/ui/Toast";

const FIRST_LOOK = 20;

export type PantryItem = Pick<Item, "id" | "name">;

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
        <h2 id="pantry-title" className="text-[18px] leading-6 font-semibold">
          Nak guna yang mana dulu?
        </h2>
        <p className="mt-0.5 text-[15px] leading-[22px] text-ink-2 tabular-nums">
          {focusIds.length > 0
            ? `${focusIds.length} daripada ${MAX_FOCUS} dipilih`
            : `Pilih hingga ${MAX_FOCUS}, atau biar chef tentukan`}
        </p>
        <ul className="mt-4 grid grid-cols-4 gap-x-2.5 gap-y-4 sm:grid-cols-5 lg:grid-cols-6 lg:gap-x-3">
          {shown.map(({ id, name }) => {
            const picked = focusIds.includes(id);
            return (
              <li key={id} className="min-w-0">
                <button
                  type="button"
                  aria-pressed={picked}
                  onClick={() => toggle(id)}
                  className="btn-press block w-full rounded-lg"
                >
                  <span
                    className={`relative flex aspect-square items-center justify-center rounded-lg ${
                      categoryOf(name).tile
                    } ${picked ? "ring-[3px] ring-accent ring-inset" : ""}`}
                  >
                    <FoodArt name={name} size={72} className="max-lg:size-14!" />
                    {picked ? (
                      <span className="absolute top-1.5 right-1.5 flex size-5 animate-rise items-center justify-center rounded-full bg-ink text-white">
                        <Check size={13} strokeWidth={3} aria-hidden />
                      </span>
                    ) : null}
                  </span>
                  <span className="mt-1.5 line-clamp-2 text-[13px] leading-[17px] font-medium break-words first-letter:uppercase">
                    {name}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
        {pantry.length > FIRST_LOOK ? (
          <Button
            variant="ghost"
            size="sm"
            className="mt-3 -ml-4"
            onClick={() => setShowAll(!showAll)}
          >
            {showAll ? "Tunjuk sikit sahaja" : `Lihat semua ${pantry.length} bahan`}
          </Button>
        ) : null}
      </section>

      {/* phones: docked above the bottom nav and its raised scan button */}
      <div className="sticky bottom-[calc(64px+env(safe-area-inset-bottom))] z-10 -mx-5 flex gap-2 bg-white px-5 pt-3 pb-9 lg:top-10 lg:bottom-auto lg:mx-0 lg:block lg:rounded-xl lg:bg-surface lg:p-6">
        <h2 className="hidden text-[18px] leading-6 font-semibold lg:block">Masa memasak</h2>
        <button
          type="button"
          aria-pressed={quick}
          onClick={() => onQuickChange(!quick)}
          className={`btn-press flex h-13 shrink-0 items-center gap-2 rounded-full px-4 text-[15px] font-semibold tabular-nums lg:mt-3 lg:h-11 ${
            quick
              ? "bg-accent-soft text-accent-ink"
              : "bg-surface text-ink hover:bg-surface-2 lg:bg-white"
          }`}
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
