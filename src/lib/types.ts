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
  unit: string | null;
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
  created_at: string;
};

export type ParsedReceiptItem = {
  name: string;
  quantity: number;
  unit: string | null;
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
