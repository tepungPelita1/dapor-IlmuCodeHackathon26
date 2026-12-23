"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

/** Fetch fresh data when the app comes back to the front, like a reopened phone. */
export function useRefreshOnReturn() {
  const router = useRouter();
  useEffect(() => {
    const refresh = () => {
      if (document.visibilityState === "visible") router.refresh();
    };
    document.addEventListener("visibilitychange", refresh);
    return () => document.removeEventListener("visibilitychange", refresh);
  }, [router]);
}
