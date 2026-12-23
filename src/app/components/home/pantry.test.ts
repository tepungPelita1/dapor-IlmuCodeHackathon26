import assert from "node:assert/strict";
import { test } from "node:test";
import { lowStock, pantrySummary } from "./pantry.ts";

const stock = (name: string, quantity: number, full_quantity = 10) => ({
  name,
  quantity,
  full_quantity,
});

test("finished items lead the low list", () => {
  const items = [stock("gula", 2), stock("beras", 5), stock("cili", 0)];
  assert.deepEqual(lowStock(items).map((i) => i.name), ["cili", "gula"]);
});

test("the summary fits none, one, two and many", () => {
  assert.equal(pantrySummary([stock("beras", 5)]), "Semua masih cukup.");
  assert.equal(
    pantrySummary([stock("cili padi", 0), stock("kicap manis", 2)]),
    "Cili padi dah habis. Kicap manis tinggal sikit."
  );
  assert.equal(
    pantrySummary([stock("sawi", 1), stock("susu", 1)]),
    "Sawi dan susu tinggal sikit."
  );
  assert.equal(
    pantrySummary([stock("a", 0), stock("b", 0), stock("c", 0)]),
    "A, b dan c dah habis."
  );
  assert.equal(
    pantrySummary(["a", "b", "c", "d", "e"].map((name) => stock(name, 0))),
    "A, b dan 3 lagi dah habis."
  );
});
