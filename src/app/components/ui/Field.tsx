import type { ComponentProps } from "react";

/** Input look without a label (search boxes, table cells). */
export const inputClass =
  "h-12 w-full min-w-0 rounded-md bg-surface px-4 text-[16px] font-medium text-ink outline-none placeholder:text-ink-3 focus:ring-2 focus:ring-accent";

type Props = ComponentProps<"input"> & { label: string; hint?: string };

/** Labelled input. 16px text stops iOS zooming in on focus. */
export default function Field({ label, hint, className = "", ...props }: Props) {
  return (
    <label className={`block min-w-0 ${className}`}>
      <span className="mb-1.5 block text-[13px] font-medium text-ink-2">
        {label}
      </span>
      <input className={inputClass} {...props} />
      {hint ? (
        <span className="mt-1 block text-[13px] text-ink-3">{hint}</span>
      ) : null}
    </label>
  );
}
