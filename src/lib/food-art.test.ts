import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { test } from "node:test";
import { categorize, foodArt, sameFood } from "./food-art.ts";
import { formatQty, isLow, parseQuantity, malaysiaMonth, stepFor, stockLevel } from "./format.ts";

test("the head noun decides the category", () => {
  assert.equal(categorize("sos cili"), "sos");
  assert.equal(categorize("cili padi"), "sayur");
  assert.equal(categorize("Ayam goreng"), "daging");
  assert.equal(categorize("telur ayam"), "tenusu");
  assert.equal(categorize("minyak masak"), "kering");
  assert.equal(categorize("ikan bilis"), "kering");
  assert.equal(categorize("benda pelik"), "lain");
});

test("keywords only match whole words", () => {
  assert.equal(categorize("rasa"), "lain");
  assert.equal(categorize("misai"), "lain");
});

test("longer phrases win", () => {
  assert.equal(foodArt("bawang putih"), "/food/garlic.png");
  assert.equal(foodArt("bawang besar"), "/food/onion.png");
});

test("every mapped illustration exists", () => {
  for (const name of ["ayam", "ketam", "beras", "susu pekat", "santan", "tisu", "???",
    "kopi", "teh", "madu", "kari", "roti", "udang", "sotong", "jus", "yogurt", "dal"]) {
    assert.ok(existsSync(`public${foodArt(name)}`), foodArt(name));
  }
});

test("sameFood matches detail but not a different product", () => {
  assert.ok(sameFood("dada ayam", "ayam"));
  assert.ok(sameFood("Bawang besar", "bawang"));
  assert.ok(!sameFood("sos cili", "cili"));
  assert.ok(!sameFood("bawang putih", "bawang merah"));
  assert.ok(!sameFood("susu pekat", "susu"));
  assert.ok(!sameFood("", "ayam"));
});

test("parseQuantity splits LLM quantities", () => {
  assert.deepEqual(parseQuantity("500 g"), { quantity: 500, unit: "g" });
  assert.deepEqual(parseQuantity("1/2 biji"), { quantity: 0.5, unit: "biji" });
  assert.deepEqual(parseQuantity("1,5kg"), { quantity: 1.5, unit: "kg" });
  assert.deepEqual(parseQuantity("2-3 ulas"), { quantity: 3, unit: "ulas" });
  assert.deepEqual(parseQuantity("secukupnya"), { quantity: 1, unit: null });
  assert.deepEqual(parseQuantity("1 1/2 kg"), { quantity: 1.5, unit: "kg" });
  assert.deepEqual(parseQuantity("1½ sudu"), { quantity: 1.5, unit: "sudu" });
  assert.deepEqual(parseQuantity("¼ cawan"), { quantity: 0.25, unit: "cawan" });
  assert.deepEqual(parseQuantity("1,000 ml"), { quantity: 1000, unit: "ml" });
  assert.deepEqual(parseQuantity("0,125 kg"), { quantity: 0.125, unit: "kg" });
});

test("formatting and stock levels", () => {
  assert.equal(formatQty(1.5, "kg"), "1.5 kg");
  assert.equal(formatQty(0.1 + 0.2, null), "0.3");
  assert.ok(isLow({ quantity: 0, full_quantity: 5 }));
  assert.ok(isLow({ quantity: 1, full_quantity: 5 }));
  assert.ok(!isLow({ quantity: 1, full_quantity: 1 }), "a new single bottle is not low");
});

test("stockLevel compares against the last restock", () => {
  assert.equal(stockLevel({ quantity: 1, full_quantity: 4 }), 0.25);
  assert.equal(stockLevel({ quantity: 3, full_quantity: null }), 1);
  assert.equal(stockLevel({ quantity: 0, full_quantity: 0 }), 0);
});

test("stepFor follows the unit", () => {
  assert.equal(stepFor("g"), 50);
  assert.equal(stepFor("KG"), 0.5);
  assert.equal(stepFor("biji"), 1);
  assert.equal(stepFor(null), 1);
});

test("months follow Malaysian time", () => {
  // 1 Jan 2027 00:30 in Kuala Lumpur is still 31 Dec in UTC
  assert.equal(malaysiaMonth(new Date("2026-12-31T16:30:00Z")), 2027 * 12);
});
