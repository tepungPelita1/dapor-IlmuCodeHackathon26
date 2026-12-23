"use client";

import { useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";
import { flushSync } from "react-dom";
import type { RecipeSuggestion } from "@/lib/types";

const DESKTOP = "(min-width: 1024px)";

function subscribeDesktop(onChange: () => void) {
  const query = window.matchMedia(DESKTOP);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

/** The recipe being read, and where to return to afterwards. */
type Open = { recipe: RecipeSuggestion; opener: Element | null; scrollY: number };

/** Which recipe is open: a sheet on phones, the whole page on desktop. */
export function useOpenRecipe() {
  const isDesktop = useSyncExternalStore(
    subscribeDesktop,
    () => window.matchMedia(DESKTOP).matches,
    () => false
  );
  const [open, setOpen] = useState<Open | null>(null);
  /** Put on the element that contains the sheet. */
  const root = useRef<HTMLDivElement>(null);

  // Next keeps a visited page hidden in the DOM. A modal left open there
  // would keep the rest of the app inert.
  useLayoutEffect(() => {
    const element = root.current;
    return () => {
      const dialog = element?.querySelector<HTMLDialogElement>("dialog[open]");
      if (!dialog) return;
      dialog.close();
      setOpen(null);
    };
  }, []);

  const openRecipe = (recipe: RecipeSuggestion) =>
    setOpen({ recipe, opener: document.activeElement, scrollY: window.scrollY });

  const closeRecipe = () => {
    flushSync(() => setOpen(null));
    // the sheet restores focus by itself; the full page view does not
    if (isDesktop && open) {
      window.scrollTo(0, open.scrollY);
      if (open.opener instanceof HTMLElement) open.opener.focus({ preventScroll: true });
    }
  };

  return { root, recipe: open?.recipe ?? null, isDesktop, openRecipe, closeRecipe };
}
