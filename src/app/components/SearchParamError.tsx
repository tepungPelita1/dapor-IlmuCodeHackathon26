"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";

const DEFAULT_MESSAGES: Record<string, string> = {
  "1": "Sesuatu tidak kena. Cuba lagi.",
};

/**
 * Renders an error banner from a `?error=` search param.
 * Reading searchParams in a child wrapped in Suspense keeps the page
 * prerenderable under Cache Components.
 */
export function SearchParamError({
  messages,
}: {
  messages?: Record<string, string>;
}) {
  return (
    <Suspense fallback={null}>
      <ErrorBanner messages={messages ?? DEFAULT_MESSAGES} />
    </Suspense>
  );
}

function ErrorBanner({ messages }: { messages: Record<string, string> }) {
  const searchParams = useSearchParams();
  const code = searchParams.get("error");
  if (!code) return null;

  return (
    <p className="mb-4 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">
      {messages[code] ?? DEFAULT_MESSAGES["1"]}
    </p>
  );
}
