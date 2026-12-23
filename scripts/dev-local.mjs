// Run the app against the local Supabase stack instead of the hosted one.
//   npm run db:start   (once, needs Docker)
//   npm run dev:local  [-- -p 3001]
import { execSync, spawn } from "node:child_process";

const status = JSON.parse(
  execSync("supabase status -o json", { stdio: ["ignore", "pipe", "ignore"] }).toString()
);

spawn(
  process.execPath,
  ["node_modules/next/dist/bin/next", process.env.NEXT_CMD ?? "dev", ...process.argv.slice(2)],
  {
    stdio: "inherit",
    env: {
      ...process.env,
      // real env vars win over .env.local
      NEXT_PUBLIC_SUPABASE_URL: status.API_URL,
      NEXT_PUBLIC_SUPABASE_ANON_KEY: status.ANON_KEY,
    },
  }
).on("exit", (code) => process.exit(code ?? 0));
