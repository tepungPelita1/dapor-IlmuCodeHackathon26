/**
 * The public demo runs on Cloudflare Workers with NEXT_PUBLIC_DEMO=1. Receipt
 * reading needs a Node server, so it is switched off there. Visitors get a
 * guest account with a sample kitchen of their own (supabase/demo.sql).
 */
export const IS_DEMO = process.env.NEXT_PUBLIC_DEMO === "1";
