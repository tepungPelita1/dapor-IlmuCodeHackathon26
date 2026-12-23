"use client";

import { useEffect, useState } from "react";
import Button from "../components/ui/Button";
import { FoodArt } from "../components/ui/Food";
import Skeleton from "../components/ui/Skeleton";

// Only says what is known: the request went out and how long it has taken.
function statusAt(seconds: number, itemCount: number) {
  if (seconds < 5) return `Chef sedang lihat ${itemCount} bahan di dapur anda`;
  if (seconds < 15) return "Chef sedang fikirkan 3 resepi";
  if (seconds < 30) return "Biasanya siap dalam 10 hingga 40 saat";
  return "Lama sikit kali ini, tunggu sekejap lagi";
}

export default function LoadingRecipes({
  itemCount,
  onCancel,
}: {
  itemCount: number;
  onCancel: () => void;
}) {
  const [seconds, setSeconds] = useState(0);
  useEffect(() => {
    const timer = window.setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => window.clearInterval(timer);
  }, []);
  const status = statusAt(seconds, itemCount);

  return (
    <div>
      <div className="flex items-center gap-4">
        <span className="animate-wiggle">
          <FoodArt src="/food/cooking.png" size={64} />
        </span>
        <p
          key={status}
          role="status"
          className="min-w-0 flex-1 animate-rise text-[18px] leading-6 font-semibold text-balance"
        >
          {status}
        </p>
        <Button variant="secondary" size="sm" onClick={onCancel}>
          Batal
        </Button>
      </div>
      <div className="mt-6 grid gap-5 lg:grid-cols-3">
        {[0, 1, 2].map((i) => (
          <div key={i} className="overflow-hidden rounded-lg bg-white shadow-card">
            <Skeleton className="h-[196px] rounded-none" />
            <div className="p-4">
              <Skeleton className="h-6 w-3/4 rounded-sm" />
              <Skeleton className="mt-2.5 h-4 w-1/2 rounded-sm" />
              <Skeleton className="mt-5 h-4 w-2/3 rounded-sm" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
