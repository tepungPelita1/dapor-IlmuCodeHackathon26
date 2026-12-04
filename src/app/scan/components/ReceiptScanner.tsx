"use client";

import { useRef, useState } from "react";
import { useFormStatus } from "react-dom";
import { createClient } from "@/lib/supabase/client";
import { commitReceiptItems } from "@/lib/receipt-actions";
import type { ParsedReceiptItem } from "@/lib/types";

type Phase =
  | { step: "idle" }
  | { step: "uploading" }
  | { step: "reviewing"; receiptId: string; rows: ParsedReceiptItem[] }
  | { step: "saving" }
  | { step: "done"; count: number }
  | { step: "error"; message: string };

function SaveButton({ count }: { count: number }) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending || count === 0}
      className="w-full rounded-xl bg-orange-500 px-4 py-3 font-semibold text-white hover:bg-orange-600 disabled:opacity-50"
    >
      {pending
        ? "Menyimpan…"
        : count === 0
          ? "Tiada barang untuk disimpan"
          : `Simpan ke inventori (${count} barang)`}
    </button>
  );
}

export default function ReceiptScanner({ householdId }: { householdId: string }) {
  const [phase, setPhase] = useState<Phase>({ step: "idle" });
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  function pickFile(f: File | null) {
    setFile(f);
    setPreviewUrl(f ? URL.createObjectURL(f) : null);
    if (phase.step === "error" || phase.step === "done") setPhase({ step: "idle" });
  }

  async function scan() {
    if (!file) return;
    setPhase({ step: "uploading" });
    try {
      const supabase = createClient();
      const path = `${householdId}/${crypto.randomUUID()}-${file.name.replace(/[^\w.]/g, "_")}`;
      const { error: uploadError } = await supabase.storage
        .from("receipts")
        .upload(path, file);
      if (uploadError) throw new Error("Muat naik imej gagal");

      const res = await fetch("/api/scan-receipt", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ path }),
      });
      const data = (await res.json()) as {
        receipt_id?: string;
        items?: ParsedReceiptItem[];
        error?: string;
      };
      if (!res.ok || !data.items || !data.receipt_id) {
        throw new Error(data.error ?? "Gagal membaca resit");
      }
      setPhase({ step: "reviewing", receiptId: data.receipt_id, rows: data.items });
    } catch (e) {
      setPhase({
        step: "error",
        message: e instanceof Error ? e.message : "Ralat tidak diketahui",
      });
    }
  }

  function updateRow(index: number, patch: Partial<ParsedReceiptItem>) {
    if (phase.step !== "reviewing") return;
    setPhase({
      ...phase,
      rows: phase.rows.map((row, i) => (i === index ? { ...row, ...patch } : row)),
    });
  }

  function removeRow(index: number) {
    if (phase.step !== "reviewing") return;
    setPhase({ ...phase, rows: phase.rows.filter((_, i) => i !== index) });
  }

  function reset() {
    pickFile(null);
    setPhase({ step: "idle" });
  }

  if (phase.step === "reviewing") {
    return (
      <form
        action={async (formData) => {
          setPhase({ step: "saving" });
          await commitReceiptItems(formData);
          setPhase({ step: "done", count: phase.rows.length });
        }}
        className="space-y-3"
      >
        <input type="hidden" name="receipt_id" value={phase.receiptId} />
        <input
          type="hidden"
          name="items"
          value={JSON.stringify(phase.rows)}
        />
        <p className="text-sm text-neutral-500">
          Semak barang yang dikesan — buang atau ubah sebelum simpan.
        </p>
        <ul className="space-y-2">
          {phase.rows.map((row, i) => (
            <li
              key={i}
              className="space-y-2 rounded-xl border border-neutral-200 bg-white p-3"
            >
              <div className="flex items-center gap-2">
                <input
                  value={row.name}
                  onChange={(e) => updateRow(i, { name: e.target.value })}
                  className="flex-1 rounded-lg border border-neutral-300 px-3 py-2 text-base capitalize"
                  aria-label="Nama barang"
                />
                <button
                  type="button"
                  onClick={() => removeRow(i)}
                  aria-label="Buang baris"
                  className="h-8 w-8 shrink-0 rounded-full text-neutral-300 hover:text-red-500"
                >
                  ✕
                </button>
              </div>
              <div className="grid grid-cols-3 gap-2">
                <input
                  type="number"
                  step="any"
                  min="0"
                  value={row.quantity}
                  onChange={(e) =>
                    updateRow(i, { quantity: Number(e.target.value) })
                  }
                  className="rounded-lg border border-neutral-300 px-3 py-2 text-base"
                  aria-label="Kuantiti"
                />
                <input
                  value={row.unit ?? ""}
                  onChange={(e) => updateRow(i, { unit: e.target.value })}
                  placeholder="Unit"
                  className="rounded-lg border border-neutral-300 px-3 py-2 text-base"
                  aria-label="Unit"
                />
                <input
                  type="number"
                  step="any"
                  min="0"
                  value={row.price ?? ""}
                  onChange={(e) => updateRow(i, { price: Number(e.target.value) })}
                  placeholder="RM"
                  className="rounded-lg border border-neutral-300 px-3 py-2 text-base"
                  aria-label="Harga"
                />
              </div>
            </li>
          ))}
        </ul>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={reset}
            className="rounded-xl px-4 py-3 font-medium text-neutral-500 hover:bg-neutral-100"
          >
            Batal
          </button>
          <div className="flex-1">
            <SaveButton count={phase.rows.length} />
          </div>
        </div>
      </form>
    );
  }

  if (phase.step === "uploading" || phase.step === "saving") {
    return (
      <div className="rounded-xl border border-neutral-200 bg-white px-4 py-10 text-center">
        <p className="animate-pulse font-medium text-neutral-600">
          {phase.step === "uploading" ? "Membaca resit…" : "Menyimpan…"}
        </p>
      </div>
    );
  }

  if (phase.step === "done") {
    return (
      <div className="space-y-3 rounded-xl border border-green-200 bg-green-50 px-4 py-6 text-center">
        <p className="font-semibold text-green-700">
          {phase.count} barang ditambah ke inventori ✓
        </p>
        <button
          onClick={reset}
          className="rounded-lg bg-orange-500 px-4 py-2 font-semibold text-white hover:bg-orange-600"
        >
          Imbas resit lain
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-3 rounded-xl border border-neutral-200 bg-white p-4">
      {phase.step === "error" && (
        <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">
          {phase.message}
        </p>
      )}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        capture="environment"
        onChange={(e) => pickFile(e.target.files?.[0] ?? null)}
        className="hidden"
        aria-label="Pilih gambar resit"
      />
      {previewUrl ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={previewUrl}
          alt="Pratonton resit"
          className="max-h-64 w-full rounded-lg object-contain"
        />
      ) : (
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          className="w-full rounded-xl border-2 border-dashed border-orange-300 px-4 py-10 font-medium text-orange-600 hover:bg-orange-50"
        >
          📷 Ambil / pilih gambar resit
        </button>
      )}
      <div className="flex gap-2">
        {previewUrl && (
          <button
            type="button"
            onClick={reset}
            className="rounded-xl px-4 py-3 font-medium text-neutral-500 hover:bg-neutral-100"
          >
            Batal
          </button>
        )}
        <button
          type="button"
          disabled={!file}
          onClick={scan}
          className="flex-1 rounded-xl bg-orange-500 px-4 py-3 font-semibold text-white hover:bg-orange-600 disabled:opacity-50"
        >
          Imbas resit
        </button>
      </div>
    </div>
  );
}
