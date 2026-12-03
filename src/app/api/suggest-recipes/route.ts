import { NextResponse } from "next/server";

// Placeholder for Aizam's suggest-recipes endpoint (feat/recipe-suggest).
// Real implementation: fetch current inventory → LLM prompt BM →
// 3 resepi + bahan kurang → return JSON.
export async function POST() {
  return NextResponse.json(
    { error: "Belum dilaksanakan — lihat feat/recipe-suggest" },
    { status: 501 }
  );
}
