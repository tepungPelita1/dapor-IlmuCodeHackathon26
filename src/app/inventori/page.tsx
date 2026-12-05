// Inventori penuh — semua barang dapur (dah pindah dari halaman utama;
// halaman utama sekarang dashboard ringkasan).
import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { requireHousehold } from "@/lib/household";
import AddItemForm from "../components/AddItemForm";
import AppShell from "../components/AppShell";
import InventoryGrid from "./InventoryGrid";
import type { Item } from "@/lib/types";

// this page always reads the auth session and inventory — dynamic by nature
export const instant = false;

export default async function InventoriPage() {
  const household = await requireHousehold();
  const supabase = await createClient();

  const { data: items } = await supabase
    .from("items")
    .select("*")
    .eq("household_id", household.id)
    .order("name");

  const list = (items ?? []) as Item[];

  return (
    <AppShell>
      <div className="space-y-7">
        <header className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link
              href="/"
              aria-label="Kembali ke Utama"
              className="btn-press flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-white shadow-soft"
            >
              <ChevronLeft size={22} strokeWidth={2} className="text-ink" />
            </Link>
            <div>
              <p className="text-[11px] font-semibold leading-[14px] text-ink-3">
                {household.name}
              </p>
              <h1 className="text-[22px] font-bold leading-[28px]">
                Inventori
              </h1>
            </div>
          </div>
          <div className="rounded-sm bg-surface px-3 py-2 text-right">
            <p className="text-[11px] font-semibold leading-[14px] text-ink-3">
              Kod jemputan
            </p>
            <p className="font-mono text-sm font-bold tracking-widest text-accent">
              {household.invite_code}
            </p>
          </div>
        </header>

        <AddItemForm />

        {list.length === 0 ? (
          <div className="rounded-xl bg-white px-4 py-12 text-center shadow-card">
            <p className="text-[15px] font-semibold">Dapur masih kosong</p>
            <p className="mt-1 text-[13px] font-medium text-ink-3">
              Imbas resit pertama anda, atau tambah barang manual.
            </p>
          </div>
        ) : (
          <InventoryGrid items={list} />
        )}
      </div>
    </AppShell>
  );
}
