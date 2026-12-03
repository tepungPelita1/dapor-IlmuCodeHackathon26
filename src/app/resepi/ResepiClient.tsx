"use client";

// UI/UX first pass per DESIGN.md — mock data, no LLM call yet.
// Next step: POST /api/suggest-recipes and wire `generate` to it.
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { ChefHat, ScanLine, Sparkles } from "lucide-react";
import RecipeCard from "../components/RecipeCard";
import type { Item, RecipeSuggestion } from "@/lib/types";

const MOCK_RECIPES: RecipeSuggestion[] = [
  {
    title: "Ayam Masak Merah",
    minutes: 35,
    servings: 4,
    ingredients: [
      { name: "ayam", quantity: "1 kg" },
      { name: "sos cili", quantity: "3 sudu besar" },
      { name: "bawang besar", quantity: "2 biji" },
      { name: "bawang putih", quantity: "5 ulas" },
      { name: "kicap manis", quantity: "1 sudu besar" },
      { name: "minyak masak", quantity: "secukup rasa" },
      { name: "tomato", quantity: "3 biji" },
      { name: "kayu manis", quantity: "1 batang" },
    ],
    steps: [
      "Tumis bawang besar, bawang putih dan rempah sehingga wangi.",
      "Masukkan ayam, gaul rata sehingga ayam separuh masak.",
      "Tambah sos cili, kicap dan tomato. Kacau sebati.",
      "Tambah air sedikit, biar mendidih 15 minit atas api kecil.",
    ],
  },
  {
    title: "Telur Dadar Berlada",
    minutes: 15,
    servings: 2,
    ingredients: [
      { name: "telur", quantity: "3 biji" },
      { name: "cili merah", quantity: "3 biji" },
      { name: "bawang besar", quantity: "1 biji" },
      { name: "bawang putih", quantity: "2 ulas" },
      { name: "minyak masak", quantity: "secukup rasa" },
      { name: "daun sup", quantity: "2 batang" },
    ],
    steps: [
      "Pukul telur dengan sedikit garam.",
      "Tumbuk cili, bawang besar dan bawang putih.",
      "Panaskan minyak, tuang telur, biar masak kedua-dua belah.",
      "Hidang bersama sambal tumbuk di tepi.",
    ],
  },
  {
    title: "Mee Goreng Kampung",
    minutes: 25,
    servings: 3,
    ingredients: [
      { name: "mee kuning", quantity: "500 g" },
      { name: "telur", quantity: "2 biji" },
      { name: "kicap manis", quantity: "2 sudu besar" },
      { name: "sos cili", quantity: "2 sudu besar" },
      { name: "bawang putih", quantity: "4 ulas" },
      { name: "tauhu", quantity: "1 blok" },
      { name: "ikan bilis", quantity: "50 g" },
      { name: "kangkung", quantity: "1 ikat" },
      { name: "limau nipis", quantity: "1 biji" },
    ],
    steps: [
      "Rendam mee kuning dengan air panas 3 minit, toskan.",
      "Tumis ikan bilis dan bawang putih sehingga wangi.",
      "Masukkan sos, kicap dan sedikit air, biar mendidih.",
      "Masukkan mee, tauhu dan telur. Kacau cepat atas api besar.",
      "Tambah kangkung akhir sekali, gaul sekata dan hidang.",
    ],
  },
];

type Phase = "idle" | "loading" | "results";

export default function ResepiClient({ inventory }: { inventory: Item[] }) {
  const router = useRouter();
  const [phase, setPhase] = useState<Phase>("idle");
  const [recipes, setRecipes] = useState<RecipeSuggestion[]>([]);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const haveSet = new Set(inventory.map((i) => i.name.trim().toLowerCase()));

  useEffect(() => {
    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
  }, []);

  const generate = () => {
    setPhase("loading");
    // TODO: replace with fetch("/api/suggest-recipes") once the route is live
    timer.current = setTimeout(() => {
      setRecipes(MOCK_RECIPES);
      setPhase("results");
    }, 2000);
  };

  if (inventory.length === 0) {
    return (
      <div className="flex flex-col items-center gap-3 py-16 text-center">
        <ChefHat size={64} strokeWidth={1.75} className="text-ink-3" />
        <p className="text-[15px] font-medium text-ink-2">
          Dapur masih kosong. Imbas resit dulu supaya chef tahu apa yang ada.
        </p>
        <button
          type="button"
          onClick={() => router.push("/scan")}
          className="btn-press flex h-13 items-center gap-2 rounded-full bg-ink px-6 py-3.5 text-[15px] font-semibold text-white"
        >
          <ScanLine size={20} strokeWidth={1.75} aria-hidden />
          Imbas resit
        </button>
      </div>
    );
  }

  if (phase === "idle") {
    return (
      <div className="space-y-8">
        <h1 className="text-[22px] font-bold leading-[28px]">
          Cadangan Resepi
        </h1>
        <div className="flex flex-col items-center gap-3 py-10 text-center">
          <ChefHat size={72} strokeWidth={1.75} className="text-ink-3" />
          <p className="text-[15px] font-medium leading-[22px] text-ink-2">
            Masak apa hari ni? Chef Dapor cadang resepi ikut {inventory.length}{" "}
            barang dalam dapur anda.
          </p>
        </div>
        <button
          type="button"
          onClick={generate}
          className="btn-press flex h-13 w-full items-center justify-center gap-2 rounded-full bg-ink px-6 py-4 text-[15px] font-semibold text-white"
        >
          <Sparkles size={20} strokeWidth={1.75} aria-hidden />
          Cadangkan resepi
        </button>
      </div>
    );
  }

  if (phase === "loading") {
    return (
      <div className="space-y-6">
        <h1 className="text-[22px] font-bold leading-[28px]">
          Cadangan Resepi
        </h1>
        <div className="flex items-center gap-3 rounded-[var(--radius-md)] bg-surface px-4 py-3.5">
          <ChefHat size={24} strokeWidth={1.75} className="text-ink-3" />
          <div>
            <p className="text-[15px] font-semibold text-ink">
              Chef tengah semak dapur anda…
            </p>
            <p className="text-[13px] font-medium text-ink-3">
              {inventory.length} barang dianalisis · 3 resepi akan dicadang
            </p>
          </div>
        </div>
        <div className="space-y-4">
          {[0, 1, 2].map((i) => (
            <div
              key={i}
              className="animate-pulse overflow-hidden rounded-[var(--radius-lg)] bg-white shadow-card"
            >
              <div className="aspect-[4/3] bg-surface" />
              <div className="space-y-3 p-4">
                <div className="h-5 w-3/5 rounded bg-surface" />
                <div className="h-3.5 w-2/5 rounded bg-surface" />
                <div className="mt-2 space-y-2">
                  <div className="h-3.5 w-full rounded bg-surface" />
                  <div className="h-3.5 w-5/6 rounded bg-surface" />
                  <div className="h-3.5 w-4/6 rounded bg-surface" />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-[22px] font-bold leading-[28px]">
          Cadangan Resepi
        </h1>
        <button
          type="button"
          onClick={generate}
          className="btn-press rounded-full px-3.5 py-1.5 text-[13px] font-semibold text-accent hover:bg-accent-soft"
        >
          Cadangkan semula
        </button>
      </div>

      <div className="space-y-4">
        {recipes.map((recipe) => (
          <RecipeCard key={recipe.title} recipe={recipe} haveSet={haveSet} />
        ))}
      </div>
    </div>
  );
}
