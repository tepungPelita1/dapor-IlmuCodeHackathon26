"use client";

import { useState } from "react";
import { Minus, Plus } from "lucide-react";

/**
 * − value +  with a typeable middle. Fires onChange only with a valid
 * number ≥ min; an empty or invalid entry snaps back.
 */
export default function Stepper({
  value,
  onChange,
  label,
  min = 0,
  step = 1,
}: {
  value: number;
  onChange: (next: number) => void;
  /** What is being counted, for screen readers. */
  label: string;
  min?: number;
  /** Amount one tap changes; see stepFor(). */
  step?: number;
}) {
  const [text, setText] = useState<string | null>(null);
  const shown = Math.round(value * 100) / 100;

  const commit = () => {
    if (text === null) return;
    const next = Number(text);
    if (text.trim() !== "" && Number.isFinite(next) && next >= min && next !== shown) {
      onChange(next);
    }
    setText(null);
  };

  const change = (by: number) => {
    const next = Math.max(min, Math.round((shown + by) * 100) / 100);
    if (next !== shown) onChange(next);
  };

  const button =
    "btn-press flex size-11 shrink-0 items-center justify-center rounded-sm text-ink hover:bg-surface-2 disabled:opacity-35";

  return (
    <div className="flex h-12 items-center rounded-md border-2 border-line bg-white">
      <button
        type="button"
        onClick={() => change(-step)}
        disabled={shown <= min}
        aria-label={`Kurangkan ${label}`}
        className={button}
      >
        <Minus size={16} aria-hidden />
      </button>
      <input
        inputMode="decimal"
        value={text ?? String(shown)}
        onChange={(event) => {
          const raw = event.target.value.replace(",", ".");
          if (/^\d*\.?\d*$/.test(raw)) setText(raw);
        }}
        onFocus={(event) => event.target.select()}
        onBlur={commit}
        onKeyDown={(event) => {
          if (event.key === "Enter") event.currentTarget.blur();
        }}
        aria-label={`Kuantiti ${label}`}
        className="w-full min-w-0 flex-1 bg-transparent text-center text-[18px] font-bold tabular-nums outline-none"
      />
      <button
        type="button"
        onClick={() => change(step)}
        aria-label={`Tambah kuantiti ${label}`}
        className={button}
      >
        <Plus size={16} aria-hidden />
      </button>
    </div>
  );
}
