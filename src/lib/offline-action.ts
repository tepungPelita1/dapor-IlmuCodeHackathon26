import { unstable_rethrow } from "next/navigation";
import { OFFLINE } from "@/lib/auth-errors";
import type { ActionResult } from "@/lib/types";

/** Server actions reject when the network is down; turn that into a message. */
export async function attempt<T>(
  run: () => Promise<ActionResult<T>>
): Promise<ActionResult<T>> {
  try {
    return await run();
  } catch {
    return { ok: false, error: "Tiada sambungan. Cuba lagi sekejap." };
  }
}

/**
 * Wrap a form action so a dropped connection shows inline and keeps the form,
 * instead of throwing to the error page.
 */
export function offlineSafe<S extends { error?: string }>(
  action: (state: S, formData: FormData) => Promise<S>
) {
  return async (state: S, formData: FormData): Promise<S> => {
    try {
      return await action(state, formData);
    } catch (error) {
      unstable_rethrow(error); // redirect() travels as an error
      return { ...state, ...Object.fromEntries(formData), error: OFFLINE };
    }
  };
}
