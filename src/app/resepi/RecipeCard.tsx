import { Bookmark, Check, Clock3, Users } from "lucide-react";
import { heroIngredients, type IngredientStatus } from "@/lib/recipe-parse";
import type { RecipeIngredient, RecipeSuggestion } from "@/lib/types";
import Container from "../components/pantry/Container";
import Plank from "../components/pantry/Plank";
import { FoodArt } from "../components/ui/Food";

export type StatusOf = (ingredient: RecipeIngredient) => IngredientStatus;

/** The dish's main ingredients, standing on a shelf. */
export function RecipeHero({
  recipe,
  className = "",
}: {
  recipe: RecipeSuggestion;
  className?: string;
}) {
  const foods = heroIngredients(recipe, 4);
  return (
    <div aria-hidden className={className}>
      <div className="flex items-end justify-around gap-1 px-3">
        {foods.length > 0 ? (
          foods.map((name) => (
            <Container key={name} name={name} className="block h-auto w-[23%] max-w-[92px]" />
          ))
        ) : (
          <FoodArt src="/food/pot-of-food.png" size={92} />
        )}
      </div>
      <Plank />
    </div>
  );
}

export function RecipeMeta({ recipe }: { recipe: RecipeSuggestion }) {
  return (
    <p className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[15px] leading-5 font-medium text-ink-2 tabular-nums">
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
  className = "border-2 border-line bg-white hover:border-accent",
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
      className={`btn-press flex size-11 shrink-0 items-center justify-center rounded-md text-ink ${className}`}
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
      <RecipeHero recipe={recipe} className="pt-6" />
      <BookmarkButton
        title={recipe.title}
        saved={saved}
        onToggle={onToggleSaved}
        className="absolute right-2 bottom-2 z-20 bg-white hover:bg-surface"
      />
      <div className="flex flex-1 flex-col p-4 pt-5">
        <h3 className="text-[21px] leading-[25px] font-bold text-balance">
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
        <div className="mt-auto pt-3 pr-10">
          <p className="flex items-center gap-1.5 text-[15px] leading-5 font-semibold tabular-nums">
            {missing.length === 0 ? (
              <Check size={16} className="text-success" aria-hidden />
            ) : null}
            {counted.length - missing.length}/{counted.length} bahan ada
          </p>
          {missing.length > 0 ? (
            <p className="mt-0.5 line-clamp-2 text-[15px] leading-5 text-ink-2">
              Kurang {missing.map(({ name }) => name).join(", ")}
            </p>
          ) : null}
        </div>
      </div>
    </article>
  );
}
