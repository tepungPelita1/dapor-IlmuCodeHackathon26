"use client";

import { useEffect, useRef, useState } from "react";
import { commitReviewedItems } from "@/lib/receipt-actions";
import { hasContent, saveDraft, useDraft } from "./draft";
import { photoLink, preparePhoto, readPhoto, ScanError, uploadPhoto } from "./photo";
import { emptyRow, rowProblem, toItem, toRow, type Row, type RowProblem } from "./rows";

export type Phase = "idle" | "preparing" | "uploading" | "reading" | "review" | "done";

export type Saved = {
  names: string[];
  total: number;
  /** An earlier try had got through, so this one added nothing. */
  earlier: boolean;
};

const NOTHING_SAVED: Saved = { names: [], total: 0, earlier: false };

/** The whole scan flow; components only render it. */
export function useScan(householdId: string) {
  const [phase, setPhase] = useState<Phase>("idle");
  const [error, setError] = useState<ScanError | null>(null);
  const [photoUrl, setPhotoState] = useState<string | null>(null);

  const [receiptId, setReceiptId] = useState<string | null>(null);
  const [path, setPath] = useState<string | null>(null);
  const [printedTotal, setPrintedTotal] = useState<number | null>(null);
  const [rows, setRows] = useState<Row[]>([]);

  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [saved, setSaved] = useState<Saved>(NOTHING_SAVED);

  const run = useRef<AbortController | null>(null);
  const file = useRef<File | null>(null);
  const draft = useDraft(householdId);

  // No cleanup on unmount: Next only hides the page when the user goes
  // elsewhere. The read carries on and the photo is still there on return.
  const blobUrl = useRef<string | null>(null);
  function setPhotoUrl(url: string | null) {
    if (blobUrl.current) URL.revokeObjectURL(blobUrl.current);
    blobUrl.current = url?.startsWith("blob:") ? url : null;
    setPhotoState(url);
  }

  // a blank review must not wipe the draft of an earlier one
  const drafted = useRef(false);
  useEffect(() => {
    if (phase !== "review") {
      drafted.current = false;
      return;
    }
    const filled = hasContent(rows);
    if (filled || drafted.current) {
      saveDraft(householdId, { receiptId, path, printedTotal, rows });
    }
    drafted.current = filled;
  }, [phase, householdId, receiptId, path, printedTotal, rows]);

  function review(next: {
    receiptId: string | null;
    path: string | null;
    printedTotal: number | null;
    rows: Row[];
  }) {
    setReceiptId(next.receiptId);
    setPath(next.path);
    setPrintedTotal(next.printedTotal);
    setRows(next.rows);
    setSaved(NOTHING_SAVED);
    setSaveError(null);
    setError(null);
    setPhase("review");
  }

  async function scan(picked: File) {
    run.current?.abort();
    const controller = new AbortController();
    run.current = controller;
    const { signal } = controller;
    file.current = picked;

    setError(null);
    setPhotoUrl(null);
    setPath(null);
    setPhase("preparing");
    try {
      const photo = await preparePhoto(picked);
      if (signal.aborted) return;
      setPhotoUrl(URL.createObjectURL(photo));

      setPhase("uploading");
      const stored = await uploadPhoto(householdId, photo, signal);
      if (signal.aborted) return;
      setPath(stored);

      setPhase("reading");
      const read = await readPhoto(stored, signal);
      if (signal.aborted) return;
      review({
        receiptId: read.receiptId,
        path: stored,
        printedTotal: read.total,
        rows: read.items.map(toRow),
      });
    } catch (cause) {
      if (signal.aborted) return;
      setError(
        cause instanceof ScanError
          ? cause
          : new ScanError("Ada masalah semasa membaca resit. Cuba lagi.", true)
      );
      setPhase("idle");
    }
  }

  /** Back to the start. An unsaved review stays available as `draft`. */
  function restart() {
    run.current?.abort();
    setPhotoUrl(null);
    setError(null);
    setPhase("idle");
  }

  function startManual() {
    // after a failed read the photo is stored, so the rows still belong to it
    const failedId = error?.receiptId ?? null;
    if (!failedId) setPhotoUrl(null);
    review({
      receiptId: failedId,
      path: failedId ? path : null,
      printedTotal: null,
      rows: [emptyRow()],
    });
  }

  async function resumeDraft() {
    if (!draft) return;
    setPhotoUrl(null);
    review(draft);
    if (draft.path) setPhotoUrl(await photoLink(draft.path).catch(() => null));
  }

  const updateRow = (id: string, patch: Partial<Row>) =>
    setRows((all) => all.map((row) => (row.id === id ? { ...row, ...patch } : row)));

  function addRow(): string {
    const row = emptyRow();
    setRows((all) => [...all, row]);
    return row.id;
  }

  /** Returns the first row that needs fixing, or null once saving started. */
  function save(): (RowProblem & { id: string }) | null {
    const active = rows.filter((row) => !row.removed);
    for (const row of active) {
      const problem = rowProblem(row);
      if (problem) return { id: row.id, ...problem };
    }
    if (!saving && active.length > 0) void commit(active);
    return null;
  }

  async function commit(active: Row[]) {
    setSaving(true);
    setSaveError(null);
    const items = active.map(toItem);
    // rows are only ever marked removed, so the first id names this review
    const purchaseId = receiptId ?? rows[0].id;

    let failure: string | null = null;
    let earlier = false;
    try {
      const res = await commitReviewedItems(purchaseId, receiptId, items);
      if (!res.ok) failure = res.error;
      else earlier = !res.data;
    } catch {
      failure = "Talian terputus. Cuba lagi, barang takkan masuk dua kali.";
    }

    setSaving(false);
    if (failure) {
      setSaveError(failure);
      return;
    }
    setSaved({
      names: items.map((item) => item.name),
      total: items.reduce((sum, item) => sum + (item.price ?? 0), 0),
      earlier,
    });
    saveDraft(householdId, null);
    setPhotoUrl(null);
    setPhase("done");
  }

  return {
    phase,
    error,
    photoUrl,
    draft,
    fromReceipt: receiptId !== null,
    printedTotal,
    rows,
    saving,
    saveError,
    saved,
    scan,
    retry: () => file.current && scan(file.current),
    restart,
    startManual,
    resumeDraft,
    updateRow,
    addRow,
    save,
  };
}

export type Scan = ReturnType<typeof useScan>;
