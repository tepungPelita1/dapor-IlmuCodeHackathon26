import assert from "node:assert/strict";
import { test } from "node:test";
import { stockOf } from "./pantry-art.ts";

test("eggs are counted one by one, up to a tray", () => {
  assert.equal(stockOf("telur", 10, "biji").count, 10);
  assert.equal(stockOf("telur", 30, "biji").count, 12);
});

test("nothing left is drawn empty", () => {
  assert.equal(stockOf("cili padi", 0, "g").empty, true);
  assert.equal(stockOf("cili padi").empty, false);
});

test("bulk food falls against a full container", () => {
  assert.equal(stockOf("gula", 500, "g").level, 0.5);
  assert.equal(stockOf("beras", 5, "kg").level, 1);
  assert.equal(stockOf("beras", 1, "kg").level, 0.2);
});

test("a whole bottle is full, a decimal one is part used", () => {
  assert.equal(stockOf("kicap manis", 1, "botol").level, 1);
  assert.equal(stockOf("kicap manis", 0.25, "botol").level, 0.25);
});

test("the last restock is what full means", () => {
  assert.equal(stockOf("kicap manis", 1, "botol", 5).level, 0.2);
  assert.equal(stockOf("beras", 5, "kg", 10).level, 0.5);
  assert.equal(stockOf("telur", 10, "biji", 30).count, 10, "pieces stay counted");
});

test("sauces that share a picture get their own colour", () => {
  assert.notDeepEqual(stockOf("kicap manis").look, stockOf("sos cili").look);
});

test("the head noun decides, not a word later in the name", () => {
  assert.equal(stockOf("ikan sambal").look.kind, "bowl");
  assert.equal(stockOf("sos cili").look.kind, "bottle");
});

test("unknown items fall back to a plain jar", () => {
  assert.equal(stockOf("benda pelik").look.kind, "jar");
});
