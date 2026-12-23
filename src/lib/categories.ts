// Category tiles per DESIGN.md §2 pastel palette.
// Placeholder for the fuller category→illustration map (Sokongan, feat/shared-ui).

export type Category = {
  slug: string;
  label: string;
  emoji: string;
  tile: string; // tailwind classes for pastel bg
  ink: string; // tailwind classes for text/icon color
  keywords: string[];
};

export const CATEGORIES: Category[] = [
  {
    slug: "daging",
    label: "Daging & ayam",
    emoji: "🍗",
    tile: "bg-meat",
    ink: "text-meat-ink",
    keywords: ["ayam", "daging", "lembu", "kambing", "burger", "sosej", "beef", "chicken"],
  },
  {
    slug: "ikan",
    label: "Ikan & laut",
    emoji: "🐟",
    tile: "bg-fish",
    ink: "text-fish-ink",
    keywords: ["ikan", "kembung", "udang", "sotong", "ketam", "sardin", "tuna", "fish", "prawn"],
  },
  {
    slug: "sayur",
    label: "Sayur & buah",
    emoji: "🥬",
    tile: "bg-veg",
    ink: "text-veg-ink",
    keywords: ["sawi", "tomato", "bawang", "kangkung", "lobak", "timun", "cili", "pisang", "epal", "vegetable"],
  },
  {
    slug: "kering",
    label: "Barang kering",
    emoji: "🍚",
    tile: "bg-dry",
    ink: "text-dry-ink",
    keywords: ["beras", "gula", "tepung", "garam", "mi", "bihun", "minyak", "oat", "rice"],
  },
  {
    slug: "tenusu",
    label: "Tenusu & telur",
    emoji: "🥛",
    tile: "bg-dairy",
    ink: "text-dairy-ink",
    keywords: ["susu", "telur", "mentega", "keju", "yogurt", "krim", "milk", "egg"],
  },
  {
    slug: "sos",
    label: "Sos & perencah",
    emoji: "🥫",
    tile: "bg-sauce",
    ink: "text-sauce-ink",
    keywords: ["sos", "kicap", "serbuk", "perencah", "kerisi", "asa", "cuka", "sauce"],
  },
];

export const OTHER: Category = {
  slug: "lain",
  label: "Lain-lain",
  emoji: "🧺",
  tile: "bg-surface-2",
  ink: "text-ink-2",
  keywords: [],
};

export function categorize(name: string): string {
  const n = name.toLowerCase().trim();
  for (const cat of CATEGORIES) {
    if (cat.keywords.some((kw) => n.includes(kw))) return cat.slug;
  }
  return OTHER.slug;
}
