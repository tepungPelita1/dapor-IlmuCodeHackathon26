import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { getHouseholdForUser } from "@/lib/household";
import type { Item, RecipeSuggestion, RecipeIngredient } from "@/lib/types";

// POST /api/suggest-recipes
// Reads the household inventory server-side, calls the ILMU chat API with a
// BM prompt, and returns 3 recipe suggestions. The LLM only proposes
// ingredients; whether an ingredient is "ada" is decided in code against the
// real inventory so the UI can never claim an item that isn't there.
//
// Body (optional): { "recentOnly": true } — focus on items purchased in the
// last 3 days (the "just scanned a receipt" flow) instead of everything.

const RECENT_DAYS = 3;

// naive per-user cooldown so a demo can't burn credits by spamming
const COOLDOWN_MS = 30_000;
const lastCallByUser = new Map<string, number>();

type ApiRecipe = {
  title?: unknown;
  name?: unknown;
  minutes?: unknown;
  time_minutes?: unknown;
  servings?: unknown;
  ingredients?: unknown;
  steps?: unknown;
};

export async function POST(request: Request) {
  const key = process.env.ILMU_API_KEY;
  const base = process.env.ILMU_API_BASE_URL ?? "https://api.ilmu.ai/v1";
  if (!key) {
    return NextResponse.json(
      { error: "ILMU_API_KEY belum dikonfigurasi pada pelayan." },
      { status: 500 }
    );
  }

  const supabase = await createClient();
  const { data: userData } = await supabase.auth.getUser();
  const userId = userData.user?.id;
  if (!userId) {
    return NextResponse.json({ error: "Tidak log masuk." }, { status: 401 });
  }

  // rate limit: one generate per user per cooldown window
  const last = lastCallByUser.get(userId) ?? 0;
  if (Date.now() - last < COOLDOWN_MS) {
    return NextResponse.json(
      { error: "Sabar sikit — tunggu beberapa saat sebelum cadang semula." },
      { status: 429 }
    );
  }

  const household = await getHouseholdForUser();
  if (!household) {
    return NextResponse.json({ error: "Dapur tidak dijumpai." }, { status: 400 });
  }

  let recentOnly = false;
  try {
    recentOnly = Boolean((await request.json())?.recentOnly);
  } catch {
    // empty body is fine
  }

  let query = supabase
    .from("items")
    .select("name, quantity, unit")
    .eq("household_id", household.id);

  if (recentOnly) {
    const cutoff = new Date(
      Date.now() - RECENT_DAYS * 24 * 60 * 60 * 1000
    ).toISOString();
    query = query.gte("last_purchased_at", cutoff);
  }

  const { data: items } = await query.order("name");
  const inventory = (items ?? []) as Pick<Item, "name" | "quantity" | "unit">[];

  if (inventory.length === 0) {
    return NextResponse.json(
      {
        error:
          recentOnly
            ? "Tiada barang baru dalam 3 hari lepas — imbas resit dulu."
            : "Dapur masih kosong — imbas resit atau tambah barang dulu.",
      },
      { status: 400 }
    );
  }

  const inventoryLines = inventory
    .map((i) => `- ${i.name} (${i.quantity} ${i.unit ?? "unit"})`)
    .join("\n");

  const prompt = `Anda seorang chef rumah Malaysia. Berdasarkan senarai barang dapur berikut, cadangkan 3 resepi masakan Malaysia yang praktikal untuk keluarga. Pilih resepi yang majoriti bahan sudah ada dalam senarai.

Barang yang ada:
${inventoryLines}

Untuk setiap resepi berikan:
- title: nama resepi dalam Bahasa Malaysia
- minutes: anggaran masa memasak dalam minit (nombor)
- servings: untuk berapa orang (nombor)
- ingredients: senarai SEMUA bahan yang resepi perlukan sebagai objek {name, quantity} — guna nama barang runcit biasa (contoh "ayam", "sos cili", "bawang besar") dan kuantiti seperti "500 g", "2 biji"
- steps: 4-6 langkah ringkas dalam Bahasa Malaysia

Balas dalam JSON sahaja, tanpa sebarang teks lain:
{"recipes":[{"title":"","minutes":30,"servings":4,"ingredients":[{"name":"","quantity":""}],"steps":[""]}]}`;

  let text: string;
  try {
    const res = await fetch(`${base}/chat/completions`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${key}`,
      },
      body: JSON.stringify({
        model: process.env.ILMU_MODEL ?? "default",
        messages: [{ role: "user", content: prompt }],
      }),
    });

    if (!res.ok) {
      const detail = (await res.text()).slice(0, 300);
      console.error(`suggest-recipes: ILMU API ${res.status}: ${detail}`);
      return NextResponse.json(
        { error: "Chef sibuk sekarang — cuba semula nanti." },
        { status: 502 }
      );
    }

    const data = await res.json();
    text = data.choices?.[0]?.message?.content ?? "";
  } catch (e) {
    console.error("suggest-recipes: fetch failed", e);
    return NextResponse.json(
      { error: "Tidak dapat hubungi chef — semak sambungan." },
      { status: 502 }
    );
  }

  lastCallByUser.set(userId, Date.now());

  // parse and normalize the model's reply
  let raw: { recipes?: ApiRecipe[] };
  try {
    const cleaned = text
      .trim()
      .replace(/^```(?:json)?\s*/i, "")
      .replace(/```\s*$/, "");
    raw = JSON.parse(cleaned);
  } catch {
    console.error("suggest-recipes: could not parse LLM reply:", text.slice(0, 300));
    return NextResponse.json(
      { error: "Cadangan rosak — cuba semula." },
      { status: 502 }
    );
  }

  const recipes: RecipeSuggestion[] = (raw.recipes ?? [])
    .slice(0, 3)
    .map((r) => {
      const ingredients: RecipeIngredient[] = Array.isArray(r.ingredients)
        ? (r.ingredients as Array<Record<string, unknown>>)
            .filter(
              (ing) =>
                typeof ing?.name === "string" && (ing.name as string).trim() !== ""
            )
            .map((ing) => ({
              name: (ing.name as string).trim(),
              quantity:
                typeof ing.quantity === "string" ? ing.quantity.trim() : "",
            }))
        : [];

      const steps: string[] = Array.isArray(r.steps)
        ? (r.steps as unknown[])
            .filter((s): s is string => typeof s === "string" && s.trim() !== "")
            .map((s) => s.trim())
        : [];

      return {
        title: typeof (r.title ?? r.name) === "string" ? String(r.title ?? r.name).trim() : "",
        minutes: Number(r.minutes ?? r.time_minutes) || 30,
        servings: Number(r.servings) || 4,
        ingredients,
        steps,
      };
    })
    .filter((r) => r.title !== "" && r.ingredients.length > 0);

  if (recipes.length === 0) {
    return NextResponse.json(
      { error: "Cadangan rosak — cuba semula." },
      { status: 502 }
    );
  }

  return NextResponse.json({ recipes });
}
