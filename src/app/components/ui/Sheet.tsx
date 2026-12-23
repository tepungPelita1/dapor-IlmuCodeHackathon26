"use client";

import { useEffect, useId, useRef } from "react";
import { X } from "lucide-react";

/**
 * Bottom sheet on phones, centred dialog on desktop. Native <dialog>:
 * focus trap, Escape and inert background come from the browser.
 * Children mount only while open, so form state resets on each opening.
 */
export default function Sheet({
  open,
  onClose,
  title,
  children,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      onClose={onClose}
      onClick={(event) => {
        // the panel fills the dialog, so a hit on the dialog is the backdrop
        if (event.target === event.currentTarget) onClose();
      }}
      className="mx-auto mt-auto mb-0 max-h-[90dvh] w-full max-w-[560px] overflow-hidden rounded-t-xl bg-white p-0 text-ink open:animate-sheet lg:my-auto lg:max-w-[480px] lg:rounded-xl lg:open:animate-rise"
    >
      {open ? (
        <div className="flex max-h-[90dvh] flex-col">
          <div className="mx-auto mt-2.5 h-1 w-9 shrink-0 rounded-full bg-line lg:hidden" />
          <div className="flex shrink-0 items-center justify-between gap-3 px-5 pt-3 pb-3 lg:pt-5">
            <h2 id={titleId} className="text-[18px] leading-6 font-bold">
              {title}
            </h2>
            <button
              type="button"
              onClick={onClose}
              aria-label="Tutup"
              className="btn-press -mr-2 flex size-11 items-center justify-center rounded-full text-ink-2 hover:bg-surface"
            >
              <X size={20} aria-hidden />
            </button>
          </div>
          <div className="overflow-y-auto px-5 pb-[calc(20px+env(safe-area-inset-bottom))]">
            {children}
          </div>
        </div>
      ) : null}
    </dialog>
  );
}
