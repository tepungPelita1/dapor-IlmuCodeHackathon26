// Pure recipe logic: reading the model's reply and comparing a recipe with
// the kitchen. Relative .ts imports so `npm test` can load it directly.
import { categorize, foodArt, sameFood, type CategorySlug } from "./food-art.ts";
import { parseQuantity, plainNumbers } from "./format.ts";
import type { RecipeIngredient, RecipeSuggestion } from "./types.ts";

type Json = Record<string, unknown>;

const isObject = (value: unknown): value is Json =>
  typeof value === "object" && value !== null && !Array.isArray(value);

const clean = (value: unknown, max: number): string =>
  typeof value === "string" || typeof value === "number"
    ? String(value).replace(/\s+/g, " ").trim().slice(0, max)
    : "";

// ---------------------------------------------------------------- extraction

/** Index of the bracket closing the one at `start`, or -1. Skips strings. */
function closingIndex(text: string, start: number): number {
  let depth = 0;
  let inString = false;
  for (let i = start; i < text.length; i++) {
    const c = text[i];
    if (inString) {
      if (c === "\\") i++;
      else if (c === '"') inString = false;
    } else if (c === '"') inString = true;
    else if (c === "{" || c === "[") depth++;
    else if ((c === "}" || c === "]") && --depth === 0) return i;
  }
  return -1;
}

function tryJson(text: string): unknown {
  // models like to leave a comma before the closing bracket
  for (const candidate of [text, text.replace(/,(\s*[}\]])/g, "$1")]) {
    try {
      return JSON.parse(candidate);
    } catch {
      // next candidate
    }
  }
  return undefined;
}

/**
 * Raw recipe objects in a chat reply. Copes with `<think>` blocks, code
 * fences, prose around the JSON, a bare array, and a reply cut off midway
 * (the recipes that arrived whole are kept).
 */
export function extractRecipes(reply: string): unknown[] {
  const text = reply
    .replace(/<think>[\s\S]*?<\/think>/gi, "")
    .replace(/^[\s\S]*<\/think>/i, "")
    .slice(0, 60_000);

  const loose: unknown[] = [];
  let unclosed = 0;
  for (let i = 0; i < text.length && unclosed < 50; i++) {
    if (text[i] !== "{" && text[i] !== "[") continue;
    const end = closingIndex(text, i);
    if (end === -1) {
      unclosed++;
      continue;
    }
    const value = tryJson(text.slice(i, end + 1));
    if (value === undefined) continue;
    if (isObject(value) && Array.isArray(value.recipes)) return value.recipes;
    if (Array.isArray(value) && value.some((v) => isObject(v) && "ingredients" in v)) {
      return value;
    }
    if (isObject(value) && "ingredients" in value) loose.push(value);
    i = end;
  }
  return loose;
}

// ---------------------------------------------------------------- validation

/** 40, "40", "30-40 minit" → whole number within range, else null. */
function wholeNumber(value: unknown, max: number): number | null {
  const found = clean(value, 40).match(/\d+(?:\.\d+)?/g);
  const n = found ? Math.round(Number(found[found.length - 1])) : NaN;
  return n >= 1 && n <= max ? n : null;
}

/** Like wholeNumber, but "1 jam 30 minit" is 90. */
function cookingMinutes(value: unknown): number | null {
  const text = plainNumbers(clean(value, 40).toLowerCase());
  const hours = text.match(/(\d+(?:[.,]\d+)?|setengah|separuh)\s*(?:jam|hours?|hrs?|h)\b/);
  if (!hours) return wholeNumber(value, 600);
  const count = Number(hours[1].replace(",", "."));
  const rest = text.slice(hours.index! + hours[0].length);
  const extra = /setengah|separuh/.test(rest) ? 30 : Number(rest.match(/\d+/)?.[0] ?? 0);
  return wholeNumber((Number.isNaN(count) ? 0.5 : count) * 60 + extra, 600);
}

/**
 * Strict: a recipe missing its title, time, servings, ingredients or steps
 * is rejected, never padded with made-up values. Also used on recipes read
 * back from storage and the database.
 */
export function normalizeRecipe(raw: unknown): RecipeSuggestion | null {
  if (!isObject(raw)) return null;
  const title = clean(raw.title, 100);
  const minutes = cookingMinutes(raw.minutes);
  const servings = wholeNumber(raw.servings, 50);

  const seen = new Set<string>();
  const ingredients: RecipeIngredient[] = [];
  for (const entry of Array.isArray(raw.ingredients) ? raw.ingredients : []) {
    if (!isObject(entry)) continue;
    const name = clean(entry.name, 60);
    const key = name.toLowerCase();
    if (!name || seen.has(key)) continue;
    seen.add(key);
    ingredients.push({ name, quantity: clean(entry.quantity, 60) });
  }

  const steps = (Array.isArray(raw.steps) ? raw.steps : [])
    .filter((step) => typeof step === "string")
    // the UI numbers them
    .map((step) => clean(step, 600).replace(/^(?:langkah\s*)?\d+\s*[.:)]\s+/i, ""))
    .filter(Boolean);

  if (!title || !minutes || !servings || !ingredients.length || !steps.length) {
    return null;
  }
  return {
    title,
    minutes,
    servings,
    ingredients: ingredients.slice(0, 30),
    steps: steps.slice(0, 20),
  };
}

export function normalizeRecipes(raw: unknown): RecipeSuggestion[] {
  const byTitle = new Map<string, RecipeSuggestion>();
  for (const entry of Array.isArray(raw) ? raw : []) {
    const recipe = normalizeRecipe(entry);
    if (recipe && !byTitle.has(recipe.title.toLowerCase())) {
      byTitle.set(recipe.title.toLowerCase(), recipe);
    }
  }
  return [...byTitle.values()];
}

const NOT_HALAL =
  /\b(babi|khinzir|pork|lard|arak|wain|wine|bir|beer|rum|sake|mirin|brandy|whisk(?:e)?y|vodka|shaoxing|angciu)\b/i;
// fine when made from something else ("bacon lembu", "turkey ham")
const PORK_CUT = /\b(bacon|ham)\b/i;
const HALAL_MEAT = /\b(ayam|chicken|lembu|beef|daging|turkey|itik|kambing|halal)\b/i;

export function isHalal(text: string): boolean {
  return !NOT_HALAL.test(text) && (!PORK_CUT.test(text) || HALAL_MEAT.test(text));
}

const recipeIsHalal = (recipe: RecipeSuggestion) =>
  [recipe.title, ...recipe.ingredients.map((i) => i.name), ...recipe.steps].every(isHalal);

/** Model reply → at most 3 valid, halal recipes. */
export function parseRecipeReply(reply: string): RecipeSuggestion[] {
  return normalizeRecipes(extractRecipes(reply)).filter(recipeIsHalal).slice(0, 3);
}

export const MAX_FOCUS = 5;
export const QUICK_MINUTES = 30;

export type RecipeRequest = { focusIds: string[]; maxMinutes: number | null };

/** Body of POST /api/suggest-recipes, or null when malformed. */
export function parseRecipeRequest(body: unknown): RecipeRequest | null {
  if (!isObject(body)) return null;
  const { focusIds = [], maxMinutes = null } = body;
  if (
    !Array.isArray(focusIds) ||
    focusIds.length > MAX_FOCUS ||
    !focusIds.every((id) => typeof id === "string")
  ) {
    return null;
  }
  if (maxMinutes !== null && maxMinutes !== QUICK_MINUTES) return null;
  return { focusIds, maxMinutes };
}

// ---------------------------------------------------- recipe versus kitchen

const NON_FOOD_ART = new Set(["soap", "sponge", "roll-of-paper", "lotion-bottle"]);

/** Pantry items worth offering to the chef: not the dish soap, not pork. */
export function canCookWith(name: string): boolean {
  const art = foodArt(name).slice("/food/".length, -".png".length);
  return !NON_FOOD_ART.has(art) && isHalal(name);
}

/** Tap water and ice: every kitchen has them, no pantry lists them. */
export function isWater(name: string): boolean {
  return /^(?:(?:kiub|ketulan) )?(?:air|ais)(?: (?:masak|suam|sejuk|panas|mendidih|kosong|biasa|paip|bersih|batu|secukupnya))*$/.test(
    name.toLowerCase().replace(/\(.*?\)/g, " ").replace(/\s+/g, " ").trim()
  );
}

/**
 * ada = in stock; senarai = on the shopping list; kurang = has to be bought;
 * semak = "secukupnya" of something not recorded. Nobody scans their salt, so
 * that is a reminder to check, not a shopping item.
 */
export type IngredientStatus = "ada" | "senarai" | "kurang" | "semak";

export function ingredientStatus(
  ingredient: RecipeIngredient,
  inStock: string[],
  onList: string[]
): IngredientStatus {
  const { name, quantity } = ingredient;
  if (isWater(name) || inStock.some((item) => sameFood(item, name))) return "ada";
  if (onList.some((item) => sameFood(item, name))) return "senarai";
  return /secukup|sedikit|secubit|ikut (?:rasa|suka)/i.test(`${quantity} ${name}`)
    ? "semak"
    : "kurang";
}

/**
 * What to write on the shopping list. Shops sell "500 g", not "2 sudu besar"
 * or "3 cawan": kitchen measures become one of the item.
 */
export function toShoppingItem({ name, quantity }: RecipeIngredient) {
  const parsed = parseQuantity(quantity);
  const unit = parsed.unit?.split(/[,(]/)[0].trim().slice(0, 20) || null;
  if (unit && /^(?:sudu|camca|cawan|cubit|titik|hiris|ulas|helai|inci|cm|sd[btk]|tbsp|tsp|cup)/i.test(unit)) {
    return { name, quantity: 1, unit: null };
  }
  return { name, quantity: parsed.quantity, unit };
}

const HERO_ORDER: CategorySlug[] = ["daging", "ikan", "tenusu", "sayur", "kering", "sos"];

/**
 * Ingredients to picture on the recipe card, main one first: food named in
 * the title leads ("Sup ayam" → ayam), then protein before vegetables before
 * dry goods. One entry per illustration.
 */
export function heroIngredients(recipe: RecipeSuggestion, max = 5): string[] {
  const titleWords = new Set(recipe.title.toLowerCase().split(/[^a-z]+/));
  const byArt = new Map<string, { name: string; rank: number }>();
  for (const { name } of recipe.ingredients) {
    const category = categorize(name);
    if (category === "lain" || isWater(name)) continue;
    const inTitle = titleWords.has(name.toLowerCase().split(/[^a-z]+/)[0]);
    const rank = HERO_ORDER.indexOf(category) - (inTitle ? HERO_ORDER.length : 0);
    const art = foodArt(name);
    if (art === "/food/salt.png") continue; // seasoning says nothing about a dish
    const known = byArt.get(art);
    if (!known || rank < known.rank) byArt.set(art, { name, rank });
  }
  return [...byArt.values()]
    .sort((a, b) => a.rank - b.rank)
    .slice(0, max)
    .map((entry) => entry.name);
}
