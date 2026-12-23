import { Trash2 } from "lucide-react";
import Button from "../../components/ui/Button";
import { inputClass } from "../../components/ui/Field";
import { FoodTile } from "../../components/ui/Food";
import { isNumberText, type Row, type RowField, type RowProblem } from "../rows";

export const UNIT_LIST_ID = "scan-units";
export const fieldId = (rowId: string, field: RowField) => `${field}-${rowId}`;

export default function ReviewRow({
  row,
  problem,
  disabled,
  autoFocus,
  onChange,
}: {
  row: Row;
  problem: RowProblem | null;
  disabled: boolean;
  autoFocus: boolean;
  onChange: (patch: Partial<Row>) => void;
}) {
  const label = row.name.trim() || "barang ini";

  if (row.removed) {
    return (
      <li className="flex items-center justify-between gap-3 py-2">
        <p className="min-w-0 truncate text-[17px] text-ink-2 line-through decoration-accent decoration-2">{label}</p>
        {/* takes the focus over from the delete button that just went away */}
        <Button
          autoFocus
          variant="ghost"
          size="sm"
          disabled={disabled}
          aria-label={`${label} dibuang. Kembalikan`}
          onClick={() => onChange({ removed: false })}
        >
          Kembalikan
        </Button>
      </li>
    );
  }

  const errorId = `error-${row.id}`;
  const field = (name: RowField) => ({
    id: fieldId(row.id, name),
    disabled,
    "aria-invalid": problem?.field === name || undefined,
    "aria-describedby": problem?.field === name ? errorId : undefined,
  });
  const ring = (name: RowField) =>
    problem?.field === name ? "border-danger!" : "";
  const numeric = (name: "quantity" | "price") => ({
    ...field(name),
    inputMode: "decimal" as const,
    autoComplete: "off",
    value: row[name],
    onChange: (event: React.ChangeEvent<HTMLInputElement>) => {
      if (isNumberText(event.target.value)) onChange({ [name]: event.target.value });
    },
  });

  return (
    <li className="py-4">
      <div className="flex items-center gap-3">
        <FoodTile name={row.name} size={48} />
        <input
          {...field("name")}
          autoFocus={autoFocus}
          value={row.name}
          onChange={(event) => onChange({ name: event.target.value })}
          maxLength={80}
          autoComplete="off"
          placeholder="Nama barang"
          aria-label="Nama barang"
          className={`${inputClass} ${ring("name")}`}
        />
        <button
          type="button"
          disabled={disabled}
          onClick={() => onChange({ removed: true })}
          aria-label={`Buang ${label}`}
          className="btn-press -mr-2 flex size-11 shrink-0 items-center justify-center rounded-md text-ink-2 hover:bg-surface hover:text-danger"
        >
          <Trash2 size={18} aria-hidden />
        </button>
      </div>

      <div className="mt-2 grid grid-cols-[4fr_5fr_6fr] gap-2">
        <label className="block min-w-0">
          <span className="mb-1 block text-[14px] leading-[18px] text-ink-2">Kuantiti</span>
          <input
            {...numeric("quantity")}
            className={`${inputClass} px-3! tabular-nums ${ring("quantity")}`}
          />
        </label>
        <label className="block min-w-0">
          <span className="mb-1 block text-[14px] leading-[18px] text-ink-2">Unit</span>
          <input
            value={row.unit}
            disabled={disabled}
            list={UNIT_LIST_ID}
            onChange={(event) => onChange({ unit: event.target.value })}
            maxLength={20}
            autoComplete="off"
            className={`${inputClass} px-3!`}
          />
        </label>
        <label className="block min-w-0">
          <span className="mb-1 block text-[14px] leading-[18px] text-ink-2">Harga (RM)</span>
          <input
            {...numeric("price")}
            className={`${inputClass} px-3! text-right tabular-nums ${ring("price")}`}
          />
        </label>
      </div>

      {problem ? (
        <p id={errorId} className="mt-2 text-[15px] leading-5 font-semibold text-danger">
          {problem.message}
        </p>
      ) : null}
    </li>
  );
}
