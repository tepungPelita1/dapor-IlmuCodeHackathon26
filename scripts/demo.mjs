// Build, try or publish the public demo on Cloudflare Workers.
//   npm run demo -- preview          build against local Supabase, run locally
//   npm run demo -- deploy           build against .env.local, publish
import { execSync } from "node:child_process";

const mode = process.argv[2];
if (mode !== "preview" && mode !== "deploy") {
  console.error("Usage: npm run demo -- preview | deploy");
  process.exit(1);
}

const env = { ...process.env, NEXT_PUBLIC_DEMO: "1" };
if (mode === "preview") {
  // real env vars win over .env.local
  const status = JSON.parse(
    execSync("supabase status -o json", { stdio: ["ignore", "pipe", "ignore"] }).toString()
  );
  env.NEXT_PUBLIC_SUPABASE_URL = status.API_URL;
  env.NEXT_PUBLIC_SUPABASE_ANON_KEY = status.ANON_KEY;
}

const run = (command) => execSync(command, { stdio: "inherit", env });
run("npx opennextjs-cloudflare build");
run(mode === "preview" ? "npx wrangler dev --port 8788 --ip 127.0.0.1" : "npx wrangler deploy");
