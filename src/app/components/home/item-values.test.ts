import assert from "node:assert/strict";
import { test } from "node:test";
import { isDecimal, parseFields, toFields } from "./item-values.ts";

const fields = (over = {}) => ({ name: "ayam", quantity: "1", unit: "", price: "", ...over });

test("decimals accept a comma and reject anything else", () => {
  assert.ok(isDecimal("1,5") && isDecimal("0.") && isDecimal(""));
  assert.ok(!isDecimal("-1") && !isDecimal("1.2.3") && !isDecimal("1e5"));
  assert.deepEqual(parseFields(fields({ quantity: "1,5", unit: " kg ", price: "12,50" })), {
    values: { name: "ayam", quantity: 1.5, unit: "kg", price: 12.5 },
  });
});

test("missing name, quantity, or zero of a new item is refused", () => {
  assert.ok("error" in parseFields(fields({ name: "  " })));
  assert.ok("error" in parseFields(fields({ quantity: "." })));
  assert.ok("error" in parseFields(fields({ quantity: "0" })));
});

test("editing keeps the quantity on screen and an untouched price exact", () => {
  const item = { name: "ayam", quantity: 0, unit: "kg", price: 10 / 3 };
  assert.deepEqual(parseFields(toFields(item), item), { values: item });
  assert.deepEqual(parseFields({ ...toFields(item), price: "" }, item), {
    values: { ...item, price: null },
  });
});
