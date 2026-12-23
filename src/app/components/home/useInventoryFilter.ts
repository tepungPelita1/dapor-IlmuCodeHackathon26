"use client";

import { useState } from "react";
import { useSearchParams } from "next/navigation";
import { CATEGORIES, categorize } from "@/lib/categories";
import { normalizeItemName, type Item } from "@/lib/types";

/** Search text, plus the category a link asked for with ?kategori=. */
export function useInventoryFilter(items: Item[]) {
  const [query, setQuery] = useState("");
  const requested = useSearchParams().get("kategori");
  const category = CATEGORIES.find(({ slug }) => slug === requested) ?? null;
  const search = normalizeItemName(query);

  return {
    query,
    setQuery,
    category,
    shown: items.filter(
      (item) =>
        item.name.toLowerCase().includes(search) &&
        (category === null || categorize(item.name) === category.slug)
    ),
    clear: () => {
      setQuery("");
      window.history.replaceState(null, "", "/");
    },
  };
}
