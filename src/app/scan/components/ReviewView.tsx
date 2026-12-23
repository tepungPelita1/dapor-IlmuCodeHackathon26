import { useState } from "react";
import { Plus, ReceiptText } from "lucide-react";
import Button from "../../components/ui/Button";
import PageHeader from "../../components/ui/PageHeader";
import Sheet from "../../components/ui/Sheet";
import { formatRM } from "@/lib/format";
import { rowProblem, sumPrices } from "../rows";
import type { Scan } from "../useScan";
import ReviewRow, { fieldId, UNIT_LIST_ID } from "./ReviewRow";

const UNITS = ["kg", "g", "liter", "ml", "biji", "bungkus", "botol", "tin", "kotak", "pek", "ikat", "ekor"];

export default function ReviewView({ scan }: { scan: Scan }) {
  const { rows, photoUrl, printedTotal, saving, saveError } = scan;
  const [showPhoto, setShowPhoto] = useState(false);
  const [showProblems, setShowProblems] = useState(false);
  // typing starts right away on a blank row, never on rows that were read
  const [focusRow, setFocusRow] = useState<string | null>(
    rows.length === 1 && !rows[0].name ? rows[0].id : null
  );

  const active = rows.filter((row) => !row.removed);
  const problems = showProblems ? active.filter(rowProblem).length : 0;
  const total = sumPrices(active);
  const differs = printedTotal !== null && Math.abs(printedTotal - total) >= 0.05;

  const save = () => {
    const problem = scan.save();
    setShowProblems(problem !== null);
    if (problem) document.getElementById(fieldId(problem.id, problem.field))?.focus();
  };

  return (
    <div
      className={
        photoUrl
          ? "lg:grid lg:grid-cols-[minmax(0,5fr)_minmax(0,8fr)] lg:gap-10"
          : "lg:mx-auto lg:max-w-[720px]"
      }
    >
      {photoUrl ? (
        <div className="hidden lg:block">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={photoUrl}
            alt="Gambar resit"
            className="sticky top-10 max-h-[calc(100dvh-80px)] w-full rounded-lg bg-surface object-contain p-4"
          />
        </div>
      ) : null}

      <div className="min-w-0">
        <PageHeader
          title={scan.fromReceipt ? "Betul tak semua ni?" : "Apa yang dibeli?"}
          subtitle={
            scan.fromReceipt
              ? "Samakan dengan resit, betulkan mana yang silap."
              : "Tulis barang yang nak disusun atas rak."
          }
        >
          {photoUrl ? (
            <Button
              variant="secondary"
              size="sm"
              className="lg:hidden"
              aria-label="Lihat gambar resit"
              onClick={() => setShowPhoto(true)}
            >
              <ReceiptText size={18} aria-hidden />
              Resit
            </Button>
          ) : null}
        </PageHeader>

        <section aria-label="Barang pada resit" className="mt-4">
          <ul className="divide-y-2 divide-line">
            {rows.map((row) => (
              <ReviewRow
                key={row.id}
                row={row}
                problem={showProblems && !row.removed ? rowProblem(row) : null}
                disabled={saving}
                autoFocus={row.id === focusRow}
                onChange={(patch) => scan.updateRow(row.id, patch)}
              />
            ))}
          </ul>
          <datalist id={UNIT_LIST_ID}>
            {UNITS.map((unit) => (
              <option key={unit} value={unit} />
            ))}
          </datalist>

          <Button
            variant="ghost"
            size="sm"
            disabled={saving}
            onClick={() => setFocusRow(scan.addRow())}
            className="mt-2 -ml-4"
          >
            <Plus size={18} aria-hidden />
            Tambah baris
          </Button>

          <div className="mt-2 border-t-[3px] border-accent pt-4">
            <p className="flex items-baseline justify-between gap-4 text-[20px] leading-8 font-bold">
              <span>Jumlah</span>
              <span className="text-[26px] font-extrabold tabular-nums">{formatRM(total)}</span>
            </p>
            {differs ? (
              <p className="mt-1 text-[15px] leading-5 text-ink-2">
                Pada resit tertulis {formatRM(printedTotal)}. Mungkin ada diskaun,
                harga tersalah baca, atau barang tertinggal.
              </p>
            ) : null}
          </div>
        </section>

        <Button variant="ghost" className="mt-3 w-full" disabled={saving} onClick={scan.restart}>
          {scan.fromReceipt ? "Imbas resit lain" : "Kembali"}
        </Button>

        {/* solid down to the nav, so rows never show underneath */}
        <div className="sticky bottom-[calc(64px+env(safe-area-inset-bottom))] z-10 -mx-5 mt-2 bg-white px-5 pt-3 pb-4 lg:bottom-0 lg:-mx-1 lg:px-1 lg:pb-5">
          {saveError || problems > 0 ? (
            <p role="alert" className="mb-2 text-[15px] leading-5 font-semibold text-danger">
              {saveError ?? `${problems} baris perlu dibetulkan dahulu.`}
            </p>
          ) : null}
          <Button className="w-full" pending={saving} disabled={active.length === 0} onClick={save}>
            {saving ? "Menyimpan…" : `Susun atas rak (${active.length})`}
          </Button>
        </div>
      </div>

      {photoUrl ? (
        <Sheet open={showPhoto} onClose={() => setShowPhoto(false)} title="Gambar resit">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={photoUrl} alt="Gambar resit" className="w-full rounded-md" />
        </Sheet>
      ) : null}
    </div>
  );
}
