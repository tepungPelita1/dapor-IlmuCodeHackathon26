// Turns the raw text of a Malaysian grocery receipt into rows.
// Type-only import, so `npm test` can load this file directly.
import type { ParsedReceiptItem } from "./types.ts";

export type ParsedReceipt = {
  items: ParsedReceiptItem[];
  /** The total printed on the receipt, to check the rows against. */
  total: number | null;
};

// Whole words only: "kad" must not drop "kadar", nor "tax" drop "taxo".
const SKIP_ANYWHERE = wordList(
  "tunai|cash|cashier|visa|mastercard|amex|debit|kredit|credit|mydebit|duitnow|paywave|ewallet|e-wallet|touch n go|tng|grabpay|shopeepay" +
    "|cukai|sst|gst|tax|taxable|rounding|pembundaran|pelarasan|service charge|caj perkhidmatan" +
    "|diskaun|discount|disc|rebate|rebat|voucher|baucar|kupon|coupon|you save|anda jimat" +
    "|points|mata ganjaran|mata terkumpul|loyalty|membership|no ahli|kad ahli" +
    "|terima kasih|thank you|thank|juruwang|kaunter|invoice|invois|resit|receipt|tarikh|telefon|whatsapp" +
    "|sdn bhd|sdn|bhd|enterprise|www|website|http|https|email|kuala lumpur|selangor"
);
// These also turn up inside product names, so they only count up front.
const SKIP_AT_START = wordList(
  "kad|card|bayar|bayaran|dibayar|payment|paid|baki|balance|change|tukar|tender|tendered|jimat|savings|ahli|member" +
    "|date|masa|time|tel|fax|h/p|hp|no|lot|jalan|jln|taman|tmn|persiaran|lorong|poskod" +
    "|sila|please|barang yang|goods|qty|item|items|bil|description|kuantiti|harga|price|amt|terminal|trans|ref|reg",
  "^\\W*"
);
const TOTAL = wordList(
  "jumlah|jum|total|grand total|nett total|net total|nett|amount due|jumlah besar|jumlah perlu dibayar",
  "^\\W*"
);
const SUBTOTAL = wordList(
  "subtotal|sub-total|sub total|jumlah kecil|jumlah item|jumlah barang|total item|total items|total qty|total quantity",
  "^\\W*"
);
const DATE_OR_TIME =
  /\b\d{1,2}[/.-]\d{1,2}[/.-](?:20)?\d{2}\b(?!\d)|\b\d{4}-\d{2}-\d{2}\b|\b\d{1,2}:\d{2}(?::\d{2}|\s*[ap]\.?m\b)/i;
const PHONE = /(?:^|[^\d])\+?6?0\d{1,2}[- ]\d{3,4}[- ]?\d{4}(?!\d)/;
const NEGATIVE = /(?:^|\s)-\d+\.\d{2}\b|\d\.\d{2}-(?:\s|$)|\(\s?\d+\.\d{2}\s?\)/i;

const UNITS: Record<string, string | null> = {
  kg: "kg", kgs: "kg", g: "g", gm: "g", gms: "g", gr: "g", gram: "g",
  l: "liter", lt: "liter", ltr: "liter", liter: "liter", litre: "liter", ml: "ml",
  pkt: "bungkus", pkts: "bungkus", bks: "bungkus", bungkus: "bungkus",
  pek: "pek", pack: "pek", btl: "botol", botol: "botol", tin: "tin",
  kotak: "kotak", box: "kotak", biji: "biji", ikat: "ikat", ekor: "ekor",
  pcs: null, pc: null, unit: null, units: null, ea: null, nos: null,
};
const SIZE =
  /(?:\b(\d{1,2})\s?x\s?)?\b(\d+(?:\.\d+)?)\s?(kgs?|gms?|gram|gr|g|ltr|lt|litre|liter|l|ml)\b(?:\s?x\s?(\d{1,2})\b)?/i;
/** A price that lost its point: "KAYA 1675 S". */
const MISREAD_PRICE = /\s\d{4,}\s?[a-z]?$/i;
const EGG_COUNT = /\b(\d{1,3})\s?(?:biji|pcs|['’]?s)\b/i;

type Draft = {
  name: string;
  quantity: number;
  unit: string | null;
  price: number | null;
  /** Nothing on its own line said how many, so a detail line still may. */
  open: boolean;
};
type Num = { text: string; value: number; unit?: string | null };
type Line = {
  name: string;
  /** Starts with a stock code or a count, so it can only be a product. */
  listed: boolean;
  quantity: number | null;
  unit: string | null;
  unitPrice: number | null;
  price: number | null;
};

export function parseReceipt(text: string): ParsedReceipt {
  const lines = text.split(/\r?\n/).map(tidy);
  const numbered = hasLineNumbers(lines);
  const drafts: Draft[] = [];
  let total: number | null = null;
  // a name waiting for its price, or a "2 x 3.50" waiting for its name
  let pending: (Line & { misread: boolean }) | null = null;
  let held: Line | null = null;

  // A product whose price was unreadable is kept without one, never dropped.
  // Above the first row it could be the shop's address, unless it has a size.
  const flush = () => {
    const isProduct =
      pending &&
      (SIZE.test(pending.name) || (drafts.length > 0 && (pending.listed || pending.misread)));
    if (pending && isProduct) {
      const { quantity, unit } = pending;
      const name = pending.name.replace(MISREAD_PRICE, "");
      drafts.push({ name, quantity: quantity ?? 1, unit, price: null, open: false });
    }
    pending = null;
  };

  for (const raw of lines) {
    if (SUBTOTAL.test(raw)) {
      flush();
      continue;
    }
    if (TOTAL.test(raw)) {
      flush();
      const amount = lastAmount(raw);
      // products never come after the total; payment lines do
      if (amount !== null && drafts.length > 0) {
        total = amount;
        break;
      }
      continue;
    }
    if (
      SKIP_ANYWHERE.test(raw) ||
      SKIP_AT_START.test(raw) ||
      DATE_OR_TIME.test(raw) ||
      PHONE.test(raw) ||
      NEGATIVE.test(raw)
    ) {
      flush();
      continue;
    }

    const line = readLine(numbered ? raw.replace(/^\d{1,3}[.)]?\s+/, "") : raw);

    if (line.name) {
      flush();
      if (line.price === null) {
        pending = { ...line, misread: MISREAD_PRICE.test(raw) };
        continue;
      }
      const useHeld = held !== null && line.quantity === null && same(held.price, line.price);
      const from: Line = useHeld ? held! : line;
      drafts.push({
        name: line.name,
        quantity: from.quantity ?? 1,
        unit: from.unit,
        price: line.price,
        open: from.quantity === null,
      });
      held = null;
      continue;
    }

    // from here on the line is only numbers
    if (pending) {
      if (line.price === null) {
        pending.quantity ??= line.quantity;
        pending.unit ??= line.unit;
        continue;
      }
      drafts.push({
        name: pending.name,
        quantity: line.quantity ?? pending.quantity ?? 1,
        unit: line.unit ?? pending.unit,
        price: line.price,
        open: false,
      });
      pending = null;
      continue;
    }
    if (line.quantity === null) continue;
    const last = drafts.at(-1);
    if (
      last?.open &&
      (line.price === null || same(last.price, line.price) || same(last.price, line.unitPrice))
    ) {
      last.quantity = line.quantity;
      last.unit = line.unit;
      last.price = line.price ?? last.price;
      last.open = false;
    } else if (line.price !== null) {
      held = line;
    }
  }

  flush();

  return { items: drafts.map(finish), total };
}

/** Undo the usual OCR slips in numbers: "7:95", "5 .40", "1,234.50", "3%". */
function tidy(raw: string): string {
  let line = raw.replace(/[“”„"|~_=«»]/g, " ").replace(/[‘’`]/g, "'");
  if (!DATE_OR_TIME.test(line)) {
    line = line.replace(/(\d)\s?[:°+]\s?(\d{2})(?!\d)/g, "$1.$2");
  }
  return line
    .replace(/(\d),(\d{3}\.\d{2})\b/g, "$1$2")
    .replace(/(\d)\s?,\s?(\d{2})(?!\d)/g, "$1.$2")
    .replace(/(\d)\s+\.(\d{2})(?!\d)/g, "$1.$2")
    .replace(/(\d)\.\s+(\d{2})(?![\d.])/g, "$1.$2")
    .replace(/(\d\.\d)[oO]\b/g, "$10")
    .replace(/\b[oO]\.(\d{2})\b/g, "0.$1")
    .replace(/(\d)[eoO](?=(?:g|ml)\b)/gi, "$10")
    .replace(/\bRM\s*(?=\d)/gi, "")
    .replace(/[°:]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function readLine(raw: string): Line {
  let rest = raw
    // a tax flag S read as a 5: "13.805", "7.95 '5", "4.20-5"
    .replace(/(\d\.\d{2})(?:\s?[^\w\s]\s?|\s?)5$/, "$1")
    // tax flags after the price: "5.40 S", "4.20'SR", "7.00 *"
    .replace(/(\.\d{2})\s?[^\w\s]{0,2}\s?[A-Za-z]{0,2}[^\w\s]{0,2}$/, "$1")
    .replace(/^(\d{1,3})\s?(?:[x×*%]{1,2})(?=\s?\d+\.\d{2})/i, "$1 x ")
    .replace(/(\d)\s?[x×*]\s?(?=\d+\.\d{2}(?!\d))/gi, "$1 x ")
    .replace(/@/g, " @ ")
    .replace(/\/\s?(?:kg|g|l|pcs?|unit|pkt)\b/gi, " ");

  let quantity: number | null = null;
  let tokens = rest.split(" ").filter((t) => t && !isCode(t));
  let listed = isCode(raw.split(" ")[0]);
  // short shelf codes in front: "10023 GULA", but not "1000 ml" or "100 PLUS"
  if (/^\d{4,5}$/.test(tokens[0] ?? "") && /^[a-z]{3}/i.test(tokens[1] ?? "")) {
    tokens.shift();
    listed = true;
  }
  rest = tokens.join(" ");

  const lead = rest.match(/^(\d{1,2})\s?(?:[x×*]\s?|\s)(?=[a-z]{2})/i);
  if (lead && !(lead[0].endsWith(" ") && UNIT_WORD.test(rest.slice(lead[0].length)))) {
    quantity = Number(lead[1]) || null;
    listed = true;
    tokens = rest.slice(lead[0].length).split(" ");
  }

  // walk back over the number columns: whatever is left is the name
  const nums: Num[] = [];
  let op = -1; // index in nums (from the right) that an "x" or "@" precedes
  let i = tokens.length - 1;
  for (; i >= 0; i--) {
    const token = tokens[i];
    const next = nums.at(-1);
    if (/^\d{1,4}(?:\.\d{1,3})?$/.test(token)) {
      nums.push({ text: token, value: Number(token) });
      continue;
    }
    if (/^[x×*@]$/i.test(token) && next) {
      op = nums.length - 1;
      continue;
    }
    const atPrice = op === nums.length - 1 && next && isAmount(next.text);
    const measured = token.match(/^(\d+(?:\.\d+)?)([a-z]+)$/i);
    if (measured && measured[2].toLowerCase() in UNITS && (atPrice || !/[a-z]{2}/i.test(tokens.slice(0, i).join(" ")))) {
      nums.push({ text: measured[1], value: Number(measured[1]), unit: UNITS[measured[2].toLowerCase()] });
      continue;
    }
    const before = tokens[i - 1] ?? "";
    const word = token.toLowerCase().replace(/\W/g, "");
    if (
      word in UNITS &&
      /^\d{1,3}(?:\.\d{1,3})?$/.test(before) &&
      (atPrice || !SIZE.test(`${before} ${word}`))
    ) {
      nums.push({ text: before, value: Number(before), unit: UNITS[word] });
      i--;
      continue;
    }
    break;
  }
  nums.reverse();
  if (op >= 0) op = nums.length - 1 - op;

  let name = tokens.slice(0, i + 1).join(" ");
  // "milo 3 in 1", "tepung no 1": that number belongs to the name
  if (/\b(?:in|no|gred|grade|size|saiz)\.?$/i.test(name) && nums[0] && !isAmount(nums[0].text)) {
    name += ` ${nums.shift()!.text}`;
    op -= 1;
  }
  if (!/[a-z]{2}/i.test(name)) name = "";

  const last = nums.at(-1);
  if (!last || !isAmount(last.text)) {
    // "2", "2 PCS", "QTY 2" on a line of its own
    const only = !name && nums.length === 1 ? nums[0] : null;
    return {
      name: name && tokens.join(" "),
      listed,
      quantity: only && only.value > 0 && only.value < 100 ? only.value : quantity,
      unit: only?.unit ?? null,
      unitPrice: null,
      price: null,
    };
  }

  const cols = nums.slice(0, -1);
  const explicit = op > 0 ? nums[op - 1] : undefined;
  const unit = nums.find((n) => n.unit !== undefined)?.unit ?? null;

  // "2 x 3.50" with no total printed after it
  if (explicit && op === nums.length - 1 && isAmount(last.text) && explicit.value > 0) {
    // "x 2" before a price is a count; "3.50 x 2.00" cannot be told apart
    return {
      name,
      listed,
      quantity: explicit.value,
      unit,
      unitPrice: last.value,
      price: round2(explicit.value * last.value),
    };
  }

  const found = countFrom(cols, last.value, explicit);
  return {
    name,
    listed,
    quantity: found.quantity ?? quantity,
    unit,
    unitPrice: found.unitPrice,
    price: last.value,
  };
}

/** Work out the quantity column, trusting arithmetic over single digits. */
function countFrom(
  cols: Num[],
  price: number,
  explicit?: Num
): { quantity: number | null; unitPrice: number | null } {
  // two columns that multiply to the price
  for (let i = 0; i + 1 < cols.length; i++) {
    const [a, b] = [cols[i], cols[i + 1]];
    if (a.value > 0 && b.value > 0 && Math.abs(a.value * b.value - price) < 0.015) {
      const [qty, each] = isAmount(a.text) && !isAmount(b.text) ? [b, a] : [a, b];
      return { quantity: qty.value, unitPrice: each.value };
    }
  }

  const measured = cols.find((c) => c.unit);
  if (measured && measured.value > 0) return { quantity: measured.value, unitPrice: null };

  const each = cols.findLast((c) => isAmount(c.text));
  if (each && each.value > 0) {
    const times = price / each.value;
    if (times >= 1 && times < 100 && Math.abs(times - Math.round(times)) < 0.002) {
      return { quantity: Math.round(times), unitPrice: each.value };
    }
    // OCR glued the columns together: "119.90 19.90" is "1 19.90 19.90"
    for (let cut = 1; cut <= 2 && cut < each.text.indexOf("."); cut++) {
      const qty = Number(each.text.slice(0, cut));
      const rest = Number(each.text.slice(cut));
      if (qty > 0 && Math.abs(qty * rest - price) < 0.015) {
        return { quantity: qty, unitPrice: rest };
      }
    }
  }

  const count = explicit ?? cols.findLast((c) => /^\d{1,2}$/.test(c.text));
  if (!count || count.value <= 0 || count.value >= 100) {
    return { quantity: null, unitPrice: null };
  }
  // with a unit price that disagrees, only keep a count that divides evenly
  const cents = (price * 100) / count.value;
  const plausible = !each || Math.abs(cents - Math.round(cents)) < 0.01;
  return { quantity: plausible ? count.value : 1, unitPrice: null };
}

/** Move a pack size out of the name and into quantity + unit. */
function finish(draft: Draft): ParsedReceiptItem {
  let { name, quantity, unit } = draft;

  if (unit === null) {
    const eggs = /\b(?:telur|telor|eggs?)\b/i.test(name) ? name.match(EGG_COUNT) : null;
    const size = name.match(SIZE);
    if (eggs) {
      quantity *= Number(eggs[1]);
      unit = "biji";
      name = name.replace(eggs[0], " ");
    } else if (size) {
      const packs = Number(size[1] ?? size[4] ?? 1);
      let amount = Number(size[2]) * packs * quantity;
      let sizeUnit = UNITS[size[3].toLowerCase()]!;
      if (amount >= 1000 && (sizeUnit === "g" || sizeUnit === "ml")) {
        amount /= 1000;
        sizeUnit = sizeUnit === "g" ? "kg" : "liter";
      }
      // outside this range it is a misread or a sachet, better left in the name
      const [min, max] = sizeUnit === "g" || sizeUnit === "ml" ? [20, 1000] : [0.05, 60];
      if (amount >= min && amount <= max) {
        quantity = amount;
        unit = sizeUnit;
        name = name.replace(size[0], " ");
      }
    }
  }

  return {
    name: cleanName(name) || cleanName(draft.name),
    quantity: Math.round(quantity * 1000) / 1000,
    unit,
    price: draft.price,
  };
}

function cleanName(name: string): string {
  return name
    .replace(/[^\p{L}\p{N}\s/&'().%+-]/gu, " ")
    .replace(/\s+/g, " ")
    .replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N})%]+$/gu, "")
    .toLowerCase();
}

const UNIT_WORD = /^(?:kgs?|gms?|gr|g|ltr|lt|l|ml|pcs?|pkts?|units?|btl|biji|ea|nos)\b/i;

/** Barcodes and stock codes, including ones with a digit misread as a letter. */
function isCode(token: string): boolean {
  if (/^[A-Z]{0,3}-?\d{6,}[A-Z]?$/i.test(token)) return true;
  if (token.length < 8 || token.includes(".")) return false;
  return token.replace(/\D/g, "").length / token.length >= 0.75;
}

/** 1, 2, 3… down the left edge are row numbers, not quantities. */
function hasLineNumbers(lines: string[]): boolean {
  const leads = lines
    .filter((line) => /[a-z]{2}/i.test(line))
    .map((line) => line.match(/^(\d{1,2})[.)]?\s+(?!x\b)[^\d\s]/i)?.[1])
    .filter((n) => n !== undefined);
  return leads.length >= 3 && leads.every((n, i) => Number(n) === i + 1);
}

function lastAmount(line: string): number | null {
  const all = line.match(/\d+\.\d{2}(?!\d)/g);
  return all ? Number(all.at(-1)) : null;
}

const isAmount = (text: string) => /^\d+\.\d{2}$/.test(text);
const round2 = (n: number) => Math.round(n * 100) / 100;

function same(a: number | null, b: number | null): boolean {
  return a !== null && b !== null && Math.abs(a - b) < 0.015;
}

function wordList(words: string, prefix = "(?:^|[^\\p{L}\\p{N}])"): RegExp {
  return new RegExp(`${prefix}(?:${words})(?![\\p{L}\\p{N}])`, "iu");
}
