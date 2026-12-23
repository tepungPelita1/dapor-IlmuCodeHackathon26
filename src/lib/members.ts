import type { Member } from "@/lib/types";

/** user_id → name to show. The viewer is "Anda"; unnamed members get a number. */
export function memberNames(
  members: Member[],
  viewerId: string
): Record<string, string> {
  return Object.fromEntries(
    members.map((m, i) => [
      m.user_id,
      m.user_id === viewerId ? "Anda" : (m.display_name ?? `Ahli ${i + 1}`),
    ])
  );
}
