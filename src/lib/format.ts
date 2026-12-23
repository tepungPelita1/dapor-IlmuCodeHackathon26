// Display + parsing helpers. No imports, so `npm test` can load it directly.

export function formatRM(amount: number): string {
  return `RM${amount.toLocaleString("en-MY", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

/** 1.5 + "kg" → "1.5 kg"; hides float noise. */
export function formatQty(quantity: number, unit: string | null): string {
  const q = String(Math.round(Number(quantity) * 100) / 100);
  return unit ? `${q} ${unit}` : q;
}

const FRACTIONS: Record<string, number> = {
  "½": 1 / 2, "¼": 1 / 4, "¾": 3 / 4, "⅓": 1 / 3, "⅔": 2 / 3, "⅛": 1 / 8,
};

/** Plain decimals: "1 1/2" and "1½" → "1.5", "½" → "0.5", "1,000" → "1000". */
export function plainNumbers(text: string): string {
  const decimal = (n: number) => String(Math.round(n * 1000) / 1000);
  return text
    .replace(/(?<![\d.,])[1-9]\d{0,2}(?:,\d{3})+(?![\d,])/g, (m) => m.replaceAll(",", ""))
    .replace(/(?:(?<![\d.,/])(\d+)\s*)?([½¼¾⅓⅔⅛])/g, (_, whole, part) =>
      decimal(Number(whole ?? 0) + FRACTIONS[part])
    )
    .replace(/(?<![\d.,/])(\d+)\s+(\d+)\/([1-9]\d*)(?![\d/])/g, (_, whole, a, b) =>
      decimal(Number(whole) + Number(a) / Number(b))
    );
}

/** "500 g" → {500, "g"}; ranges use the upper bound; free text → 1. */
export function parseQuantity(text: string): {
  quantity: number;
  unit: string | null;
} {
  const m = plainNumbers(text)
    .trim()
    .match(/^(\d+(?:[.,]\d+)?)(?:\s*(\/|-|–)\s*(\d+(?:[.,]\d+)?))?\s*(.*)$/);
  if (!m) return { quantity: 1, unit: null };
  const a = Number(m[1].replace(",", "."));
  const b = m[3] ? Number(m[3].replace(",", ".")) : null;
  const quantity = b === null ? a : m[2] === "/" ? a / b : b;
  return {
    quantity: Number.isFinite(quantity) && quantity > 0 ? quantity : 1,
    unit: m[4].trim() || null,
  };
}

/** How full the container is, 0 to 1, against the last restock. */
export function stockLevel(item: {
  quantity: number;
  full_quantity: number | null;
}): number {
  const full = item.full_quantity ?? item.quantity;
  return full > 0 ? Math.min(Math.max(item.quantity / full, 0), 1) : 0;
}

/** One tap on − or +: a useful amount for how the item is measured. */
export function stepFor(unit: string | null): number {
  const u = unit?.trim().toLowerCase() ?? "";
  if (/^(g|gm|gram|ml)$/.test(u)) return 50;
  if (/^(kg|kilo|l|liter|litre)$/.test(u)) return 0.5;
  return 1;
}

/** Running low: empty, or at most a quarter left since the last restock. */
export function isLow(item: {
  quantity: number;
  full_quantity: number | null;
}): boolean {
  return item.quantity <= 0 || stockLevel(item) <= 0.25;
}

// Servers run in UTC. Malaysia is UTC+8 with no DST: shift, then read getUTC*.
function toMalaysia(date: Date): Date {
  return new Date(date.getTime() + 8 * 60 * 60 * 1000);
}

/** Months since year 0 in Malaysian time — comparable across years. */
export function malaysiaMonth(date: Date): number {
  const d = toMalaysia(date);
  return d.getUTCFullYear() * 12 + d.getUTCMonth();
}

const MONTHS = ["Jan", "Feb", "Mac", "Apr", "Mei", "Jun", "Jul", "Ogo", "Sep", "Okt", "Nov", "Dis"];

export function monthLabel(month: number): string {
  return MONTHS[((month % 12) + 12) % 12];
}

/** "23 Dis" in Malaysian time. */
export function formatDay(iso: string): string {
  const d = toMalaysia(new Date(iso));
  return `${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]}`;
}
