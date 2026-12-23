// The kinds of food, in the order lists show them.
import { categorize, type CategorySlug } from "./food-art";

export { categorize };
export type { CategorySlug };

export type Category = {
  slug: CategorySlug;
  label: string;
  art: string;
};

export const CATEGORIES: Category[] = [
  { slug: "daging", label: "Daging & ayam", art: "/food/poultry-leg.png" },
  { slug: "ikan", label: "Ikan & laut", art: "/food/fish.png" },
  { slug: "sayur", label: "Sayur & buah", art: "/food/leafy-green.png" },
  { slug: "kering", label: "Barang kering", art: "/food/cooked-rice.png" },
  { slug: "tenusu", label: "Tenusu & telur", art: "/food/glass-of-milk.png" },
  { slug: "sos", label: "Sos & perencah", art: "/food/jar.png" },
  { slug: "lain", label: "Lain-lain", art: "/food/basket.png" },
];

const BY_SLUG = new Map(CATEGORIES.map((c) => [c.slug, c]));

export function categoryOf(name: string): Category {
  return BY_SLUG.get(categorize(name))!;
}
