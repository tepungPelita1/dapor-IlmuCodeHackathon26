"use client";

import { useEffect, useState } from "react";
import Image from "next/image";

// Flat food illustrations (Vecteezy) scattered behind the auth card.
// Positions are picked client-side AFTER mount (random on every visit),
// so the server render and hydration always match. Decorative only:
// pointer-events off, aria-hidden, sits behind the opaque card.

type PlacedItem = {
  src: string;
  w: number;
  h: number;
  x: number; // viewport %
  y: number; // viewport %
  rotate: number;
  scale: number;
  duration: number;
  delay: number;
};

const ITEMS = [
  { src: "/food/bread.png", w: 92, h: 48 },
  { src: "/food/milk.png", w: 60, h: 66 },
  { src: "/food/apple.png", w: 58, h: 74 },
  { src: "/food/carrot.png", w: 40, h: 140 },
  { src: "/food/fish.png", w: 96, h: 68 },
  { src: "/food/juice.png", w: 50, h: 59 },
];

// anchor slots around the edges — the card covers the middle, so items
// peek out from the margins; jitter makes every visit slightly different
const SLOTS = [
  { x: 10, y: 12 },
  { x: 50, y: 5 },
  { x: 89, y: 13 },
  { x: 7, y: 86 },
  { x: 52, y: 92 },
  { x: 91, y: 84 },
];

export default function FoodDecor() {
  const [placed, setPlaced] = useState<PlacedItem[]>([]);

  useEffect(() => {
    let cancelled = false;
    // randomize inside a rAF callback (not synchronously in the effect) —
    // items fade in on the next frame anyway
    const frame = requestAnimationFrame(() => {
      if (cancelled) return;
      const slots = [...SLOTS].sort(() => Math.random() - 0.5);
      setPlaced(
        ITEMS.map((item, i) => ({
          ...item,
          x: slots[i].x + (Math.random() * 8 - 4),
          y: slots[i].y + (Math.random() * 6 - 3),
          rotate: Math.random() * 24 - 12,
          scale: 0.85 + Math.random() * 0.3,
          duration: 5 + Math.random() * 3,
          delay: Math.random() * 2,
        }))
      );
    });
    return () => {
      cancelled = true;
      cancelAnimationFrame(frame);
    };
  }, []);

  if (placed.length === 0) return null;

  return (
    <div
      aria-hidden
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
    >
      <style>{`
        @keyframes food-in {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        .food-in { animation: food-in 600ms var(--ease-soft) both; }
        @keyframes food-float {
          from { transform: translateY(0); }
          to { transform: translateY(-10px); }
        }
        .food-float { animation: food-float 6s ease-in-out infinite alternate; }
        @media (prefers-reduced-motion: reduce) {
          .food-float { animation: none; }
        }
      `}</style>

      {placed.map((item) => (
        <div
          key={item.src}
          className="food-float"
          style={{
            position: "absolute",
            left: `${item.x}%`,
            top: `${item.y}%`,
            transform: `translate(-50%, -50%) rotate(${item.rotate}deg) scale(${item.scale})`,
            animationDuration: `${item.duration}s`,
            animationDelay: `${item.delay}s`,
          }}
        >
          <Image
            src={item.src}
            alt=""
            width={item.w}
            height={item.h}
            loading="eager"
            className="food-in"
          />
        </div>
      ))}
    </div>
  );
}
