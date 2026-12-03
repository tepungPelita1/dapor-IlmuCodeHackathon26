// Owner: Aizam (feat/recipe-suggest)
// Inventori → POST /api/suggest-recipes → 3 resepi BM + bahan kurang →
// tambah ke senarai beli.
import { ChefHat } from "lucide-react";
import AppShell from "../components/AppShell";

export default function ResepiPage() {
  return (
    <AppShell>
      <div className="space-y-6">
        <h1 className="text-[22px] font-bold leading-[28px]">
          Cadangan Resepi
        </h1>

        <div className="flex flex-col items-center justify-center gap-3 rounded-xl bg-surface px-6 py-16">
          <ChefHat size={40} strokeWidth={1.75} className="text-ink-3" />
          <p className="text-center text-[15px] font-medium text-ink-2">
            Belum siap — Aizam bina di sini (branch{" "}
            <code className="text-[13px]">feat/recipe-suggest</code>).
          </p>
        </div>
      </div>
    </AppShell>
  );
}
