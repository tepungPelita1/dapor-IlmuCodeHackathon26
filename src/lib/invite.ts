// No imports, so `npm test` can load it directly.

/** Clean typed or pasted text into an invite code. A whole invite link works too. */
export function cleanInviteCode(text: string): string {
  const fromLink = text.match(/[?&]kod=([^&#\s]+)/i)?.[1];
  return (fromLink ?? text)
    .replace(/[^a-z0-9]/gi, "")
    .slice(0, 6)
    .toUpperCase();
}

export const invitePath = (code: string) => `/onboarding?kod=${code}`;

/**
 * Where to go after signing in. Only same-origin paths survive: the URL parser
 * applies the same rules as browsers ("\" is "/", tabs vanish), so "//evil.com",
 * "/\evil.com" and "/.//evil.com" all fall back to home.
 */
export function safeNext(next: unknown): string {
  if (typeof next !== "string" || !next.startsWith("/")) return "/";
  const base = "http://dapor.invalid";
  if (!URL.canParse(next, base)) return "/";
  const { origin, pathname, search } = new URL(next, base);
  const loops = pathname === "/login" || pathname === "/signup";
  if (origin !== base || pathname.startsWith("//") || loops) return "/";
  return pathname + search;
}

/** "/login" or "/signup", carrying `next` along when it matters. */
export function withNext(path: string, next: string): string {
  return next === "/" ? path : `${path}?next=${encodeURIComponent(next)}`;
}
