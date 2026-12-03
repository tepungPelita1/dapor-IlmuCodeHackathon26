// Quick local test for the ILMU recipe API — run BEFORE implementing
// the /api/suggest-recipes route handler.
//
// Usage:  node scripts/test-recipe-api.mjs
// Needs:  ILMU_API_KEY + ILMU_API_BASE_URL in .env.local
//
// Reads a hardcoded sample inventory (like a seeded dapur) so no DB needed.

import { readFileSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");

// tiny .env.local parser — no dependency needed
function loadEnv() {
  const raw = readFileSync(resolve(root, ".env.local"), "utf8");
  for (const line of raw.split(/\r?\n/)) {
    const m = line.match(/^([A-Z_]+)=(.*)$/);
    if (m) process.env[m[1]] ??= m[2].trim();
  }
}
loadEnv();

const KEY = process.env.ILMU_API_KEY;
const BASE = process.env.ILMU_API_BASE_URL;

if (!KEY || !BASE) {
  console.error("✗ ILMU_API_KEY / ILMU_API_BASE_URL tak dijumpai dalam .env.local");
  console.error("  Buka .env.local, isi nilai, lepas tu cuba lagi.");
  process.exit(1);
}

// contoh inventori dapur Malaysia — sama format yang akan datang dari Supabase
const INVENTORY = [
  { name: "ayam", quantity: 1, unit: "kg" },
  { name: "bawang besar", quantity: 3, unit: "biji" },
  { name: "bawang putih", quantity: 1, unit: "ulas" },
  { name: "sos cili", quantity: 1, unit: "botol" },
  { name: "kicap manis", quantity: 1, unit: "botol" },
  { name: "beras", quantity: 5, unit: "kg" },
  { name: "minyak masak", quantity: 1, unit: "liter" },
  { name: "kuning telur", quantity: 6, unit: "biji" },
  { name: "halia", quantity: 1, unit: "ketul" },
  { name: "asam jawa", quantity: 1, unit: "pkt" },
];

const prompt = `Anda seorang chef rumah Malaysia. Berdasarkan senarai barang dapur berikut, cadangkan 3 resepi yang boleh dimasak hari ini.

Barang yang ada:
${INVENTORY.map((i) => `- ${i.name} (${i.quantity} ${i.unit})`).join("\n")}

Untuk setiap resepi, berikan:
- Nama resepi (Bahasa Malaysia)
- Senarai bahan yang sudah ada di dapur
- Senarai bahan yang TIADA dan perlu dibeli (jika ada)
- Masa memasak (minit)
- Langkah-langkah ringkas (5-7 langkah)

Balas dalam format JSON sahaja:
{"recipes":[{"name":"","have":[],"missing":[],"time_minutes":0,"steps":[]}]}`;

async function main() {
  console.log("→ Hantar prompt ke", BASE, "...");
  const res = await fetch(`${BASE}/chat/completions`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${KEY}`,
    },
    body: JSON.stringify({
      model: process.env.ILMU_MODEL ?? "default",
      messages: [
        {
          role: "user",
          content: prompt,
        },
      ],
    }),
  });

  if (!res.ok) {
    console.error(`✗ API balas ${res.status}`);
    console.error((await res.text()).slice(0, 500));
    process.exit(1);
  }

  const data = await res.json();
  const text = data.choices?.[0]?.message?.content ?? JSON.stringify(data);
  console.log("✓ API berjaya!\n");

  // cuba parse JSON dari jawapan
  try {
    const json = JSON.parse(
      text.replace(/^```json\s*/i, "").replace(/```\s*$/, ""),
    );
    for (const r of json.recipes.slice(0, 3)) {
      console.log(`🍳 ${r.name} (~${r.time_minutes} min)`);
      console.log(`   Ada: ${r.have.join(", ")}`);
      if (r.missing?.length) console.log(`   Kurang: ${r.missing.join(", ")}`);
      console.log("");
    }
  } catch {
    // model mungkin balas teks biasa — papar mentah
    console.log(text);
  }
}

main().catch((e) => {
  console.error("✗ Ralat:", e.message);
  process.exit(1);
});
