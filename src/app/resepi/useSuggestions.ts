"use client";

import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { normalizeRecipes } from "@/lib/recipe-parse";
import type { RecipeSuggestion } from "@/lib/types";

// Mirrors the server's cooldown, so the button counts down instead of
// letting people run into a 429.
const COOLDOWN_MS = 30_000;

// The latest suggestions outlive the page: sessionStorage for reloads, the
// map for browsers that refuse storage.
const memory = new Map<string, string>();
const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => void listeners.delete(listener);
}

function read(key: string): string | null {
  try {
    return memory.get(key) ?? sessionStorage.getItem(key);
  } catch {
    return null;
  }
}

function write(key: string, value: string) {
  memory.set(key, value);
  try {
    sessionStorage.setItem(key, value);
  } catch {
    // storage full or blocked: the map still has it
  }
  listeners.forEach((listener) => listener());
}

function parse(stored: string | null): RecipeSuggestion[] {
  try {
    return normalizeRecipes(JSON.parse(stored ?? "[]"));
  } catch {
    return [];
  }
}

export type SuggestError = { message: string; signedOut?: boolean };

export function useSuggestions(householdId: string) {
  const key = `dapor:resepi:${householdId}`;
  const stored = useSyncExternalStore(subscribe, () => read(key), () => null);
  const recipes = useMemo(() => parse(stored), [stored]);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<SuggestError | null>(null);
  const controller = useRef<AbortController | null>(null);

  const [readyAt, setReadyAt] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState(0);
  const coolDownUntil = (time: number) => {
    setReadyAt(time);
    setSecondsLeft(Math.max(0, Math.ceil((time - Date.now()) / 1000)));
  };
  useEffect(() => {
    if (!readyAt) return;
    const timer = window.setInterval(() => {
      const left = Math.max(0, Math.ceil((readyAt - Date.now()) / 1000));
      setSecondsLeft(left);
      if (left === 0) setReadyAt(0);
    }, 500);
    return () => window.clearInterval(timer);
  }, [readyAt]);

  // runs on unmount and when Next hides the page after a navigation
  useEffect(() => () => controller.current?.abort(), []);

  /** Resolves to true when new suggestions arrived. */
  const request = async (focusIds: string[], maxMinutes: number | null) => {
    const mine = new AbortController();
    controller.current = mine;
    const started = Date.now();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/suggest-recipes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ focusIds, maxMinutes }),
        signal: mine.signal,
      });
      // the proxy sends signed-out requests to the login page
      if (res.redirected || res.status === 401) {
        setError({ message: "Sesi tamat. Log masuk semula.", signedOut: true });
        return false;
      }
      const data = await res.json().catch(() => null);
      mine.signal.throwIfAborted();
      if (!res.ok) {
        const wait = Number(res.headers.get("Retry-After"));
        if (wait > 0) coolDownUntil(Date.now() + wait * 1000);
        setError({ message: data?.error ?? "Chef sibuk sekarang. Cuba sebentar lagi." });
        return false;
      }
      const fresh = normalizeRecipes(data?.recipes);
      if (fresh.length === 0) {
        setError({ message: "Cadangan chef tidak lengkap. Cuba sekali lagi." });
        return false;
      }
      write(key, JSON.stringify(fresh));
      coolDownUntil(started + COOLDOWN_MS);
      return true;
    } catch {
      // the server keeps the cooldown for a call that was cancelled
      if (mine.signal.aborted) coolDownUntil(started + COOLDOWN_MS);
      else setError({ message: "Sambungan terputus. Semak internet dan cuba semula." });
      return false;
    } finally {
      setLoading(false);
    }
  };

  const cancel = () => controller.current?.abort();

  return { recipes, loading, error, secondsLeft, request, cancel };
}
