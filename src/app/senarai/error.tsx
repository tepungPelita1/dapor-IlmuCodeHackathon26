"use client";

import { useEffect } from "react";
import AppShell from "../components/AppShell";
import Button from "../components/ui/Button";
import EmptyState from "../components/ui/EmptyState";

export default function SenaraiError({
  error,
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <AppShell>
      <EmptyState
        art="/food/basket.png"
        title="Senarai tak dapat dibuka"
        body="Mungkin sambungan terganggu. Senarai anda selamat, cuba buka sekali lagi."
      >
        <Button onClick={retry}>Cuba lagi</Button>
      </EmptyState>
    </AppShell>
  );
}
