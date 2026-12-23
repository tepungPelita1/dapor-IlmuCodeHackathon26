// Maps a grocery name to its 3D illustration (public/food, Fluent Emoji 3D,
// MIT) and category. No imports, so `npm test` can load it directly.

export type CategorySlug =
  | "daging" | "ikan" | "sayur" | "kering" | "tenusu" | "sos" | "lain";

type Rule = [keywords: string, art: string, category: CategorySlug];

const RULES: Rule[] = [
  ["ayam|chicken|itik|kepak|drumstick", "poultry-leg", "daging"],
  ["daging|beef|lembu|kambing|mutton|steak|meat", "cut-of-meat", "daging"],
  ["tulang|rusuk|ribs", "meat-on-bone", "daging"],
  ["sosej|sausage|burger|bacon|nugget", "bacon", "daging"],

  ["ikan|fish|kembung|siakap|tenggiri|salmon|tongkol|selar|keli|tilapia", "fish", "ikan"],
  ["udang|prawn|shrimp", "shrimp", "ikan"],
  ["ketam|crab", "crab", "ikan"],
  ["sotong|squid", "squid", "ikan"],
  ["fishball|bebola ikan|kek ikan|otak-otak", "oden", "ikan"],
  ["sardin|sardine|tuna", "canned-food", "ikan"],

  ["sawi|kangkung|bayam|kubis|kobis|kailan|sayur|salad|selada|pucuk|vegetable|spinach", "leafy-green", "sayur"],
  ["tomato", "tomato", "sayur"],
  ["bawang putih|garlic", "garlic", "sayur"],
  ["bawang|onion|bawang merah", "onion", "sayur"],
  ["cili|chili|chilli|lada merah", "hot-pepper", "sayur"],
  ["capsicum|lada benggala", "bell-pepper", "sayur"],
  ["lobak|carrot", "carrot", "sayur"],
  ["timun|cucumber", "cucumber", "sayur"],
  ["kentang|potato|ubi|keledek", "potato", "sayur"],
  ["terung|terong|eggplant|brinjal", "eggplant", "sayur"],
  ["brokoli|broccoli|bunga kobis", "broccoli", "sayur"],
  ["cendawan|mushroom", "mushroom", "sayur"],
  ["jagung|corn", "ear-of-corn", "sayur"],
  ["kacang panjang|kacang buncis|buncis|kacang pis|peas", "pea-pod", "sayur"],
  ["taugeh|serai|daun|ulam|pandan|ketumbar|sup daun", "herb", "sayur"],
  ["halia|ginger|lengkuas|kunyit", "ginger-root", "sayur"],
  ["pisang|banana", "banana", "sayur"],
  ["epal|apple", "red-apple", "sayur"],
  ["anggur|grape|grapes", "grapes", "sayur"],
  ["tembikai|watermelon", "watermelon", "sayur"],
  ["mangga|mango", "mango", "sayur"],
  ["nanas|nenas|pineapple", "pineapple", "sayur"],
  ["lemon", "lemon", "sayur"],
  ["limau|lime", "lime", "sayur"],
  ["oren|orange|limau mandarin", "tangerine", "sayur"],
  ["avocado|avokado", "avocado", "sayur"],
  ["kelapa|coconut", "coconut", "sayur"],

  ["beras|rice|pulut", "cooked-rice", "kering"],
  ["tepung|flour|oat|oats|gandum|bijirin|cereal", "sheaf-of-rice", "kering"],
  ["gula|sugar|garam|salt|serbuk penaik", "salt", "kering"],
  ["mi|mee|bihun|kuetiau|kuey teow|spaghetti|pasta|noodle|noodles|laksa", "spaghetti", "kering"],
  ["maggi|megi|mi segera|mee segera|instant noodle", "steaming-bowl", "kering"],
  ["roti|bread|bun", "bread", "kering"],
  ["biskut|biscuit|cookie|cookies|kerepek", "cookie", "kering"],
  ["coklat|chocolate|milo", "chocolate-bar", "kering"],
  ["kacang tanah|kacang|peanut|peanuts|gajus|badam|ikan bilis", "peanuts", "kering"],
  ["dal|dhal|kacang dal|kacang hijau|kacang kuda|beans", "beans", "kering"],
  ["kopi|coffee|nescafe", "hot-beverage", "kering"],
  ["teh|tea", "teacup-without-handle", "kering"],
  ["tin|cendawan butang|jagung manis", "canned-food", "kering"],
  ["minyak|oil", "jar", "kering"],
  ["jus|juice|air kotak|soya|kordial|sirap", "beverage-box", "kering"],

  ["telur|telor|egg|eggs", "egg", "tenusu"],
  ["susu|milk", "glass-of-milk", "tenusu"],
  ["susu pekat|susu cair|condensed milk", "canned-food", "tenusu"],
  ["mentega|butter|marjerin|margarine|planta", "butter", "tenusu"],
  ["keju|cheese", "cheese-wedge", "tenusu"],
  ["yogurt|dadih|krim|cream|aiskrim", "cup-with-straw", "tenusu"],

  ["santan|coconut milk", "coconut", "sos"],
  ["kicap|sos|sauce|cuka|vinegar|mayonis|mayonnaise|sambal|belacan|jem|jam|kaya|tempoyak", "jar", "sos"],
  ["madu|honey", "honey-pot", "sos"],
  ["rempah|serbuk|perencah|kari|lada hitam|lada sulah|kiub|asam jawa|asam|jintan|powder", "curry-rice", "sos"],

  ["sabun|soap|detergent|pencuci|syampu|shampoo", "soap", "lain"],
  ["span|sponge|berus", "sponge", "lain"],
  ["tisu|tissue|toilet", "roll-of-paper", "lain"],
  ["losyen|lotion|ubat gigi", "lotion-bottle", "lain"],
];

const KEYWORDS = RULES.flatMap(([keywords, art, category]) =>
  keywords.split("|").map((keyword) => ({ keyword, art, category }))
);

type Match = { keyword: string; art: string; category: CategorySlug };

const FALLBACK: Match = { keyword: "", art: "basket", category: "lain" };

/**
 * Malay puts the head noun first ("sos cili" is a sauce, "ayam goreng" is
 * chicken), so the earliest whole-word match wins; ties go to the longest
 * phrase ("bawang putih" over "bawang").
 */
function match(name: string): Match {
  const padded = ` ${words(name).join(" ")} `;
  let best: Match | null = null;
  let bestAt = Infinity;
  for (const rule of KEYWORDS) {
    const at = padded.indexOf(` ${rule.keyword} `);
    if (at === -1) continue;
    if (
      at < bestAt ||
      (at === bestAt && rule.keyword.length > (best?.keyword.length ?? 0))
    ) {
      best = rule;
      bestAt = at;
    }
  }
  return best ?? FALLBACK;
}

function words(name: string): string[] {
  return name
    .toLowerCase()
    .replace(/[^a-z\s-]/g, " ")
    .split(/\s+/)
    .filter(Boolean);
}

/** Path to the 3D illustration for an item name. */
export function foodArt(name: string): string {
  return `/food/${match(name).art}.png`;
}

export function categorize(name: string): CategorySlug {
  return match(name).category;
}

/**
 * Does the pantry item cover this recipe ingredient? True when both share
 * the same head food and one name only adds detail to the other:
 * "dada ayam" ~ "ayam", but not "sos cili" ~ "cili".
 */
export function sameFood(a: string, b: string): boolean {
  const wa = words(a);
  const wb = words(b);
  if (wa.length === 0 || wb.length === 0) return false;
  if (wa.join(" ") === wb.join(" ")) return true;
  const ma = match(a);
  const mb = match(b);
  if (ma.keyword !== mb.keyword) return false;
  return wa.every((w) => wb.includes(w)) || wb.every((w) => wa.includes(w));
}
