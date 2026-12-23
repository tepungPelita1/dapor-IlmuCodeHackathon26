"use client";

import { useState } from "react";
import { useTransition } from "react";
import { Check, ChevronDown, Plus } from "lucide-react";
import { addMissingToShoppingList } from "@/lib/shopping-list-actions";
import type { RecipeSuggestion } from "@/lib/types";

type Props = {
  recipe: RecipeSuggestion;
  /** Names of ingredients already in the household inventory (normalized). */
  haveSet: Set<string>;
};

export default function RecipeCard({ recipe, haveSet }: Props) {
  const [stepsOpen, setStepsOpen] = useState(false);
  const [added, setAdded] = useState(false);
  const [isPending, startTransition] = useTransition();

  const haveFlags = recipe.ingredients.map((ing) =>
    haveSet.has(ing.name.toLowerCase())
  );
  const haveCount = haveFlags.filter(Boolean).length;
  const total = recipe.ingredients.length;
  const missing = recipe.ingredients.filter((_, i) => !haveFlags[i]);
  const matchRatio = total > 0 ? haveCount / total : 0;

  const [failed, setFailed] = useState(false);

  const addMissing = () => {
    setFailed(false);
    startTransition(async () => {
      const ok = await addMissingToShoppingList(
        missing.map((m) => ({ name: m.name, quantity: m.quantity }))
      );
      if (ok) setAdded(true);
      else setFailed(true);
    });
  };

  return (
    <article className="overflow-hidden rounded-[var(--radius-lg)] bg-white shadow-card">
      {/* Placeholder illustration — swap for real images / 3D food art later */}
      <div className="flex aspect-[4/3] items-center justify-center bg-surface-2">
        <span className="text-[56px] leading-none" aria-hidden>
          🍽️
        </span>
      </div>

      <div className="space-y-4 p-4">
        <div className="flex items-start justify-between gap-2.5">
          <h3 className="text-[18px] font-semibold leading-[24px]">
            {recipe.title}
          </h3>
          <span
            className={`shrink-0 rounded-full px-2.5 py-1 text-[11px] font-semibold ${
              matchRatio >= 0.7
                ? "bg-success-soft text-success"
                : "bg-warning-soft text-warning"
            }`}
          >
            {haveCount}/{total} bahan ada
          </span>
        </div>
        <p className="text-[13px] font-medium leading-[18px] text-ink-3">
          ⏱ {recipe.minutes} min · 🍴 {recipe.servings} orang
        </p>

        <ul className="space-y-1.5">
          {recipe.ingredients.map((ing, i) => (
            <li
              key={ing.name}
              className={`flex items-center gap-2.5 text-[15px] font-medium leading-[22px] ${
                haveFlags[i] ? "text-ink" : "text-ink-2"
              }`}
            >
              <span
                aria-hidden
                className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full ${
                  haveFlags[i]
                    ? "bg-success-soft text-success"
                    : "bg-danger-soft text-danger"
                }`}
              >
                {haveFlags[i] ? (
                  <Check size={13} strokeWidth={2.5} />
                ) : (
                  <Plus size={13} strokeWidth={2.5} />
                )}
              </span>
              <span className="capitalize">{ing.name}</span>
              <span className="ml-auto text-[13px] text-ink-3">
                {ing.quantity}
              </span>
            </li>
          ))}
        </ul>

        {missing.length > 0 && (
          <div className="space-y-2.5">
            <p className="rounded-[var(--radius-sm)] bg-warning-soft px-3 py-2 text-[13px] font-medium leading-[18px]">
              Kurang: {missing.map((m) => m.name).join(", ")}
            </p>
            <button
              type="button"
              disabled={added || isPending}
              onClick={addMissing}
              className={`btn-press flex h-12 w-full items-center justify-center gap-2 rounded-full px-6 text-[15px] font-semibold transition-colors duration-200 ${
                failed
                  ? "bg-danger-soft text-danger"
                  : added
                    ? "bg-success-soft text-success"
                    : "bg-ink text-white"
              }`}
            >
              {failed ? (
                "Gagal — cuba semula"
              ) : added ? (
                <>
                  <Check size={20} strokeWidth={1.75} aria-hidden />
                  Ditambah ke senarai belian
                </>
              ) : isPending ? (
                "Menambah…"
              ) : (
                <>
                  <Plus size={20} strokeWidth={1.75} aria-hidden />
                  Tambah {missing.length} bahan ke senarai
                </>
              )}
            </button>
          </div>
        )}

        <button
          type="button"
          onClick={() => setStepsOpen((v) => !v)}
          aria-expanded={stepsOpen}
          className="flex w-full items-center justify-between text-[13px] font-semibold text-accent"
        >
          {stepsOpen ? "Tutup langkah masak" : "Lihat langkah masak"}
          <ChevronDown
            size={16}
            strokeWidth={1.75}
            aria-hidden
            className={`transition-transform duration-200 ${
              stepsOpen ? "rotate-180" : ""
            }`}
          />
        </button>

        {stepsOpen && (
          <ol className="animate-rise ml-4 list-decimal space-y-1 text-[15px] font-medium leading-[22px] text-ink-2">
            {recipe.steps.map((step) => (
              <li key={step}>{step}</li>
            ))}
          </ol>
        )}
      </div>
    </article>
  );
}
