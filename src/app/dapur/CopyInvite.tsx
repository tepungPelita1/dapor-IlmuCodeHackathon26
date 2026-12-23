"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Copy } from "lucide-react";

// Salin kod jemputan ke clipboard, dengan feedback "Disalin!".
export default function CopyInvite({ code }: { code: string }) {
  const [copied, setCopied] = useState(false);
  const timer = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timer.current !== null) window.clearTimeout(timer.current);
    };
  }, []);

  return (
    <button
      type="button"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(code);
        } catch {
          // clipboard unavailable — fall back to selection only
        }
        setCopied(true);
        if (timer.current !== null) window.clearTimeout(timer.current);
        timer.current = window.setTimeout(() => setCopied(false), 1600);
      }}
      aria-label={`Salin kod jemputan ${code}`}
      className="btn-press flex shrink-0 items-center gap-1.5 rounded-full bg-white px-3 py-1.5 text-[11px] font-bold text-ink"
    >
      {copied ? (
        <Check size={14} className="text-success" aria-hidden />
      ) : (
        <Copy size={14} aria-hidden />
      )}
      {copied ? "Disalin!" : "Salin"}
    </button>
  );
}
