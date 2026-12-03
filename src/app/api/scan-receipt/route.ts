import { NextResponse } from "next/server";

// Placeholder for Iffat's scan-receipt endpoint (feat/scan-receipt).
// Real implementation: fetch image from Supabase Storage → vision LLM
// with structured JSON output → return parsed items.
export async function POST() {
  return NextResponse.json(
    { error: "Belum dilaksanakan — lihat feat/scan-receipt" },
    { status: 501 }
  );
}
