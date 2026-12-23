// Category tiles per DESIGN.md §2 pastel palette.
import { categorize, type CategorySlug } from "./food-art";

export { categorize };
export type { CategorySlug };

export type Category = {
  slug: CategorySlug;
  label: string;
  art: string;
  /** pastel background class */
  tile: string;
  /** readable text class on that background */
  ink: string;
};

export const CATEGORIES: Category[] = [
  { slug: "daging", label: "Daging & ayam", art: "/food/poultry-leg.png", tile: "bg-meat", ink: "text-meat-ink" },
  { slug: "ikan", label: "Ikan & laut", art: "/food/fish.png", tile: "bg-fish", ink: "text-fish-ink" },
  { slug: "sayur", label: "Sayur & buah", art: "/food/leafy-green.png", tile: "bg-veg", ink: "text-veg-ink" },
  { slug: "kering", label: "Barang kering", art: "/food/cooked-rice.png", tile: "bg-dry", ink: "text-dry-ink" },
  { slug: "tenusu", label: "Tenusu & telur", art: "/food/glass-of-milk.png", tile: "bg-dairy", ink: "text-dairy-ink" },
  { slug: "sos", label: "Sos & perencah", art: "/food/jar.png", tile: "bg-sauce", ink: "text-sauce-ink" },
  { slug: "lain", label: "Lain-lain", art: "/food/basket.png", tile: "bg-surface-2", ink: "text-ink-2" },
];

const BY_SLUG = new Map(CATEGORIES.map((c) => [c.slug, c]));

export function categoryOf(name: string): Category {
  return BY_SLUG.get(categorize(name))!;
}
