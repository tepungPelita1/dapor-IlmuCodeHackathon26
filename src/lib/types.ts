export type Household = {
  id: string;
  name: string;
  invite_code: string;
  created_at: string;
};

export type Item = {
  id: string;
  household_id: string;
  name: string;
  quantity: number;
  /** Quantity right after the last restock; see stockLevel(). */
  full_quantity: number | null;
  unit: string | null;
  /** Price per unit. */
  price: number | null;
  last_purchased_at: string | null;
  category: string | null;
  created_by: string | null;
  created_at: string;
  updated_at: string;
};

export type ShoppingListItem = {
  id: string;
  shopping_list_id: string;
  name: string;
  quantity: number;
  unit: string | null;
  source: "recipe" | "manual" | "prediction";
  added_by: string | null;
  is_completed: boolean;
  completed_by: string | null;
  created_at: string;
};

export type ParsedReceiptItem = {
  name: string;
  quantity: number;
  unit: string | null;
  /** Line total as printed, not per unit. */
  price: number | null;
};

export type Receipt = {
  id: string;
  household_id: string;
  image_url: string;
  uploaded_by: string | null;
  parsed_json: ParsedReceiptItem[] | null;
  status: "pending" | "reviewed" | "committed" | "failed";
  created_at: string;
};

export const SOURCE_LABEL: Record<ShoppingListItem["source"], string> = {
  recipe: "Resepi",
  manual: "Manual",
  prediction: "Ramalan",
};

/** One ingredient line of a suggested recipe. */
export type RecipeIngredient = {
  name: string;
  quantity: string;
};

/** Recipe suggestion returned by POST /api/suggest-recipes. */
export type RecipeSuggestion = {
  title: string;
  minutes: number;
  servings: number;
  ingredients: RecipeIngredient[];
  steps: string[];
};

/** Normalize item names so the same product merges consistently. */
export function normalizeItemName(name: string): string {
  return name.trim().toLowerCase();
}

export type Member = {
  user_id: string;
  display_name: string | null;
  role: string;
  joined_at: string;
};

/** One shopping trip. `items[].price` is the line total. */
export type Purchase = {
  id: string;
  household_id: string;
  source: "receipt" | "checkout" | "manual";
  receipt_id: string | null;
  total: number;
  item_count: number;
  items: ParsedReceiptItem[];
  created_by: string | null;
  created_at: string;
};

export type SavedRecipe = {
  id: string;
  title: string;
  recipe: RecipeSuggestion;
  created_at: string;
};

/** Every server action returns this; `error` is ready to show in BM. */
export type ActionResult<T = undefined> =
  | { ok: true; data: T }
  | { ok: false; error: string };
