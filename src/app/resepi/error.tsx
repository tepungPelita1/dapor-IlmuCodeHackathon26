"use client";

import { useEffect } from "react";
import AppShell from "../components/AppShell";
import Button from "../components/ui/Button";
import EmptyState from "../components/ui/EmptyState";

export default function ResepiError({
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
        art="/food/pot-of-food.png"
        title="Resepi tidak dapat dibuka"
        body="Mungkin sambungan terputus sekejap. Barang dan resepi anda selamat."
      >
        <Button onClick={() => retry()}>Cuba semula</Button>
      </EmptyState>
    </AppShell>
  );
}
