"use client";

import { useEffect, useRef } from "react";
import { useScan } from "../useScan";
import CaptureView from "./CaptureView";
import DoneView from "./DoneView";
import ReadingView from "./ReadingView";
import ReviewView from "./ReviewView";

export default function ReceiptScanner({ householdId }: { householdId: string }) {
  const scan = useScan(householdId);
  const { phase } = scan;

  const screen =
    phase === "review" || phase === "done" || phase === "idle" ? phase : "reading";

  // each step replaces the whole screen, so start it at the top and tell
  // screen readers where they are
  const top = useRef<HTMLDivElement>(null);
  const shown = useRef(screen);
  useEffect(() => {
    if (shown.current === screen) return;
    shown.current = screen;
    window.scrollTo(0, 0);
    // a field that focused itself keeps the focus
    if (!top.current?.contains(document.activeElement)) {
      top.current?.focus({ preventScroll: true });
    }
  }, [screen]);

  return (
    <div ref={top} tabIndex={-1} className="outline-none">
      {phase === "review" ? (
        <ReviewView scan={scan} />
      ) : phase === "done" ? (
        <DoneView
          title={scan.fromReceipt ? "Resit dah masuk" : "Barang dah masuk"}
          saved={scan.saved}
          onAgain={scan.restart}
        />
      ) : phase === "idle" ? (
        <CaptureView scan={scan} />
      ) : (
        <ReadingView phase={phase} photoUrl={scan.photoUrl} onCancel={scan.restart} />
      )}
    </div>
  );
}
