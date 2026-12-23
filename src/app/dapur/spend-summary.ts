// Spending maths for Dapur saya. Relative .ts import so `node --test` can load it.
import { formatDay, formatRM, malaysiaMonth, monthLabel } from "../../lib/format.ts";

type Spend = { total: number; created_at: string };

const sum = (rows: Spend[]) => rows.reduce((total, row) => total + Number(row.total), 0);

const monthOf = (row: Spend) => malaysiaMonth(new Date(row.created_at));

// formatDay gives the Malaysian day first: "23 Dis"
const dayOf = (iso: string) => Number.parseInt(formatDay(iso), 10);

/** Midnight in Malaysia (UTC+8) on the first of the month five months ago. */
export function sixMonthsStart(now: Date): string {
  const month = malaysiaMonth(now) - 5;
  return new Date(Date.UTC(Math.floor(month / 12), month % 12, 1, -8)).toISOString();
}

/** Six months, oldest first; the last one is this month. */
export function monthlyTotals(purchases: Spend[], now: Date) {
  const thisMonth = malaysiaMonth(now);
  return Array.from({ length: 6 }, (_, i) => {
    const month = thisMonth - 5 + i;
    return {
      label: monthLabel(month),
      total: sum(purchases.filter((row) => monthOf(row) === month)),
    };
  });
}

/**
 * This month against the same days of last month. Comparing a half-finished
 * month with a full one would always look like a saving.
 */
export function comparison(purchases: Spend[], now: Date): string {
  const thisMonth = malaysiaMonth(now);
  const today = dayOf(now.toISOString());
  const before = sum(
    purchases.filter(
      (row) => monthOf(row) === thisMonth - 1 && dayOf(row.created_at) <= today
    )
  );
  const period = `${today === 1 ? "1" : `1–${today}`} ${monthLabel(thisMonth - 1)}`;
  if (before === 0) return `Tiada belian direkod pada ${period}.`;

  const difference = sum(purchases.filter((row) => monthOf(row) === thisMonth)) - before;
  if (Math.abs(difference) < 1) return `Lebih kurang sama dengan ${period}.`;
  const amount = formatRM(Math.abs(difference));
  return `${difference > 0 ? "Lebih" : "Kurang"} ${amount} berbanding ${period}.`;
}
