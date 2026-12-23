import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { requireHousehold } from "@/lib/household";
import { CATEGORIES, categorize } from "@/lib/categories";
import { canCookWith, normalizeRecipe } from "@/lib/recipe-parse";
import type { RecipeSuggestion } from "@/lib/types";
import AppShell from "../components/AppShell";
import type { PantryItem } from "./PantryPicker";
import ResepiClient from "./ResepiClient";

// reads the auth session and inventory: dynamic by nature
export const instant = false;

export const metadata: Metadata = { title: "Resepi" };

const SHELF_ORDER = CATEGORIES.map((category) => category.slug);

export default async function ResepiPage() {
  const household = await requireHousehold();
  const supabase = await createClient();

  const [items, saved, listed] = await Promise.all([
    supabase
      .from("items")
      .select("id, name, quantity, unit, full_quantity")
      .eq("household_id", household.id)
      .gt("quantity", 0)
      .order("name"),
    supabase
      .from("saved_recipes")
      .select("title, recipe")
      .eq("household_id", household.id)
      .order("created_at", { ascending: false }),
    supabase
      .from("shopping_list_items")
      .select("name, shopping_lists!inner(household_id)")
      .eq("shopping_lists.household_id", household.id),
  ]);

  // an outage must not look like an empty kitchen: error.tsx takes over
  if (items.error) throw new Error(`resepi items: ${items.error.message}`);
  if (saved.error) throw new Error(`resepi saved: ${saved.error.message}`);
  if (listed.error) throw new Error(`resepi list: ${listed.error.message}`);

  const shelf = (name: string) => SHELF_ORDER.indexOf(categorize(name));
  const pantry = (items.data as PantryItem[])
    .filter((item) => canCookWith(item.name))
    .sort((a, b) => shelf(a.name) - shelf(b.name));

  // the row's title is what unsaveRecipe deletes by, so it wins over the JSON
  const savedRecipes = saved.data.flatMap((row): RecipeSuggestion[] => {
    const recipe = normalizeRecipe(row.recipe);
    return recipe ? [{ ...recipe, title: row.title }] : [];
  });

  return (
    <AppShell>
      <ResepiClient
        householdId={household.id}
        pantry={pantry}
        listed={listed.data.map((row) => row.name)}
        saved={savedRecipes}
      />
    </AppShell>
  );
}
