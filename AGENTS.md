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
- Feature work happens on `feat/*` branches; merge to `main` via PR.
- DB schema changes: add a new file in `supabase/migrations/`, never edit an applied migration.

## Where things live

- Pages: `src/app/<route>/page.tsx` — wrap content in `AppShell` (sidebar on desktop, bottom nav on phones, optional `aside` column)
- Shared UI: `src/app/components/ui/` — Button, Field, Sheet, Toast, Food, Stepper, EmptyState, PageHeader, Skeleton
- API routes: `src/app/api/<name>/route.ts` — all AI calls go through these, never from the client
- Server actions: `src/lib/*-actions.ts` — all return `ActionResult`; show `error` to the user
- Helpers: `household.ts` (session), `food-art.ts` (item name → picture + category), `format.ts` (RM, quantities, Malaysian dates), `types.ts`
- DB schema: `supabase/migrations/`. Inventory writes that come from a purchase go through the `add_to_inventory` / `checkout_shopping_list` RPCs so stock and `purchases` never disagree
- Design system: `DESIGN.md` — read it before building any UI

## Prices

`items.price` is per unit. Everything the user types as "harga" when buying (receipt line, checkout, manual add) is the line total; the RPC divides. Spending is read from `purchases`, never from `items`, because stock shrinks as food is used.

## Gotchas (already solved — don't undo)

- `src/lib/supabase/server.ts` calls `await connection()` before reading cookies — this fixes a Next.js 16 prerender error. Pages reading the session need `export const instant = false`.
- Next.js is v16 — check `node_modules/next/dist/docs/` for current APIs before writing code.
- Servers run in UTC. Use the helpers in `format.ts` for anything involving "today" or "this month".
- `package-lock.json` line endings show CRLF warnings on Windows — harmless.

## Before you push

`npm run lint`, `npm test` and `npm run build` must pass, and the change must be tried in the browser with `npm run dev:local`. Never commit `.env.local`.
