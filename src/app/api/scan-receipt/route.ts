import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { getHouseholdForUser } from "@/lib/household";
import type { ParsedReceiptItem } from "@/lib/types";
import { createWorker } from "tesseract.js";

const RECEIPT_BUCKET = "receipts";

/**
 * Parse raw Tesseract lines into receipt items.
 * Heuristics for Malaysian grocery receipts: a product line is
 * "<name> <qty> <price>" where price is the last decimal amount on the line.
 * Totals/tax/payment lines are skipped by keyword.
 */
const SKIP_KEYWORDS = [
  "jumlah",
  "total",
  "subtotal",
  "sub-total",
  "sewa",
  "caj",
  "tax",
  "sst",
  "gst",
  "rounding",
  "pembundaran",
  "tunai",
  "cash",
  "kad",
  "card",
  "bayar",
  "balance",
  "baki",
  "change",
  "thank",
  "terima",
  "receipt",
  "resit",
  "invoice",
  "hak milik",
  "sila",
];

function parseReceiptLines(text: string): ParsedReceiptItem[] {
  const items: ParsedReceiptItem[] = [];

  for (const rawLine of text.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (line.length < 4) continue;

    const lower = line.toLowerCase();
    if (SKIP_KEYWORDS.some((k) => lower.includes(k))) continue;

    // price: the LAST decimal number on the line (item price comes after qty)
    const numbers = [...line.matchAll(/(\d+[.,]\d{2})\b/g)];
    if (numbers.length === 0) continue;
    const price = Number(numbers[numbers.length - 1][1].replace(",", "."));

    // name: everything before the first number token
    const firstNumber = line.search(/[\d.,]/);
    const name = (firstNumber > 0 ? line.slice(0, firstNumber) : line)
      .replace(/[^A-Za-z\s/&'()-]/g, " ")
      .replace(/\s+/g, " ")
      .trim()
      .toLowerCase();
    if (!name || name.length < 2) continue;

    // quantity: a standalone integer right before the price (e.g. "2 x 3.50")
    const qtyMatch = [...line.matchAll(/(?:^|\s)(\d{1,3})\s*[xX*]\s|(?<=[\s])(\d{1,3})\s+(?=\d+[.,]\d{2})/g)];
    const lastQty = qtyMatch[qtyMatch.length - 1];
    const quantity = lastQty ? Number(lastQty[1] ?? lastQty[2]) : 1;

    items.push({ name, quantity: quantity > 0 ? quantity : 1, unit: null, price });
  }

  // drop exact duplicate consecutive lines (OCR often echoes rows)
  return items.filter(
    (item, i) =>
      i === 0 || !(item.name === items[i - 1].name && item.price === items[i - 1].price)
  );
}

export async function POST(request: Request) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "Tiada sesi log masuk" }, { status: 401 });
  }

  const household = await getHouseholdForUser();
  if (!household) {
    return NextResponse.json({ error: "Tiada dapur" }, { status: 403 });
  }

  const body = (await request.json().catch(() => null)) as { path?: string } | null;
  const path = body?.path;
  if (!path) {
    return NextResponse.json({ error: "Body tidak sah" }, { status: 400 });
  }

  // prevent reading another household's receipts
  if (!path.startsWith(`${household.id}/`)) {
    return NextResponse.json({ error: "Laluan tidak dibenarkan" }, { status: 403 });
  }

  const { data: receipt, error: insertError } = await supabase
    .from("receipts")
    .insert({
      household_id: household.id,
      image_url: path,
      uploaded_by: user.id,
      status: "pending",
    })
    .select("id")
    .single();
  if (insertError || !receipt) {
    return NextResponse.json({ error: "Gagal simpan resit" }, { status: 500 });
  }

  const fail = (message: string, status: number) =>
    (async () => {
      await supabase.from("receipts").update({ status: "failed" }).eq("id", receipt.id);
      return NextResponse.json({ error: message }, { status });
    })();

  const { data: signed, error: signedError } = await supabase.storage
    .from(RECEIPT_BUCKET)
    .createSignedUrl(path, 3600);
  if (signedError || !signed) return fail("Gagal baca fail imej", 500);

  const imageRes = await fetch(signed.signedUrl);
  if (!imageRes.ok) return fail("Gagal muat turun imej", 500);
  const imageBuffer = Buffer.from(await imageRes.arrayBuffer());

  let text: string;
  try {
    const worker = await createWorker("eng");
    const { data } = await worker.recognize(imageBuffer);
    text = data.text;
    await worker.terminate();
  } catch {
    return fail("OCR gagal membaca imej", 502);
  }

  let items: ParsedReceiptItem[];
  try {
    items = parseReceiptLines(text);
  } catch {
    return fail("Gagal menghurai resit", 502);
  }
  if (items.length === 0) return fail("Tiada barang dikesan pada resit", 422);

  await supabase
    .from("receipts")
    .update({ parsed_json: items, status: "reviewed" })
    .eq("id", receipt.id);

  return NextResponse.json({ receipt_id: receipt.id, items });
}
