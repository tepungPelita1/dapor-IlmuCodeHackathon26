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
