"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { ArrowLeft, Check, Droplets, Plus } from "lucide-react";
import { isWater, type IngredientStatus } from "@/lib/recipe-parse";
import type { RecipeSuggestion } from "@/lib/types";
import Button, { buttonClass } from "../components/ui/Button";
import { FoodTile } from "../components/ui/Food";
import {
  BookmarkButton,
  RecipeHero,
  RecipeMeta,
  type StatusOf,
} from "./RecipeCard";
import { useAddMissing } from "./useAddMissing";

type Props = {
  recipe: RecipeSuggestion;
  statusOf: StatusOf;
  saved: boolean;
  onToggleSaved: () => void;
  onClose: () => void;
};

/** Phone: the body of a Sheet, which already shows the title. */
export function RecipeSheetBody({ recipe, statusOf, saved, onToggleSaved, onClose }: Props) {
  return (
    <div className="space-y-7 pb-2">
      <div>
        <RecipeHero recipe={recipe} className="h-[184px] rounded-lg" />
        <div className="mt-3 flex items-center justify-between gap-3">
          <RecipeMeta recipe={recipe} />
          <BookmarkButton title={recipe.title} saved={saved} onToggle={onToggleSaved} />
        </div>
      </div>
      <Ingredients recipe={recipe} statusOf={statusOf} onClose={onClose} />
      <Steps steps={recipe.steps} />
    </div>
  );
}

/** Desktop: takes over the page, ingredients beside the steps. */
export function RecipePage({ recipe, statusOf, saved, onToggleSaved, onClose }: Props) {
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    window.scrollTo(0, 0);
    heading.current?.focus({ preventScroll: true });
  }, []);

  return (
    <div className="animate-rise">
      <button
        type="button"
        onClick={onClose}
        className={buttonClass("ghost", "sm", "-ml-4")}
      >
        <ArrowLeft size={18} aria-hidden />
        Kembali
      </button>
      <div className="mt-4 grid grid-cols-[360px_minmax(0,1fr)] gap-12">
        <div className="space-y-7">
          <RecipeHero recipe={recipe} className="h-[224px] rounded-xl" />
          <Ingredients recipe={recipe} statusOf={statusOf} onClose={onClose} />
        </div>
        <div className="max-w-[60ch]">
          <div className="flex items-start justify-between gap-6">
            <div className="min-w-0">
              <h1
                ref={heading}
                tabIndex={-1}
                className="text-[28px] leading-[34px] font-bold tracking-[-0.02em] text-balance outline-none"
              >
                {recipe.title}
              </h1>
              <div className="mt-2">
                <RecipeMeta recipe={recipe} />
              </div>
            </div>
            <BookmarkButton title={recipe.title} saved={saved} onToggle={onToggleSaved} />
          </div>
          <div className="mt-8">
            <Steps steps={recipe.steps} />
          </div>
        </div>
      </div>
    </div>
  );
}

function Ingredients({
  recipe,
  statusOf,
  onClose,
}: Pick<Props, "recipe" | "statusOf" | "onClose">) {
  const withStatus = (...wanted: IngredientStatus[]) =>
    recipe.ingredients.filter((ingredient) => wanted.includes(statusOf(ingredient)));
  const missing = withStatus("kurang");
  const toBuy = withStatus("kurang", "senarai");
  const inStock = withStatus("ada");
  const toCheck = withStatus("semak");

  const { addMissing, pending } = useAddMissing(missing, onClose);

  return (
    <section>
      <h2 className="text-[18px] leading-6 font-semibold">Bahan</h2>

      {toBuy.length > 0 ? (
        <>
          <Group title="Perlu beli" ingredients={toBuy} statusOf={statusOf} />
          <div className="mt-3">
            {missing.length > 0 ? (
              <Button onClick={addMissing} pending={pending} className="w-full">
                <Plus size={20} aria-hidden />
                {pending ? "Menambah…" : `Tambah ${missing.length} bahan ke senarai`}
              </Button>
            ) : (
              <Link
                href="/senarai"
                onClick={onClose}
                className={buttonClass("secondary", "lg", "w-full")}
              >
                Buka senarai belian
              </Link>
            )}
          </div>
        </>
      ) : (
        <p className="mt-3 flex items-center gap-2 rounded-md bg-success-soft px-4 py-3 text-[15px] leading-[22px] font-medium">
          <Check size={18} className="shrink-0 text-success" aria-hidden />
          {toCheck.length > 0 ? "Semua bahan utama ada" : "Semua bahan ada. Boleh terus masak."}
        </p>
      )}

      {inStock.length > 0 ? (
        <Group title="Ada di dapur" ingredients={inStock} statusOf={statusOf} />
      ) : null}
      {toCheck.length > 0 ? (
        <Group
          title="Secukupnya sahaja, semak di dapur"
          ingredients={toCheck}
          statusOf={statusOf}
        />
      ) : null}
    </section>
  );
}

const STATUS_NOTE: Partial<Record<IngredientStatus, string>> = {
  senarai: "Dalam senarai",
  kurang: "Kurang",
};

function Group({
  title,
  ingredients,
  statusOf,
}: {
  title: string;
  ingredients: RecipeSuggestion["ingredients"];
  statusOf: StatusOf;
}) {
  return (
    <div className="mt-5 first-of-type:mt-3">
      <h3 className="text-[13px] leading-[18px] font-medium text-ink-2 tabular-nums">
        {title} ({ingredients.length})
      </h3>
      <ul className="mt-1.5">
        {ingredients.map((ingredient) => {
          const status = statusOf(ingredient);
          const note = STATUS_NOTE[status];
          return (
            <li key={ingredient.name} className="flex min-h-14 items-center gap-3 py-1.5">
              {isWater(ingredient.name) ? (
                <span className="flex size-11 shrink-0 items-center justify-center rounded-sm bg-fish text-fish-ink">
                  <Droplets size={22} aria-hidden />
                </span>
              ) : (
                <FoodTile name={ingredient.name} />
              )}
              <div className="min-w-0 flex-1">
                <p className="text-[15px] leading-[22px] font-medium break-words first-letter:uppercase">
                  {ingredient.name}
                </p>
                {ingredient.quantity ? (
                  <p className="text-[13px] leading-[18px] text-ink-2 tabular-nums">
                    {ingredient.quantity}
                  </p>
                ) : null}
              </div>
              {status === "ada" ? (
                <span className="flex shrink-0 items-center gap-1 text-[13px] font-medium text-ink-2">
                  <Check size={16} className="text-success" aria-hidden />
                  Ada
                </span>
              ) : note ? (
                <span
                  className={`shrink-0 text-[13px] font-medium ${
                    status === "kurang" ? "text-warning" : "text-accent-ink"
                  }`}
                >
                  {note}
                </span>
              ) : null}
            </li>
          );
        })}
      </ul>
    </div>
  );
}

function Steps({ steps }: { steps: string[] }) {
  return (
    <section>
      <h2 className="text-[18px] leading-6 font-semibold">Cara memasak</h2>
      <ol className="mt-4 space-y-5">
        {steps.map((step, i) => (
          <li key={i} className="flex gap-4">
            <span
              aria-hidden
              className="flex size-8 shrink-0 items-center justify-center rounded-full bg-surface-2 text-[15px] font-bold tabular-nums"
            >
              {i + 1}
            </span>
            <p className="min-w-0 pt-0.5 text-[17px] leading-7 break-words">{step}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}
