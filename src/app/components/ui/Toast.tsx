"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import { Check, TriangleAlert } from "lucide-react";

type Toast = {
  id: number;
  message: string;
  tone: "success" | "error";
  action?: { label: string; onClick: () => void };
};

type Show = (
  message: string,
  options?: { tone?: Toast["tone"]; action?: Toast["action"] }
) => void;

const ToastContext = createContext<Show>(() => {});

/** `toast("3 barang dah tersusun atas rak")`, optionally with an undo action. */
export const useToast = () => useContext(ToastContext);

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toast, setToast] = useState<Toast | null>(null);
  const nextId = useRef(0);
  const region = useRef<HTMLDivElement>(null);

  const show = useCallback<Show>((message, options) => {
    nextId.current += 1;
    setToast({ id: nextId.current, message, tone: "success", ...options });
  }, []);

  useEffect(() => {
    if (!toast) return;
    // popover puts it in the top layer, above any open <dialog>
    region.current?.hidePopover?.();
    region.current?.showPopover?.();
    const ms = toast.action || toast.tone === "error" ? 6000 : 2500;
    const timer = window.setTimeout(() => setToast(null), ms);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const Icon = toast?.tone === "error" ? TriangleAlert : Check;

  return (
    <ToastContext.Provider value={show}>
      {children}
      <div
        ref={region}
        popover="manual"
        role="status"
        aria-live="polite"
        className="pointer-events-none fixed inset-x-0 top-auto bottom-[calc(100px+env(safe-area-inset-bottom))] m-0 w-full bg-transparent px-5 lg:bottom-8"
      >
        {toast ? (
          <div
            key={toast.id}
            className="pointer-events-auto mx-auto flex w-fit max-w-[440px] animate-rise items-center gap-3 rounded-md bg-ink py-1.5 pr-2 pl-4 text-white shadow-card"
          >
            <Icon size={18} className="shrink-0" aria-hidden />
            <span className="min-w-0 py-2 pr-2 text-[15px] leading-5 font-medium">
              {toast.message}
            </span>
            {toast.action ? (
              <button
                type="button"
                onClick={() => {
                  toast.action?.onClick();
                  setToast(null);
                }}
                className="btn-press h-9 shrink-0 rounded-sm bg-white/15 px-4 text-[15px] font-semibold hover:bg-white/25"
              >
                {toast.action.label}
              </button>
            ) : null}
          </div>
        ) : null}
      </div>
    </ToastContext.Provider>
  );
}
