import assert from "node:assert/strict";
import { test } from "node:test";
import { parseReceipt } from "./receipt-parse.ts";

/** One product line in, its row out. */
const one = (...lines: string[]) => {
  const { items } = parseReceipt(lines.join("\n"));
  assert.equal(items.length, 1, JSON.stringify(items));
  return items[0];
};
const row = (name: string, quantity: number, unit: string | null, price: number) => ({
  name, quantity, unit, price,
});

test("price formats and tax flags", () => {
  assert.deepEqual(one("ROTI CANAI RM 5.40"), row("roti canai", 1, null, 5.4));
  assert.deepEqual(one("ROTI CANAI 5.40 S"), row("roti canai", 1, null, 5.4));
  assert.deepEqual(one("ROTI CANAI RM5,40 SR"), row("roti canai", 1, null, 5.4));
  assert.deepEqual(one("PERIUK BESAR 1,234.50"), row("periuk besar", 1, null, 1234.5));
});

test("item codes and barcodes are not part of the name", () => {
  assert.equal(one("9556001234567 KOPI O 8.90").name, "kopi o");
  assert.equal(one("10023 KOPI O 8.90").name, "kopi o");
  assert.equal(one("KOPI O 9556001234567 8.90").name, "kopi o");
  assert.equal(one("95560O1234567 KOPI O 8.90").name, "kopi o");
});

test("price is the line total, whatever the columns", () => {
  assert.deepEqual(one("KICAP MANIS 2 x 3.50 7.00"), row("kicap manis", 2, null, 7));
  assert.deepEqual(one("KICAP MANIS 2 3.50 7.00"), row("kicap manis", 2, null, 7));
  assert.deepEqual(one("KICAP MANIS 3.50 2 7.00"), row("kicap manis", 2, null, 7));
  assert.deepEqual(one("KICAP MANIS 3.50 7.00"), row("kicap manis", 2, null, 7));
  assert.deepEqual(one("KICAP MANIS 2.00 3.50 7.00"), row("kicap manis", 2, null, 7));
  assert.deepEqual(one("2 KICAP MANIS 7.00"), row("kicap manis", 2, null, 7));
  assert.deepEqual(one("2 x KICAP MANIS 7.00"), row("kicap manis", 2, null, 7));
  assert.deepEqual(one("KICAP MANIS 2 7.00"), row("kicap manis", 2, null, 7));
  assert.deepEqual(one("KICAP MANIS 2 PKT 7.00"), row("kicap manis", 2, "bungkus", 7));
  assert.deepEqual(one("KICAP MANIS 2 x 3.50"), row("kicap manis", 2, null, 7));
});

test("quantity on its own line", () => {
  const kicap = row("kicap manis", 2, null, 7);
  assert.deepEqual(one("KICAP MANIS", "2 x 3.50 7.00"), kicap);
  assert.deepEqual(one("KICAP MANIS", "9556001234567 2 x 3.50 7.00"), kicap);
  assert.deepEqual(one("KICAP MANIS 7.00", "2 x 3.50"), kicap);
  assert.deepEqual(one("2 x 3.50", "KICAP MANIS 7.00"), kicap);
  assert.deepEqual(one("KICAP MANIS", "2 PCS", "7.00"), kicap);
});

test("goods sold by weight", () => {
  const ayam = row("ayam segar", 0.456, "kg", 5.88);
  assert.deepEqual(one("AYAM SEGAR 0.456 KG @ 12.90 5.88"), ayam);
  assert.deepEqual(one("AYAM SEGAR", "0.456 KG @ 12.90 5.88"), ayam);
  assert.deepEqual(one("AYAM SEGAR", "0.456KG x RM12.90/KG 5.88"), ayam);
  assert.deepEqual(one("AYAM SEGAR 0.456 KG @ 12.90"), ayam);
  assert.deepEqual(one("AYAM SEGAR 0.456 12.90 5.88"), row("ayam segar", 0.456, null, 5.88));
});

test("pack size in the name becomes quantity and unit", () => {
  assert.deepEqual(one("BERAS JASMINE 5KG 32.90"), row("beras jasmine", 5, "kg", 32.9));
  assert.deepEqual(one("GULA HALUS 500G 2 x 1.60 3.20"), row("gula halus", 1, "kg", 3.2));
  assert.deepEqual(one("SUSU SEGAR 2L 13.50"), row("susu segar", 2, "liter", 13.5));
  assert.deepEqual(one("GULA 500 G 1.60"), row("gula", 500, "g", 1.6));
  assert.deepEqual(one("SUSU KOTAK 6 x 200ML 9.60"), row("susu kotak", 1.2, "liter", 9.6));
  assert.deepEqual(one("TELUR GRED A 30 BIJI 15.90"), row("telur gred a", 30, "biji", 15.9));
  assert.deepEqual(one("TELUR GRED A 30 BIJI", "1 x 15.90 15.90"), row("telur gred a", 30, "biji", 15.9));
  assert.deepEqual(one("TELUR GRED A 10'S 2 12.00"), row("telur gred a", 20, "biji", 12));
});

test("numbers that belong to the name stay there", () => {
  assert.deepEqual(one("MILO 3 IN 1 19.90"), row("milo 3 in 1", 1, null, 19.9));
  assert.deepEqual(one("100 PLUS 2.50"), row("100 plus", 1, null, 2.5));
  assert.deepEqual(one("SERBUK 5G 0.50"), row("serbuk 5g", 1, null, 0.5));
});

test("skip words match whole words only", () => {
  const { items } = parseReceipt(
    ["KADAR SERBUK 3.50", "TAXO BISKUT 2.00", "KACANG CASHEWS 9.90", "MASAKO AYAM 4.00",
      "TELUR 6.00", "NOODLES 3.00", "SYAMPU JOHNSON 8.00"].join("\n")
  );
  assert.equal(items.length, 7);
});

test("header, tax, discount and payment lines are dropped", () => {
  const { items, total } = parseReceipt(`
PASARAYA MAJU JAYA SDN BHD
No 12, Jalan Bukit Indah 3
43000 Kajang
Tel: 03-8736 1234
Tarikh: 21/12/2026 Masa: 18:42:07
22-12-2026 10:15 AM
BARANG QTY HARGA JUMLAH
SAWI 2.50
KUPON RAYA 1.00
PROMO SAWI -0.50
Jumlah Kecil 2.50
Diskaun Ahli -0.50
SST 6% 0.10
Pembundaran 0.02
JUMLAH RM 2.10
Tunai 5.00
Baki 2.90
Mata terkumpul 12.00
ABC 99.00`);
  assert.deepEqual(items, [row("sawi", 1, null, 2.5)]);
  assert.equal(total, 2.1);
});

test("row numbers are not quantities", () => {
  const { items } = parseReceipt("1 SAWI 2.50\n2 TOMATO 3.00\n3 HALIA 1.50\n4 SERAI 1.00");
  assert.deepEqual(items.map((i) => i.quantity), [1, 1, 1, 1]);
});

test("buying the same thing twice gives two rows", () => {
  assert.equal(parseReceipt("SAWI 2.50\nSAWI 2.50").items.length, 2);
});

test("common OCR slips", () => {
  assert.equal(one("SERBUK KARI 7:95'S").price, 7.95);
  assert.equal(one("SARDIN 13°80'S").price, 13.8);
  assert.equal(one("SAWI 5 .40").price, 5.4);
  assert.equal(one("SAWI 5.4O").price, 5.4);
  assert.deepEqual(one("GULA HALUS CSR 1KG", "3% 2:85 8.55"), row("gula halus csr", 3, "kg", 8.55));
  assert.equal(one("1 SERBUK KARI 7:95 °5").price, 7.95);
  assert.equal(one("2 SARDIN AYAM 13.805").price, 13.8);
  // glued columns, and a digit misread that the arithmetic exposes
  assert.deepEqual(one("MILO 119.90 19.90"), row("milo", 1, null, 19.9));
  assert.deepEqual(one("SUSU PEKAT F&N 43.20 12.80"), row("susu pekat f&n", 4, null, 12.8));
  assert.deepEqual(one("TELUR", "10x 15:90 15.90"), row("telur", 1, null, 15.9));
  assert.deepEqual(one("SANTAN KARA 20eML 3.10"), row("santan kara", 200, "ml", 3.1));
});

test("a product with an unreadable price is kept without one", () => {
  const { items } = parseReceipt("1 SAWI 2.50\n2 SARDIN 7959S\n955600123456 GULA\nPASAR MALAM\nTOTAL 9.00");
  assert.deepEqual(items.map((i) => i.price), [2.5, null, null]);
  assert.equal(items[1].quantity, 2);
  assert.equal(items[2].name, "gula");
});

test("a price without its point keeps the product, but a postcode is no product", () => {
  const names = (...lines: string[]) =>
    parseReceipt(lines.join("\n")).items.map((i) => [i.name, i.quantity, i.unit, i.price]);
  assert.deepEqual(names("ROTI 4.20", "KAYA 1675 S", "SAWI 2.50"), [
    ["roti", 1, null, 4.2],
    ["kaya", 1, null, null],
    ["sawi", 1, null, 2.5],
  ]);
  // a town and postcode above the products is still not one of them
  assert.deepEqual(names("KEDAI PAK MAT", "SHAH ALAM 40000", "ROTI 4.20"), [["roti", 1, null, 4.2]]);
});

test("unreadable text gives nothing", () => {
  assert.deepEqual(parseReceipt("~~ ;: 1l\n\n|| -- 3"), { items: [], total: null });
  assert.deepEqual(parseReceipt(""), { items: [], total: null });
});

test("a sized product with an unreadable price is kept, even as the first row", () => {
  const { items, total } = parseReceipt(
    ["KEDAI RUNCIT UJIAN", "AYAM 1.5KG 167335", "ROTI 1 4.20", "JUMLAH 20.55"].join("\n")
  );
  assert.deepEqual(items, [
    { name: "ayam", quantity: 1.5, unit: "kg", price: null },
    row("roti", 1, null, 4.2),
  ]);
  assert.equal(total, 20.55);
});
