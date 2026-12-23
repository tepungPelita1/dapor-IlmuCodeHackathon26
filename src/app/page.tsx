// Utama — dashboard ringkasan dapur (dashboard-mockup.html, data sebenar).
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { requireHousehold } from "@/lib/household";
import { categorize, CATEGORIES } from "@/lib/categories";
import CountUp from "./components/CountUp";
import AppShell from "./components/AppShell";
import type { Item } from "@/lib/types";
import {
  Banknote,
  Bell,
  ChefHat,
  ChevronRight,
  ClipboardList,
  Package,
  TriangleAlert,
} from "lucide-react";

// this page always reads the auth session and inventory — dynamic by nature
export const instant = false;

const MONTHS = [
  "Jan",
  "Feb",
  "Mac",
  "Apr",
  "Mei",
  "Jun",
  "Jul",
  "Ogo",
  "Sep",
  "Okt",
  "Nov",
  "Dis",
];

function greeting() {
  const hour = new Date().getHours();
  if (hour < 12) return "Selamat pagi";
  if (hour < 17) return "Selamat tengah hari";
  if (hour < 21) return "Selamat petang";
  return "Selamat malam";
}

/** RM spent per month (last 6 months) from purchase records. */
function monthlySpend(items: Item[]) {
  const now = new Date();
  const months: { label: string; total: number; current: boolean }[] = [];
  for (let i = 5; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    months.push({
      label: MONTHS[d.getMonth()],
      total: 0,
      current: i === 0,
    });
  }
  const first = months[0];
  const last = months[months.length - 1];
  items.forEach((item) => {
    if (!item.last_purchased_at || item.price == null) return;
    const d = new Date(item.last_purchased_at);
    months.forEach((m, idx) => {
      const start = new Date(now.getFullYear(), now.getMonth() - (5 - idx), 1);
      const end = new Date(
        now.getFullYear(),
        now.getMonth() - (5 - idx) + 1,
        1,
      );
      if (d >= start && d < end) {
        m.total += item.price! * item.quantity;
      }
    });
  });
  void first;
  void last;
  return months;
}

export default async function DashboardPage() {
  const household = await requireHousehold();
  const supabase = await createClient();

  const { data: items } = await supabase
    .from("items")
    .select("*")
    .eq("household_id", household.id)
    .order("name");

  const { data: members } = await supabase
    .from("household_members")
    .select("user_id")
    .eq("household_id", household.id);

  const list = (items ?? []) as Item[];
  const memberCount = members?.length ?? 1;

  // pending shopping list items (banner + badge on the bell)
  const { data: listId } = await supabase.rpc("get_or_create_shopping_list", {
    p_household_id: household.id,
  });
  let pending = 0;
  let pendingNames: string[] = [];
  if (listId) {
    const { data: pendingItems } = await supabase
      .from("shopping_list_items")
      .select("name, is_completed")
      .eq("shopping_list_id", listId as string)
      .eq("is_completed", false)
      .order("created_at", { ascending: false });
    const rows = (pendingItems ?? []) as { name: string }[];
    pending = rows.length;
    pendingNames = rows.slice(0, 3).map((row) => row.name);
  }

  // belanja bulan ini
  const now = new Date();
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
  const spendThisMonth = list.reduce((sum, item) => {
    if (!item.last_purchased_at || item.price == null) return sum;
    return new Date(item.last_purchased_at) >= monthStart
      ? sum + item.price * item.quantity
      : sum;
  }, 0);

  // barang kuantiti rendah → alert + ramalan habis
  const lowStock = list
    .filter((item) => item.quantity <= 2)
    .sort((a, b) => a.quantity - b.quantity)
    .slice(0, 4);

  const months = monthlySpend(list);
  const hasSpend = months.some((m) => m.total > 0);
  const maxSpend = Math.max(...months.map((m) => m.total), 1);
  const prev = months[months.length - 2]?.total ?? 0;
  const delta =
    prev > 0 && months[months.length - 1].total > 0
      ? Math.round(((months[months.length - 1].total - prev) / prev) * 100)
      : null;

  const initials = household.name
    .split(" ")
    .map((word) => word[0])
    .filter(Boolean)
    .slice(0, 2)
    .join("")
    .toUpperCase();

  return (
    <AppShell>
      <div className="space-y-4">
        {/* header — avatars ahli, salaman, loceng senarai belian */}
        <header className="flex items-center justify-between px-1 pt-1">
          <Link href="/dapur" className="btn-press flex items-center gap-3">
            <div className="flex -space-x-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-ink text-xs font-bold text-white ring-2 ring-bg">
                {initials || "DP"}
              </div>
              {memberCount > 1 ? (
                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-moss text-xs font-bold text-ink ring-2 ring-bg">
                  +{memberCount - 1}
                </div>
              ) : null}
            </div>
            <div className="text-left">
              <p className="text-[11px] font-medium leading-[14px] text-ink-2">
                {household.name}
              </p>
              <h1 className="text-lg font-extrabold leading-[24px]">
                {greeting()}!
              </h1>
            </div>
          </Link>

          <Link
            href="/senarai"
            aria-label="Senarai belian"
            className="btn-press relative flex h-11 w-11 items-center justify-center rounded-2xl bg-white shadow-soft"
          >
            <Bell size={20} strokeWidth={1.75} className="text-ink" />
            {pending > 0 ? (
              <span className="absolute -top-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full bg-accent text-[10px] font-bold text-white ring-2 ring-bg">
                {pending}
              </span>
            ) : null}
          </Link>
        </header>

        {/* banner senarai belian — gradien olive (kad ringkasan) */}
        <Link
          href="/senarai"
          className="btn-press block rounded-2xl bg-gradient-to-br from-olive to-ink p-4 text-white shadow-card"
        >
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="text-[11px] font-semibold text-white/80">
                Senarai Belian
              </p>
              <p className="mt-1 text-2xl font-extrabold leading-[30px]">
                {pending}{" "}
                <span className="text-sm font-semibold text-white/80">
                  barang
                </span>
              </p>
              <p className="mt-1 truncate text-[11px] font-medium text-white/80">
                {pendingNames.length
                  ? pendingNames.join(" · ")
                  : "Semua dah dibeli — cantik!"}
              </p>
            </div>
            <div className="shrink-0 rounded-xl bg-white/15 p-2.5">
              <ClipboardList size={22} className="text-white" aria-hidden />
            </div>
          </div>
        </Link>

        {/* kad statistik */}
        <div className="grid grid-cols-2 gap-3">
          <Link
            href="/inventori"
            className="btn-press rounded-2xl bg-white p-4 text-left shadow-card"
          >
            <div className="mb-2 flex h-9 w-9 items-center justify-center rounded-xl bg-olive-light">
              <Package size={20} strokeWidth={1.75} className="text-olive" />
            </div>
            <p className="text-[11px] font-semibold text-ink-2">Barang Dapur</p>
            <p className="text-xl font-extrabold leading-[26px]">
              <CountUp value={list.length} />{" "}
              <span className="text-xs font-semibold text-ink-2">item</span>
            </p>
          </Link>

          <div className="rounded-2xl bg-white p-4 shadow-card">
            <div className="mb-2 flex h-9 w-9 items-center justify-center rounded-xl bg-olive-light">
              <Banknote size={20} strokeWidth={1.75} className="text-olive" />
            </div>
            <p className="text-[11px] font-semibold text-ink-2">
              Belanja Bulan Ini
            </p>
            <p className="text-xl font-extrabold leading-[26px]">
              RM
              <CountUp value={Math.round(spendThisMonth)} />
            </p>
          </div>
        </div>

        {/* banner amaran — barang nak habis */}
        {lowStock.length > 0 ? (
          <Link
            href="/inventori"
            className="btn-press flex w-full items-center gap-3 rounded-2xl bg-white px-4 py-3.5 text-left shadow-card"
          >
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-accent-soft">
              <TriangleAlert
                size={20}
                strokeWidth={1.75}
                className="text-accent"
              />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-[13px] font-bold text-accent">
                {lowStock.length} barang nak habis!
              </p>
              <p className="truncate text-[11px] font-medium text-ink-2">
                {lowStock.map((item) => item.name).join(" · ")}
              </p>
            </div>
            <ChevronRight
              size={16}
              strokeWidth={2.5}
              className="shrink-0 text-ink-3"
            />
          </Link>
        ) : null}

        {/* ramalan habis (kuantiti rendah) */}
        {lowStock.length > 0 ? (
          <section className="rounded-2xl bg-white shadow-card">
            <div className="flex items-center justify-between px-4 pt-4 pb-1">
              <div className="flex items-center gap-2">
                <h2 className="text-sm font-extrabold">Ramalan Habis</h2>
                <span className="rounded-full border border-olive/20 bg-olive-light px-2 py-0.5 text-[10px] font-bold text-olive">
                  AI
                </span>
              </div>
              <Link
                href="/inventori"
                className="py-1.5 pl-2 text-[11px] font-bold text-ink"
              >
                Lihat semua
              </Link>
            </div>
            <div className="space-y-1 px-4 pb-4 pt-2">
              {lowStock.map((item) => {
                const emoji =
                  CATEGORIES.find((c) => c.slug === categorize(item.name))
                    ?.emoji ?? "🧺";
                // quantity → anggaran "berapa lama lagi" (visual sahaja)
                const pct = Math.min(item.quantity * 20, 100);
                const bar =
                  item.quantity <= 1
                    ? "bg-accent"
                    : item.quantity === 2
                      ? "bg-moss"
                      : "bg-olive";
                return (
                  <div key={item.id} className="flex flex-col py-2.5">
                    <div className="mb-1.5 flex justify-between text-[12px] font-semibold">
                      <span className="flex items-center gap-1.5">
                        <span aria-hidden>{emoji}</span>
                        {item.name}
                        <span className="font-normal text-ink-2">
                          ({item.quantity} {item.unit ?? "unit"})
                        </span>
                      </span>
                      <span
                        className={
                          item.quantity <= 1
                            ? "font-bold text-accent"
                            : "font-bold text-ink-2"
                        }
                      >
                        {item.quantity <= 1 ? "Nak habis!" : "Kurang sikit"}
                      </span>
                    </div>
                    <div className="h-2 overflow-hidden rounded-full bg-surface-2">
                      <div
                        className={`h-full rounded-full ${bar}`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        ) : null}

        {/* perbelanjaan bulanan */}
        {hasSpend ? (
          <section className="rounded-2xl bg-white p-4 shadow-card">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-sm font-extrabold">Perbelanjaan Bulanan</h2>
              {delta != null ? (
                <span
                  className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                    delta <= 0
                      ? "bg-olive-light text-olive"
                      : "bg-accent-soft text-accent"
                  }`}
                >
                  {delta <= 0 ? "↓" : "↑"} {Math.abs(delta)}% dari{" "}
                  {months[months.length - 2].label}
                </span>
              ) : null}
            </div>
            <div className="flex h-24 items-end justify-between gap-2">
              {months.map((m) => (
                <div
                  key={m.label}
                  className="flex w-full flex-col items-center gap-1.5"
                >
                  <div
                    className={`relative w-full rounded-lg ${
                      m.current ? "bg-accent" : "bg-moss"
                    }`}
                    style={{
                      height: `${Math.max((m.total / maxSpend) * 100, 4)}%`,
                    }}
                  >
                    {m.current ? (
                      <span className="absolute -top-5 left-1/2 -translate-x-1/2 text-[9px] font-bold whitespace-nowrap text-accent">
                        RM{Math.round(m.total)}
                      </span>
                    ) : null}
                  </div>
                  <span
                    className={`text-[9px] font-semibold ${
                      m.current ? "font-extrabold text-accent" : "text-ink-3"
                    }`}
                  >
                    {m.label}
                  </span>
                </div>
              ))}
            </div>
          </section>
        ) : null}

        {/* cadangan resepi */}
        <section>
          <div className="mb-2.5 flex items-center justify-between px-1">
            <h2 className="text-sm font-extrabold">Cadangan Resepi</h2>
            <Link
              href="/resepi"
              className="py-1.5 pl-2 text-[11px] font-bold text-ink"
            >
              Lihat semua
            </Link>
          </div>
          <Link
            href="/resepi"
            className="btn-press flex w-full items-center gap-3 rounded-2xl bg-white px-4 py-4 text-left shadow-card"
          >
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-olive-light">
              <ChefHat size={20} strokeWidth={1.75} className="text-olive" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-[13px] font-bold">
                Cadang resepi ikut barang yang ada
              </p>
              <p className="text-[11px] font-medium text-ink-2">
                3 resepi setiap kali, senarai bahan kurang sekali.
              </p>
            </div>
            <ChevronRight
              size={16}
              strokeWidth={2.5}
              className="shrink-0 text-ink-3"
            />
          </Link>
        </section>

        {/* kosong — imbas resit pertama */}
        {list.length === 0 ? (
          <section className="rounded-2xl bg-white p-6 text-center shadow-card">
            <p className="text-[15px] font-semibold">Dapur masih kosong</p>
            <p className="mt-1 text-[13px] font-medium text-ink-3">
              Imbas resit pertama anda, atau tambah barang manual.
            </p>
            <Link
              href="/inventori"
              className="btn-press mt-4 inline-flex h-12 items-center justify-center rounded-full bg-accent px-6 text-[15px] font-semibold text-white"
            >
              Tambah barang pertama
            </Link>
          </section>
        ) : null}
      </div>
    </AppShell>
  );
}
