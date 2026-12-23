"use client";

import { useState } from "react";
import Link from "next/link";
import { ScanLine } from "lucide-react";
import { ingredientStatus, QUICK_MINUTES } from "@/lib/recipe-parse";
import type { RecipeSuggestion } from "@/lib/types";
import Button, { buttonClass, chipClass } from "../components/ui/Button";
import EmptyState from "../components/ui/EmptyState";
import PageHeader from "../components/ui/PageHeader";
import Sheet from "../components/ui/Sheet";
import LoadingRecipes from "./LoadingRecipes";
import PantryPicker, { type PantryItem } from "./PantryPicker";
import RecipeCard, { type StatusOf } from "./RecipeCard";
import { RecipePage, RecipeSheetBody } from "./RecipeDetail";
import { useOpenRecipe } from "./useOpenRecipe";
import { useSavedRecipes } from "./useSavedRecipes";
import { useSuggestions } from "./useSuggestions";

export default function ResepiClient({
  householdId,
  pantry,
  listed,
  saved: savedOnServer,
  chefReady,
}: {
  householdId: string;
  /** In stock and edible. */
  pantry: PantryItem[];
  /** Names on the shopping list, bought or not. */
  listed: string[];
  saved: RecipeSuggestion[];
  /** False when no AI key is set: only saved recipes work. */
  chefReady: boolean;
}) {
  const suggestions = useSuggestions(householdId);
  const { recipes, loading, error, secondsLeft } = suggestions;

  const { saved, isSaved, toggleSaved } = useSavedRecipes(savedOnServer);
  const { root, recipe: open, isDesktop, openRecipe, closeRecipe } = useOpenRecipe();

  const [tab, setTab] = useState<"cadangan" | "disimpan">(
    chefReady ? "cadangan" : "disimpan"
  );
  const [picking, setPicking] = useState(false);
  const [picked, setPicked] = useState<string[]>([]);
  const [quick, setQuick] = useState(false);

  // something picked earlier may have been used up since
  const focus = pantry.filter((item) => picked.includes(item.id));

  const stockNames = pantry.map((item) => item.name);
  const statusOf: StatusOf = (ingredient) =>
    ingredientStatus(ingredient, stockNames, listed);

  const suggest = async () => {
    window.scrollTo(0, 0);
    const arrived = await suggestions.request(
      focus.map((item) => item.id),
      quick ? QUICK_MINUTES : null
    );
    if (arrived) setPicking(false);
  };

  const detail = open
    ? {
        recipe: open,
        statusOf,
        saved: isSaved(open),
        onToggleSaved: () => toggleSaved(open),
        onClose: closeRecipe,
      }
    : null;

  const cards = (list: RecipeSuggestion[]) => (
    <ul className="grid gap-5 lg:grid-cols-3">
      {list.map((recipe) => (
        <li key={recipe.title} className="min-w-0 animate-rise">
          <RecipeCard
            recipe={recipe}
            statusOf={statusOf}
            saved={isSaved(recipe)}
            onToggleSaved={() => toggleSaved(recipe)}
            onOpen={() => openRecipe(recipe)}
          />
        </li>
      ))}
    </ul>
  );

  const showResults = recipes.length > 0 && !picking;

  let content;
  if (tab === "disimpan") {
    content =
      saved.length > 0 ? (
        cards(saved)
      ) : (
        <EmptyState
          art="/food/pot-of-food.png"
          title="Belum ada resepi disimpan"
          body="Tekan tanda buku pada resepi yang keluarga suka. Semua ahli dapur boleh lihat."
        >
          <Button variant="secondary" onClick={() => setTab("cadangan")}>
            Cari resepi
          </Button>
        </EmptyState>
      );
  } else if (!chefReady) {
    content = (
      <EmptyState
        art="/food/pot-of-food.png"
        title="Cadangan resepi belum tersedia"
        body="Buat masa ini, hanya resepi yang sudah disimpan boleh dibuka."
      >
        <Button variant="secondary" onClick={() => setTab("disimpan")}>
          Lihat resepi disimpan
        </Button>
      </EmptyState>
    );
  } else if (loading) {
    content = <LoadingRecipes itemCount={pantry.length} onCancel={suggestions.cancel} />;
  } else if (showResults) {
    content = (
      <>
        <div className="mb-4 flex items-center justify-between gap-3">
          <h2 className="text-[20px] leading-6 font-bold tabular-nums">
            {recipes.length} cadangan untuk anda
          </h2>
          <Button variant="secondary" size="sm" onClick={() => setPicking(true)}>
            Cari lain
          </Button>
        </div>
        {cards(recipes)}
        <p className="mt-6 text-[15px] leading-5 text-ink-2">
          Dicadang oleh AI. Semak bahan jika ada alahan dalam keluarga.
        </p>
      </>
    );
  } else if (pantry.length === 0) {
    content = (
      <EmptyState
        art="/food/basket.png"
        title="Belum ada bahan untuk dimasak"
        body="Imbas resit barang dapur dulu, nanti chef cadangkan resepi yang sesuai."
      >
        <Link href="/scan" className={buttonClass()}>
          <ScanLine size={20} aria-hidden />
          Imbas resit
        </Link>
      </EmptyState>
    );
  } else {
    content = (
      <PantryPicker
        pantry={pantry}
        focusIds={focus.map((item) => item.id)}
        onFocusChange={setPicked}
        quick={quick}
        onQuickChange={setQuick}
        secondsLeft={secondsLeft}
        onSubmit={suggest}
      />
    );
  }

  const tabButton = (value: typeof tab, label: string) => (
    <button
      type="button"
      aria-pressed={tab === value}
      onClick={() => setTab(value)}
      className={chipClass(tab === value, "tabular-nums")}
    >
      {label}
    </button>
  );

  const fullPage = isDesktop && detail !== null;

  return (
    <div ref={root}>
      {fullPage ? <RecipePage {...detail} /> : null}

      {/* hidden, not removed: closing a recipe returns to the same spot */}
      <div hidden={fullPage}>
        <PageHeader title="Masak apa hari ini?" />
        <div role="group" aria-label="Paparan resepi" className="mt-5 flex gap-2">
          {tabButton("cadangan", "Cadangan")}
          {tabButton(
            "disimpan",
            saved.length > 0 ? `Disimpan (${saved.length})` : "Disimpan"
          )}
        </div>
        {tab === "cadangan" && error && !loading ? (
          <div
            role="alert"
            className="mt-5 flex animate-rise flex-wrap items-center justify-between gap-x-4 gap-y-2 rounded-md bg-danger-soft px-4 py-3 text-[16px] leading-[22px] font-medium"
          >
            {error.message}
            {error.signedOut ? (
              <a href="/login" className="py-2 font-semibold underline">
                Log masuk
              </a>
            ) : null}
          </div>
        ) : null}
        {tab === "cadangan" && picking && recipes.length > 0 && !loading ? (
          <Button
            variant="ghost"
            size="sm"
            className="mt-4 -mb-3 -ml-4"
            onClick={() => setPicking(false)}
          >
            Kembali ke {recipes.length} cadangan tadi
          </Button>
        ) : null}
        <div className="mt-7">{content}</div>
      </div>

      <Sheet
        open={detail !== null && !isDesktop}
        onClose={closeRecipe}
        title={open?.title ?? "Resepi"}
      >
        {detail ? <RecipeSheetBody {...detail} /> : null}
      </Sheet>
    </div>
  );
}
