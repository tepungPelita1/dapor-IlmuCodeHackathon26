import type { ComponentProps } from "react";

/** Input look without a label (search boxes, table cells). */
export const inputClass =
  "h-12 w-full min-w-0 rounded-md border-2 border-line bg-white px-4 text-[17px] font-medium text-ink outline-none placeholder:text-ink-3 focus:border-accent";

type Props = ComponentProps<"input"> & { label: string; hint?: string };

/** Labelled input. 16px text stops iOS zooming in on focus. */
export default function Field({ label, hint, className = "", ...props }: Props) {
  return (
    <label className={`block min-w-0 ${className}`}>
      <span className="mb-1.5 block text-[15px] font-semibold text-ink">
        {label}
      </span>
      <input className={inputClass} {...props} />
      {hint ? (
        <span className="mt-1 block text-[15px] leading-5 text-ink-2">{hint}</span>
      ) : null}
    </label>
  );
}
