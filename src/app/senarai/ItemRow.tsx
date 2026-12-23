import { Check, Ellipsis } from "lucide-react";
import { formatQty } from "@/lib/format";
import { SOURCE_LABEL } from "@/lib/types";
import { FoodTile } from "../components/ui/Food";
import { sentence } from "./parse-item";

/** One line of the list. The whole row ticks; "..." holds the rest. */
export default function ItemRow({
  id,
  name,
  quantity,
  unit,
  bought = false,
  by,
  fromRecipe = false,
  fresh = false,
  leaving = false,
  saving = false,
  onToggle,
  onMore,
}: {
  id?: string;
  name: string;
  quantity: number;
  unit: string | null;
  bought?: boolean;
  /** e.g. "oleh Kirin" */
  by?: string;
  fromRecipe?: boolean;
  /** Just arrived from someone else: slides in, highlighted for a moment. */
  fresh?: boolean;
  /** Just ticked: folds away before moving to the bought list. */
  leaving?: boolean;
  /** Still being added. */
  saving?: boolean;
  onToggle?: () => void;
  onMore?: () => void;
}) {
  const label = sentence(name);
  const meta = [formatQty(quantity, unit), by].filter(Boolean).join(" · ");

  return (
    <li
      id={id}
      className={`grid scroll-mt-24 scroll-mb-32 transition-[grid-template-rows,opacity,translate] duration-200 ease-soft ${
        leaving ? "grid-rows-[0fr] opacity-0 delay-[380ms]" : "grid-rows-[1fr]"
      } ${fresh ? "starting:-translate-y-2 starting:opacity-0" : ""} ${
        saving ? "animate-rise" : ""
      }`}
    >
      <div className="min-h-0 overflow-hidden">
        <div
          className={`mb-2 flex items-center rounded-md transition-colors duration-700 ${
            fresh ? "bg-accent-soft" : "bg-surface"
          }`}
        >
          <button
            type="button"
            role="checkbox"
            aria-checked={bought}
            aria-busy={saving || undefined}
            disabled={saving}
            onClick={onToggle}
            className="flex min-h-16 min-w-0 flex-1 items-center gap-3 rounded-md py-2 pl-1.5 text-left focus-visible:-outline-offset-2"
          >
            <span className="flex size-11 shrink-0 items-center justify-center">
              <span
                className={`flex size-7 items-center justify-center rounded-full border-2 transition-colors duration-150 ${
                  bought
                    ? "border-success bg-success text-white"
                    : "border-ink-3 bg-white text-transparent"
                }`}
              >
                <Check size={16} strokeWidth={3} aria-hidden />
              </span>
            </span>
            <FoodTile name={name} />
            <span className={`min-w-0 flex-1 ${saving ? "opacity-60" : ""}`}>
              <span
                className={`line-clamp-2 text-[15px] leading-5 font-semibold break-words ${
                  bought ? "text-ink-2 line-through" : "text-ink"
                }`}
              >
                {label}
              </span>
              <span className="block text-[13px] break-words leading-[18px] text-ink-2 tabular-nums">
                {meta}
              </span>
            </span>
            {fromRecipe ? (
              <span className="shrink-0 rounded-full bg-accent-soft px-2 py-1 text-[11px] leading-[14px] font-semibold text-accent-ink">
                {SOURCE_LABEL.recipe}
              </span>
            ) : null}
          </button>
          <button
            type="button"
            onClick={onMore}
            disabled={saving}
            aria-label={`Ubah atau padam ${label}`}
            className="btn-press mr-1 flex size-11 shrink-0 items-center justify-center rounded-full text-ink-2 hover:bg-surface-2 disabled:opacity-0"
          >
            <Ellipsis size={20} aria-hidden />
          </button>
        </div>
      </div>
    </li>
  );
}
