<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

## Dapor — rules for AI agents

- Bahasa UI: Bahasa Malaysia. Code/comments/commits: English.
- **API keys server-side only** — any ILMU/AI call goes in `src/app/api/*` route handlers, keys in env vars, never `NEXT_PUBLIC_*`.
- Supabase: use the SSR client pattern (`@supabase/ssr`) — browser client, server client, and middleware session refresh. RLS is the security boundary; never use the service role key in client code.
- Item names: lowercase + trim before insert. `unit` nullable, stored as-is from receipt.
- Feature work happens on `feat/*` branches (see README); merge to `main` via PR.
- DB schema changes: add a new file in `supabase/migrations/`, never edit an applied migration.

## Team ownership — find YOUR task here

Work ONLY in your own branch and the files listed for you. Do not touch other people's pages/routes.

| Owner | Branch | Task |
|---|---|---|
| Iffat | `feat/scan-receipt` | Receipt OCR scan |
| Aizam | `feat/recipe-suggest` | Recipe suggestions |
| Kirin | `feat/household-realtime` | Realtime shopping list + members |
| Sokongan | `feat/shared-ui` | Shared components + review screen |

**Before starting: `git fetch origin && git rebase origin/main`** — main has the design system, your branch must be up to date with it.

### Iffat — receipt scan (hero feature)
- Files: `src/app/scan/page.tsx`, `src/app/api/scan-receipt/route.ts` (both are stubs — replace them)
- Flow: upload photo → route handler calls vision LLM with structured output prompt → return JSON `{items: [{name, quantity, unit, price}]}` → user reviews/edits → insert into `items` table
- Full spec: PLAN.md §5 "OCR Resit". Keywords like "sos cili" may mix BM/English — prompt must handle both. Ignore product codes, tax, rounding.
- Store photo in Supabase Storage, save row in `receipts` table.

### Aizam — recipe suggestions
- Files: `src/app/resepi/page.tsx`, `src/app/api/suggest-recipes/route.ts` (both stubs — replace them)
- Flow: read household inventory from `items` → prompt LLM in BM ("chef rumah Malaysia, cadangkan 3 resepi, senarikan bahan kurang") → return recipes + missing ingredients → button adds missing items to `shopping_list_items` with `source='recipe'`
- Test the API first: `node scripts/test-recipe-api.mjs` (needs `ILMU_API_KEY` in .env.local, ask Aizam/team lead)

### Kirin — realtime + members
- Files: `src/app/senarai/page.tsx` (stub — replace it)
- Build: default shopping list per household (`shopping_lists` + `shopping_list_items`, RPC `get_or_create_shopping_list` exists), realtime sync via Supabase realtime subscription, source badge on each item (see `SOURCE_LABEL` in `src/lib/types.ts`)
- New items from other members should animate in (fade + slide, per DESIGN.md §9)
- Fallback if realtime fails on mobile: poll every 5s

### Sokongan — shared components + review screen
- Files: `src/app/components/*`
- Build: review screen for scanned items (edit name/qty/unit/price per row, delete, total at bottom, sticky primary button "Sahkan & masuk inventori (N)"), then polish shared components (toast, bottom sheet, badges) per DESIGN.md §6
- Design tokens already exist in `globals.css` — use `bg-surface`, `text-ink-2`, `rounded-lg`, `shadow-card`, never raw hex colors

## Where things live

- Pages: `src/app/<route>/page.tsx` — always wrap content in `AppShell` (`src/app/components/AppShell.tsx`) for the responsive layout
- API routes: `src/app/api/<name>/route.ts` — all AI calls MUST go through these, never from client
- Shared helpers: `src/lib/` — `household.ts` (session), `inventory-actions.ts` (CRUD), `categories.ts` (pastel category per item), `types.ts` (DB types)
- DB schema: `supabase/migrations/` — already applied to production; new columns need a NEW migration file, reviewed by team lead
- Design system: `DESIGN.md` — read it before building any UI; follow tokens strictly

## Gotchas (already solved — don't undo)

- `src/lib/supabase/server.ts` calls `await connection()` before reading cookies — this fixes a Next.js 16 prerender error. Pages reading the session need `export const instant = false`.
- Next.js is v16 — check `node_modules/next/dist/docs/` for current APIs before writing code; older patterns from training data may be wrong.
- `package-lock.json` line endings show CRLF warnings on Windows — harmless, ignore them.

## Done with your task?

1. `npm run lint` + `npm run build` must pass locally
2. Test your feature in the browser at localhost:3000
3. Commit + push to YOUR feat branch, open a PR to main — team lead reviews and merges
4. Never commit `.env.local` (git already ignores it)
