import { formatRM } from "@/lib/format";
import { createClient } from "@/lib/supabase/server";
import { comparison, monthlyTotals, sixMonthsStart } from "./spend-summary";

/** This month's spending, last month in words, and six months as a chart. */
export default async function Spending({ householdId }: { householdId: string }) {
  const supabase = await createClient();
  const now = new Date();
  const { data, error } = await supabase
    .from("purchases")
    .select("total, created_at")
    .eq("household_id", householdId)
    .gt("total", 0)
    .gte("created_at", sixMonthsStart(now));

  if (error) console.error("Spending:", error);
  // the purchase history below already says when there is nothing yet
  if (data?.length === 0) return null;

  const months = data ? monthlyTotals(data, now) : [];

  return (
    <section aria-labelledby="perbelanjaan">
      <h2 id="perbelanjaan" className="text-[20px] leading-6 font-bold">
        Perbelanjaan
      </h2>
      {data ? (
        <>
          <p className="mt-3 text-[15px] leading-5 text-ink-2">Bulan ini</p>
          <p className="text-[40px] leading-[44px] font-extrabold tracking-[-0.01em] tabular-nums">
            {formatRM(months[5].total)}
          </p>
          <p className="mt-1 text-[16px] leading-[22px] text-ink-2">
            {comparison(data, now)}
          </p>
          <SpendingChart months={months} />
        </>
      ) : (
        <p className="mt-3 text-[15px] leading-[22px] text-danger">
          Perbelanjaan tak dapat dimuatkan. Cuba buka semula halaman ini.
        </p>
      )}
    </section>
  );
}

/**
 * Columns, oldest first; the last one is this month. Every column carries
 * its value, so there is no axis and nothing hidden behind a hover.
 */
function SpendingChart({ months }: { months: { label: string; total: number }[] }) {
  const max = Math.max(...months.map((month) => month.total), 1);

  return (
    <figure className="mt-5">
      <ul className="grid grid-cols-6 text-center text-[14px] leading-[18px]">
        {months.map(({ label, total }, i) => {
          const current = i === months.length - 1;
          return (
            <li key={label} className={current ? "font-bold text-ink" : "text-ink-2"}>
              <span className="sr-only">
                {label}: {formatRM(total)}
              </span>
              <span
                aria-hidden
                className="flex h-32 flex-col items-center justify-end gap-1 border-b-[3px] border-accent tabular-nums"
              >
                {Math.round(total)}
                {total > 0 ? (
                  <span
                    className={`w-7 shrink-0 rounded-t-[3px] ${current ? "bg-accent" : "bg-accent/30"}`}
                    style={{ height: Math.max(3, (total / max) * 104) }}
                  />
                ) : null}
              </span>
              <span aria-hidden className="mt-1.5 block">
                {label}
              </span>
            </li>
          );
        })}
      </ul>
      <figcaption className="mt-2 text-[14px] leading-[18px] text-ink-2">
        Belanja setiap bulan dalam RM
      </figcaption>
    </figure>
  );
}
