import { Bookmark, Check, Clock3, Users } from "lucide-react";
import { categoryOf } from "@/lib/categories";
import { heroIngredients, type IngredientStatus } from "@/lib/recipe-parse";
import type { RecipeIngredient, RecipeSuggestion } from "@/lib/types";
import { FoodArt } from "../components/ui/Food";

export type StatusOf = (ingredient: RecipeIngredient) => IngredientStatus;

/** Places on the tile, main ingredient first. */
const SPOTS = [
  { size: 116, at: "top-1/2 left-1/2 -translate-1/2 z-10" },
  { size: 68, at: "bottom-0 left-0" },
  { size: 68, at: "right-0 bottom-0" },
  { size: 54, at: "top-0 left-7" },
  { size: 54, at: "top-0 right-7" },
];

/** The dish drawn from its own ingredients, on the main one's pastel. */
export function RecipeHero({
  recipe,
  className = "",
}: {
  recipe: RecipeSuggestion;
  className?: string;
}) {
  const foods = heroIngredients(recipe, SPOTS.length);
  return (
    <div
      aria-hidden
      className={`flex items-center justify-center ${
        foods.length > 0 ? categoryOf(foods[0]).tile : "bg-surface-2"
      } ${className}`}
    >
      {foods.length > 0 ? (
        <div className="relative h-[152px] w-[264px]">
          {foods.map((name, i) => (
            <span key={name} className={`absolute ${SPOTS[i].at}`}>
              <FoodArt name={name} size={SPOTS[i].size} />
            </span>
          ))}
        </div>
      ) : (
        <FoodArt src="/food/pot-of-food.png" size={116} />
      )}
    </div>
  );
}

export function RecipeMeta({ recipe }: { recipe: RecipeSuggestion }) {
  return (
    <p className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[13px] leading-[18px] font-medium text-ink-2 tabular-nums">
      <span className="flex items-center gap-1.5">
        <Clock3 size={16} aria-hidden />
        {recipe.minutes} minit
      </span>
      <span className="flex items-center gap-1.5">
        <Users size={16} aria-hidden />
        {recipe.servings} orang
      </span>
    </p>
  );
}

export function BookmarkButton({
  title,
  saved,
  onToggle,
  className = "bg-surface hover:bg-surface-2",
}: {
  title: string;
  saved: boolean;
  onToggle: () => void;
  className?: string;
}) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-pressed={saved}
      aria-label={`Simpan resepi ${title}`}
      className={`btn-press flex size-11 shrink-0 items-center justify-center rounded-full text-ink ${className}`}
    >
      <Bookmark size={20} className={saved ? "fill-ink" : ""} aria-hidden />
    </button>
  );
}

export default function RecipeCard({
  recipe,
  statusOf,
  saved,
  onToggleSaved,
  onOpen,
}: {
  recipe: RecipeSuggestion;
  statusOf: StatusOf;
  saved: boolean;
  onToggleSaved: () => void;
  onOpen: () => void;
}) {
  // "secukupnya" items are a reminder, not something that is there or missing
  const counted = recipe.ingredients
    .map((ingredient) => ({ name: ingredient.name, status: statusOf(ingredient) }))
    .filter(({ status }) => status !== "semak");
  const missing = counted.filter(({ status }) => status !== "ada");

  return (
    <article className="relative flex h-full flex-col overflow-hidden rounded-lg bg-white shadow-card">
      <RecipeHero recipe={recipe} className="h-[196px]" />
      <BookmarkButton
        title={recipe.title}
        saved={saved}
        onToggle={onToggleSaved}
        className="absolute top-3 right-3 z-20 bg-white hover:bg-surface"
      />
      <div className="flex flex-1 flex-col p-4">
        <h3 className="text-[18px] leading-6 font-semibold text-balance">
          {/* stretched over the card, so the whole card opens the recipe */}
          <button
            type="button"
            onClick={onOpen}
            className="text-left after:absolute after:inset-0 after:z-10 after:rounded-lg focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:-outline-offset-2 focus-visible:after:outline-accent"
          >
            {recipe.title}
          </button>
        </h3>
        <div className="mt-1.5">
          <RecipeMeta recipe={recipe} />
        </div>
        <div className="mt-auto pt-3">
          <p className="flex items-center gap-1.5 text-[13px] leading-[18px] font-semibold tabular-nums">
            {missing.length === 0 ? (
              <Check size={16} className="text-success" aria-hidden />
            ) : null}
            {counted.length - missing.length}/{counted.length} bahan ada
          </p>
          {missing.length > 0 ? (
            <p className="mt-0.5 line-clamp-2 text-[13px] leading-[18px] text-ink-2">
              Kurang {missing.map(({ name }) => name).join(", ")}
            </p>
          ) : null}
        </div>
      </div>
    </article>
  );
}
