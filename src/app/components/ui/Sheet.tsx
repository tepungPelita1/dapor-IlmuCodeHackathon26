"use client";

import { useEffect, useId, useLayoutEffect, useRef } from "react";
import { X } from "lucide-react";

/**
 * Bottom sheet on phones, centred dialog on desktop. Native <dialog>:
 * focus trap, Escape and inert background come from the browser.
 * Children mount only while open, so form state resets on each opening.
 * Mark a field `data-autofocus` to start there: React's autoFocus runs before
 * the dialog is shown and is lost.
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
    if (open && !dialog.open) {
      dialog.showModal();
      dialog.querySelector<HTMLElement>("[data-autofocus]")?.focus();
    }
    if (!open && dialog.open) dialog.close();
  }, [open]);

  // Next keeps visited pages mounted but hidden. A modal left open there would
  // still block the page on screen.
  useLayoutEffect(() => {
    const dialog = ref.current;
    return () => dialog?.close();
  }, []);

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      onClose={(event) => {
        // the event arrives late; skip it if the sheet was opened again
        if (!event.currentTarget.open) onClose();
      }}
      onClick={(event) => {
        // the panel fills the dialog, so a hit on the dialog is the backdrop
        if (event.target === event.currentTarget) onClose();
      }}
      className="mx-auto mt-auto mb-0 max-h-[90dvh] w-full max-w-[560px] overflow-hidden rounded-t-xl border-t-[6px] border-accent bg-white p-0 text-ink open:animate-sheet lg:my-auto lg:max-w-[480px] lg:rounded-xl lg:open:animate-rise"
    >
      {open ? (
        <div className="flex max-h-[90dvh] flex-col">
          <div className="flex shrink-0 items-center justify-between gap-3 px-5 pt-3 pb-3 lg:pt-5">
            <h2 id={titleId} className="text-[23px] leading-7 font-extrabold">
              {title}
            </h2>
            <button
              type="button"
              onClick={onClose}
              aria-label="Tutup"
              className="btn-press -mr-2 flex size-11 items-center justify-center rounded-md text-ink-2 hover:bg-surface"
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
