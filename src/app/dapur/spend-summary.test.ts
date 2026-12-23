import assert from "node:assert/strict";
import { test } from "node:test";
import { comparison, monthlyTotals, sixMonthsStart } from "./spend-summary.ts";

const now = new Date("2026-12-23T14:00:00Z");
const spend = (created_at: string, total: number) => ({ created_at, total });

test("months follow Malaysian time and cross the year", () => {
  const january = new Date("2026-12-31T17:00:00Z"); // 1 Jan, 1am in Malaysia
  const totals = monthlyTotals(
    [spend("2026-12-31T16:30:00Z", 10), spend("2026-12-31T15:30:00Z", 5)],
    january
  );
  assert.deepEqual(totals.map((m) => m.label), ["Ogo", "Sep", "Okt", "Nov", "Dis", "Jan"]);
  assert.deepEqual(totals.slice(-2).map((m) => m.total), [5, 10]);
  assert.equal(sixMonthsStart(january), "2026-07-31T16:00:00.000Z");
});

test("last month is compared up to the same day", () => {
  const rows = [
    spend("2026-12-05T04:00:00Z", 80),
    spend("2026-11-20T04:00:00Z", 100),
    spend("2026-11-28T04:00:00Z", 500),
  ];
  assert.equal(comparison(rows, now), "Kurang RM20.00 berbanding 1–23 Nov.");
  assert.equal(
    comparison([...rows, spend("2026-12-06T04:00:00Z", 50)], now),
    "Lebih RM30.00 berbanding 1–23 Nov."
  );
  assert.equal(
    comparison([spend("2026-12-05T04:00:00Z", 100.5), rows[1]], now),
    "Lebih kurang sama dengan 1–23 Nov."
  );
  assert.equal(comparison([rows[2]], now), "Tiada belian direkod pada 1–23 Nov.");
});
