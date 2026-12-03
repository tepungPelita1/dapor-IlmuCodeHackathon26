"use client";

// Calls POST /api/suggest-recipes — server reads the inventory, calls the
// LLM with a BM prompt, and returns recipe suggestions. "ada/kurang" per
// ingredient is computed here against the real inventory (not by the LLM).
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { RotateCcw, ScanLine, Sparkles, TriangleAlert } from "lucide-react";
import RecipeCard from "../components/RecipeCard";
import type { Item, RecipeSuggestion } from "@/lib/types";

type Phase = "idle" | "loading" | "results" | "error";

// mirrors the server's 30s rate limit so the button shows a countdown
// instead of letting users hit a 429
const COOLDOWN_S = 30;

const LOADING_LINES = [
  "Chef tengah semak dapur anda…",
  "Chef pilih resepi paling sesuai…",
  "Chef sedang susun langkah masak…",
];

export default function ResepiClient({ inventory }: { inventory: Item[] }) {
  const router = useRouter();
  const [phase, setPhase] = useState<Phase>("idle");
  const [recipes, setRecipes] = useState<RecipeSuggestion[]>([]);
  const [errorText, setErrorText] = useState("");
  const [lineIndex, setLineIndex] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState(0);

  // cycle the loading message every 2.5s so the wait feels alive
  useEffect(() => {
    if (phase !== "loading") return;
    const t = setInterval(
      () => setLineIndex((i) => Math.min(i + 1, LOADING_LINES.length - 1)),
      2500
    );
    return () => clearInterval(t);
  }, [phase]);

  // tick the "Cadangkan semula" cooldown countdown
  useEffect(() => {
    if (secondsLeft <= 0) return;
    const t = setTimeout(() => setSecondsLeft((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [secondsLeft]);

  const haveSet = new Set(inventory.map((i) => i.name.trim().toLowerCase()));

  const generate = async () => {
    if (phase === "loading" || secondsLeft > 0) return;
    setLineIndex(0);
    setPhase("loading");
    window.scrollTo({ top: 0 });
    try {
      const res = await fetch("/api/suggest-recipes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({}),
      });
      const data = await res.json();
      if (!res.ok || !data.recipes) {
        setErrorText(data.error ?? "Chef sibuk sekarang — cuba semula.");
        setPhase("error");
        return;
      }
      setRecipes(data.recipes as RecipeSuggestion[]);
      setPhase("results");
      setSecondsLeft(COOLDOWN_S);
    } catch {
      setErrorText("Tidak dapat hubungi chef — semak sambungan.");
      setPhase("error");
    }
  };

  if (inventory.length === 0) {
    return (
      <div className="flex flex-col items-center gap-4 py-16 text-center">
        <div className="flex h-32 w-32 items-center justify-center rounded-full bg-surface">
          <span className="text-[56px] leading-none" aria-hidden>
            🧺
          </span>
        </div>
        <p className="max-w-[280px] text-[15px] font-medium leading-[22px] text-ink-2">
          Dapur masih kosong. Imbas resit dulu supaya chef tahu apa yang ada.
        </p>
        <button
          type="button"
          onClick={() => router.push("/scan")}
          className="btn-press mt-2 flex items-center gap-2 rounded-full bg-ink px-6 py-3.5 text-[15px] font-semibold text-white"
        >
          <ScanLine size={20} strokeWidth={1.75} aria-hidden />
          Imbas resit
        </button>
      </div>
    );
  }

  if (phase === "idle") {
    return (
      <div className="space-y-8">
        <div className="flex items-start justify-between gap-3">
          <h1 className="text-[22px] font-bold leading-[28px]">
            Cadangan Resepi
          </h1>
          <span className="shrink-0 rounded-full bg-veg px-3 py-1.5 text-[11px] font-semibold text-veg-ink">
            🧺 {inventory.length} barang
          </span>
        </div>
        <div className="flex flex-col items-center gap-4 py-6 text-center">
          <div className="flex h-32 w-32 items-center justify-center rounded-full bg-accent-soft">
            <span className="text-[64px] leading-none" aria-hidden>
              🍲
            </span>
          </div>
          <p className="max-w-[280px] text-[15px] font-medium leading-[22px] text-ink-2">
            Masak apa hari ni? Chef Dapor cadang resepi ikut barang yang ada
            dalam dapur anda.
          </p>
        </div>
        <button
          type="button"
          onClick={generate}
          className="btn-press flex h-13 w-full items-center justify-center gap-2 rounded-full bg-ink px-6 py-4 text-[15px] font-semibold text-white"
        >
          <Sparkles size={20} strokeWidth={1.75} aria-hidden />
          Cadangkan resepi
        </button>
      </div>
    );
  }

  if (phase === "error") {
    return (
      <div className="space-y-6">
        <h1 className="text-[22px] font-bold leading-[28px]">
          Cadangan Resepi
        </h1>
        <div className="animate-rise flex flex-col items-center gap-3 py-10 text-center">
          <TriangleAlert size={48} strokeWidth={1.75} className="text-warning" />
          <p className="text-[15px] font-medium leading-[22px] text-ink-2">
            {errorText}
          </p>
          <button
            type="button"
            onClick={generate}
            className="btn-press rounded-full bg-ink px-6 py-3 text-[15px] font-semibold text-white"
          >
            Cuba semula
          </button>
        </div>
      </div>
    );
  }

  if (phase === "loading") {
    return (
      <div className="space-y-6">
        <h1 className="text-[22px] font-bold leading-[28px]">
          Cadangan Resepi
        </h1>
        <div className="animate-rise flex items-center gap-3 rounded-[var(--radius-md)] bg-surface px-4 py-3.5">
          <span
            className="animate-wiggle text-[24px] leading-none"
            aria-hidden
          >
            👨‍🍳
          </span>
          <div>
            <p
              key={lineIndex}
              className="animate-rise text-[15px] font-semibold text-ink"
            >
              {LOADING_LINES[lineIndex]}
            </p>
            <p className="text-[13px] font-medium text-ink-3">
              {inventory.length} barang dianalisis · 3 resepi akan dicadang
            </p>
          </div>
        </div>
        <div className="space-y-4">
          {[0, 1, 2].map((i) => (
            <div
              key={i}
              className="shimmer animate-rise overflow-hidden rounded-[var(--radius-lg)] bg-white shadow-card"
              style={{ animationDelay: `${i * 60}ms` }}
            >
              <div className="aspect-[4/3] bg-surface" />
              <div className="space-y-3 p-4">
                <div className="h-5 w-3/5 rounded bg-surface" />
                <div className="h-3.5 w-2/5 rounded bg-surface" />
                <div className="mt-2 space-y-2">
                  <div className="h-3.5 w-full rounded bg-surface" />
                  <div className="h-3.5 w-5/6 rounded bg-surface" />
                  <div className="h-3.5 w-4/6 rounded bg-surface" />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-[22px] font-bold leading-[28px]">
            Cadangan Resepi
          </h1>
          <p className="text-[13px] font-medium text-ink-3">
            {recipes.length} cadangan untuk hari ni
          </p>
        </div>
        <button
          type="button"
          onClick={generate}
          disabled={secondsLeft > 0}
          className={`btn-press flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[13px] font-semibold ${
            secondsLeft > 0
              ? "text-ink-3"
              : "text-accent hover:bg-accent-soft"
          }`}
        >
          <RotateCcw
            size={14}
            strokeWidth={1.75}
            aria-hidden
            className={secondsLeft > 0 ? "" : "animate-[spin_1s_linear_infinite]"}
          />
          {secondsLeft > 0 ? `Tunggu ${secondsLeft}s` : "Cadangkan semula"}
        </button>
      </div>

      <div className="space-y-4">
        {recipes.map((recipe, i) => (
          <div
            key={recipe.title}
            className="animate-rise"
            style={{ animationDelay: `${i * 80}ms` }}
          >
            <RecipeCard recipe={recipe} haveSet={haveSet} />
          </div>
        ))}
      </div>
    </div>
  );
}
