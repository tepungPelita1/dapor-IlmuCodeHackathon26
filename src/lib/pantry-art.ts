// Decides how an item is drawn on the shelf: which container, what colour,
// how many pieces and how full. Relative .ts import so `node --test` loads it.
import { categorize, foodArt } from "./food-art.ts";

/** Loose food shown in an enamel bowl. */
export type Produce =
  | "round" | "leaf" | "stalk" | "chicken" | "meat" | "fish" | "prawn"
  | "banana" | "long" | "chili" | "noodle";

export type Look =
  | { kind: "bowl"; produce: Produce; fill: string; shade: string }
  | { kind: "jar" | "bottle" | "carton" | "tin" | "packet"; fill: string }
  | { kind: "sack" | "eggs" | "milk" | "butter" | "cheese" | "loaf" | "roll" };

export type Stock = {
  look: Look;
  /** Nothing left: drawn as a dashed outline. */
  empty: boolean;
  /** 0–1, how full the (last) container is. */
  level: number;
  /** Containers or pieces to draw, already capped to what fits. */
  count: number;
};

const bowl = (produce: Produce, fill: string, shade: string): Look => ({
  kind: "bowl", produce, fill, shade,
});

// Same picture in food-art, different thing on a shelf.
const BY_NAME: [RegExp, Look][] = [
  [/\bkicap\b/, { kind: "bottle", fill: "#3b1d12" }],
  [/\b(sos|sauce|sambal)\b/, { kind: "bottle", fill: "#c8321f" }],
  [/\b(minyak|oil)\b/, { kind: "bottle", fill: "#efb52e" }],
  [/\b(cuka|vinegar)\b/, { kind: "bottle", fill: "#e9e2c8" }],
  [/\b(sirap|kordial)\b/, { kind: "bottle", fill: "#d8264a" }],
  [/\bsantan\b/, { kind: "carton", fill: "#5da04f" }],
  [/\bgula\b/, { kind: "jar", fill: "#fff3d6" }],
  [/\bbelacan\b/, { kind: "jar", fill: "#7b3f35" }],
];

const BY_ART: Record<string, Look> = {
  "poultry-leg": bowl("chicken", "#e79a5b", "#c9763a"),
  "cut-of-meat": bowl("meat", "#c94a45", "#9f3431"),
  "meat-on-bone": bowl("meat", "#b9574a", "#8f3d33"),
  bacon: { kind: "packet", fill: "#d9695a" },

  fish: bowl("fish", "#a9c3d8", "#456c91"),
  shrimp: bowl("prawn", "#f08a63", "#cf6340"),
  crab: bowl("prawn", "#e0573a", "#b63e26"),
  squid: bowl("prawn", "#e9c9d3", "#c69bab"),
  oden: { kind: "packet", fill: "#e8b777" },
  "canned-food": { kind: "tin", fill: "#d3362d" },

  "leafy-green": bowl("leaf", "#46994d", "#2f7d3b"),
  broccoli: bowl("leaf", "#4f9a4a", "#357a35"),
  herb: bowl("stalk", "#8dba5b", "#5f9440"),
  "pea-pod": bowl("stalk", "#6fb04a", "#4a8a32"),
  tomato: bowl("round", "#dd3f31", "#b32b22"),
  garlic: bowl("round", "#f1e7dc", "#d3c0b0"),
  onion: bowl("round", "#a8486b", "#84324f"),
  potato: bowl("round", "#cfa56b", "#a98048"),
  mushroom: bowl("round", "#e3d3bf", "#bda588"),
  "bell-pepper": bowl("round", "#e8a02a", "#c07d14"),
  "ginger-root": bowl("round", "#d9ae72", "#b48748"),
  "hot-pepper": bowl("chili", "#d92f25", "#a92119"),
  carrot: bowl("long", "#ec7f2c", "#c8611a"),
  cucumber: bowl("long", "#5f9e4b", "#417a33"),
  eggplant: bowl("long", "#5d3a78", "#43285a"),
  "ear-of-corn": bowl("long", "#f2c437", "#cf9f1c"),
  banana: bowl("banana", "#ffdd55", "#e9b92a"),
  "red-apple": bowl("round", "#d13a35", "#a52822"),
  grapes: bowl("round", "#7b4a93", "#5b3370"),
  watermelon: bowl("round", "#4d9a55", "#33763c"),
  mango: bowl("round", "#f4b23b", "#d58d1d"),
  pineapple: bowl("round", "#e6ab34", "#bb8420"),
  lemon: bowl("round", "#f7dc4a", "#d9ba26"),
  lime: bowl("round", "#8fbf45", "#6b982b"),
  tangerine: bowl("round", "#f08c2b", "#cc6d14"),
  avocado: bowl("round", "#5d8240", "#42612b"),
  coconut: bowl("round", "#8a5a3a", "#653e25"),

  "cooked-rice": { kind: "sack" },
  "sheaf-of-rice": { kind: "sack" },
  salt: { kind: "jar", fill: "#ffffff" },
  spaghetti: bowl("noodle", "#f2c640", "#d9a61f"),
  "steaming-bowl": { kind: "packet", fill: "#f0a92b" },
  bread: { kind: "loaf" },
  cookie: { kind: "packet", fill: "#c98d4c" },
  "chocolate-bar": { kind: "tin", fill: "#2f7a46" },
  peanuts: { kind: "jar", fill: "#d9a35c" },
  beans: { kind: "jar", fill: "#e9b84a" },
  "hot-beverage": { kind: "jar", fill: "#5e3218" },
  "teacup-without-handle": { kind: "jar", fill: "#7d4a24" },
  "beverage-box": { kind: "carton", fill: "#f08c2b" },

  egg: { kind: "eggs" },
  "glass-of-milk": { kind: "milk" },
  butter: { kind: "butter" },
  "cheese-wedge": { kind: "cheese" },
  "cup-with-straw": { kind: "tin", fill: "#8ab6e6" },

  "honey-pot": { kind: "jar", fill: "#e59a1f" },
  "curry-rice": { kind: "jar", fill: "#d98a25" },
  jar: { kind: "jar", fill: "#b9402f" },

  soap: { kind: "bottle", fill: "#5aa7d8" },
  "lotion-bottle": { kind: "bottle", fill: "#e8b8cb" },
  sponge: { kind: "packet", fill: "#f0d04a" },
  "roll-of-paper": { kind: "roll" },
};

// Bulk food with no restock on record is drawn against a typical container.
const FULL: Record<string, number> = {
  kg: 2, l: 2, liter: 2, litre: 2, g: 1000, gram: 1000, ml: 1000,
};
const FULL_SACK_KG = 5;

// how many of each fit in the picture
const MAX: Partial<Record<Look["kind"], number>> = { eggs: 12, carton: 3, bowl: 6 };

function lookOf(name: string): Look {
  const lower = name.toLowerCase();
  const named = BY_NAME.find(([pattern]) => pattern.test(lower));
  // "ikan masak sambal" is still fish, so the name rule must agree
  // with the head noun: only sauces and dry goods come in bottles and jars
  if (named && ["sos", "kering"].includes(categorize(name))) return named[1];
  const art = foodArt(name).slice("/food/".length, -".png".length);
  return BY_ART[art] ?? { kind: "jar", fill: "#c3cfe4" };
}

/** The look behind a food-art key such as "fish", for category pictures. */
export function lookOfArt(art: string): Look | undefined {
  return BY_ART[art];
}

/**
 * Without a quantity the container is drawn full. `full` is the amount right
 * after the last restock (items.full_quantity).
 */
export function stockOf(
  name: string,
  quantity?: number,
  unit?: string | null,
  full?: number | null
): Stock {
  return stockOfLook(lookOf(name), quantity, unit, full);
}

export function stockOfLook(
  look: Look,
  quantity?: number,
  unit?: string | null,
  full?: number | null
): Stock {
  const max = MAX[look.kind] ?? 1;
  if (quantity === undefined) return { look, empty: false, level: 1, count: max };
  if (quantity <= 0) return { look, empty: true, level: 0, count: 0 };

  const key = (unit ?? "").toLowerCase();
  let bulk = FULL[key];
  if (bulk && look.kind === "sack") bulk *= FULL_SACK_KG / FULL.kg;
  // pieces are counted, never scaled: ten eggs look like ten eggs
  const pieces = !bulk && (look.kind === "bowl" || look.kind === "eggs" || look.kind === "carton");
  const whole = pieces ? undefined : (full ?? bulk);
  if (whole) {
    const level = Math.min(1, quantity / whole);
    return { look, empty: false, level, count: Math.max(1, Math.ceil(level * max)) };
  }

  // Counted things: 2.5 bottles means the open one is half full. A whole
  // number says nothing about how much is left inside, so it is drawn full.
  const part = quantity % 1;
  return {
    look,
    empty: false,
    level: part > 0 ? part : 1,
    count: Math.min(max, Math.ceil(quantity)),
  };
}
