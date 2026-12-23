import { test } from "node:test";
import assert from "node:assert/strict";
import { parseItem } from "./parse-item.ts";

const CASES: [string, string, number, string | null][] = [
  ["2 kg ayam", "ayam", 2, "kg"],
  ["ayam 2 kg", "ayam", 2, "kg"],
  ["  Ayam   2kg ", "ayam", 2, "kg"],
  ["ayam", "ayam", 1, null],
  ["ayam 2", "ayam", 2, null],
  ["ayam x2", "ayam", 2, null],
  ["10 telur", "telur", 10, null],
  ["1/2 kg udang", "udang", 0.5, "kg"],
  ["1 1/2 kg udang", "udang", 1.5, "kg"],
  ["udang ½ kg", "udang", 0.5, "kg"],
  ["1,5 kg ikan kembung", "ikan kembung", 1.5, "kg"],
  ["susu 1l", "susu", 1, "liter"],
  ["susu 1 liter segar", "susu segar", 1, "liter"],
  ["minyak masak 5 kilo", "minyak masak", 5, "kg"],
  ["2 paket mi kuning", "mi kuning", 2, "paket"],
  // numbers and unit words that belong to the name
  ["100plus", "100plus", 1, null],
  ["2 lobak", "lobak", 2, null],
  ["2 labu", "labu", 2, null],
  ["bawang putih 2 labu", "bawang putih", 2, "labu"],
];

for (const [input, name, quantity, unit] of CASES) {
  test(`parses "${input}"`, () => {
    assert.deepEqual(parseItem(input), { name, quantity, unit });
  });
}

test("needs a name", () => {
  for (const input of ["", "  ", "2 kg", "3"]) assert.equal(parseItem(input), null);
});
