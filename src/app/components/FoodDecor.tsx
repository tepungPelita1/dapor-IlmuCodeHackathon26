"use client";

import { useEffect, useState, type ReactElement } from "react";
import Image from "next/image";

// Flat food illustrations scattered behind the auth card
// (source sheet: Vecteezy "illustration of various food items").
// The bread and milk are redrawn as inline SVG for crisp edges;
// the rest are transparent PNG crops from the sheet.
// Items are scattered randomly around the card after mount —
// random on every visit, decorative only (pointer-events off, aria-hidden).

type FoodItem =
  | { type: "img"; src: string; w: number; h: number }
  | { type: "svg"; Art: () => ReactElement; w: number; h: number };

type Placed = {
  item: FoodItem;
  x: number; // px, center of the item
  y: number;
  rotate: number;
  scale: number;
  duration: number;
  delay: number;
};

const EDGE = 16; // keep away from viewport edges

function BreadArt() {
  return (
    <svg viewBox="0 0 120 62" width={96} height={50} aria-hidden>
      <defs>
        <linearGradient id="fd-bread" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#FFD97A" />
          <stop offset="1" stopColor="#F5A623" />
        </linearGradient>
      </defs>
      <path
        d="M10 44 C10 24 28 14 60 14 C92 14 110 24 110 44 C110 52 92 56 60 56 C28 56 10 52 10 44 Z"
        fill="url(#fd-bread)"
      />
      <g stroke="#B9762E" strokeWidth="5" strokeLinecap="round">
        <path d="M38 22 L32 38" />
        <path d="M54 19 L52 35" />
        <path d="M70 20 L75 36" />
        <path d="M84 24 L90 38" />
      </g>
    </svg>
  );
}

function MilkArt() {
  return (
    <svg viewBox="0 0 72 84" width={54} height={63} aria-hidden>
      {/* gable top */}
      <path d="M20 28 L36 8 L52 28 Z" fill="#F5A623" />
      <path d="M36 8 L52 28 L46 28 L36 16 Z" fill="#E08915" />
      {/* body */}
      <rect x="18" y="28" width="36" height="50" rx="4" fill="#F6E7D4" />
      <text
        x="36"
        y="60"
        textAnchor="middle"
        fontSize="14"
        fontWeight="800"
        fill="#F5A623"
        fontFamily="system-ui, sans-serif"
      >
        MILK
      </text>
    </svg>
  );
}

const ITEMS: FoodItem[] = [
  { type: "svg", Art: BreadArt, w: 96, h: 50 },
  { type: "svg", Art: MilkArt, w: 54, h: 63 },
  { type: "img", src: "/food/apple.png", w: 58, h: 74 },
  { type: "img", src: "/food/carrot.png", w: 40, h: 140 },
  { type: "img", src: "/food/fish.png", w: 104, h: 64 },
  { type: "img", src: "/food/juice.png", w: 32, h: 74 },
];

/** Random-scatter placement: sample positions across the whole viewport
 *  and keep the ones furthest from the card and from each other. Items
 *  may peek from behind the card when space is tight (phone screens). */
function place(cardSelector: string): Placed[] {
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const cardEl = document.querySelector<HTMLElement>(cardSelector);
  const card = cardEl ? cardEl.getBoundingClientRect() : null;

  const items = [...ITEMS].sort(() => Math.random() - 0.5);
  const taken: { x: number; y: number; r: number }[] = [];

  const rand = (lo: number, hi: number) => lo + Math.random() * (hi - lo);

  return items.map((item) => {
    const halfW = item.w / 2;
    const halfH = item.h / 2;
    const radius = Math.max(halfW, halfH);

    let best = { x: vw / 2, y: vh / 2, score: -Infinity };
    for (let attempt = 0; attempt < 30; attempt++) {
      const x = rand(EDGE + halfW, vw - EDGE - halfW);
      const y = rand(EDGE + halfH, vh - EDGE - halfH);

      let score = Math.random() * 20; // tie-breaker jitter

      // prefer centers outside the card — distance to the card rect
      if (card) {
        const cx = Math.min(Math.max(x, card.left), card.right);
        const cy = Math.min(Math.max(y, card.top), card.bottom);
        score += Math.min(Math.hypot(x - cx, y - cy), 140) * 2;
      }

      // keep items apart from each other
      for (const p of taken) {
        const d = Math.hypot(x - p.x, y - p.y);
        const minD = p.r + radius + 16;
        if (d < minD) score -= (minD - d) * 3;
      }

      if (score > best.score) best = { x, y, score };
    }

    taken.push({ x: best.x, y: best.y, r: radius });

    // Guarantee visibility: when the card fills the viewport (short
    // screens), a chosen position can land inside the opaque card and the
    // item disappears. Nudge such positions to the nearest card edge so
    // the item peeks out from behind the card instead.
    let { x, y } = best;
    if (card) {
      const inside =
        x > card.left && x < card.right && y > card.top && y < card.bottom;
      if (inside) {
        const dl = x - card.left;
        const dr = card.right - x;
        const dt = y - card.top;
        const db = card.bottom - y;
        const PEEK = 18; // center sits this far outside the card edge
        const min = Math.min(dl, dr, dt, db);
        if (min === dl) x = card.left - PEEK;
        else if (min === dr) x = card.right + PEEK;
        else if (min === dt) y = card.top - PEEK;
        else y = card.bottom + PEEK;
      }
    }

    // keep a decent slice of the item on screen even at the viewport edge
    const minX = Math.min(item.w * 0.3, vw / 2);
    const minY = Math.min(item.h * 0.3, vh / 2);
    x = Math.min(Math.max(x, minX), vw - minX);
    y = Math.min(Math.max(y, minY), vh - minY);

    return {
      item,
      x,
      y,
      rotate: Math.random() * 24 - 12,
      scale: 0.85 + Math.random() * 0.3,
      duration: 5 + Math.random() * 3,
      delay: Math.random() * 2,
    };
  });
}

export default function FoodDecor({
  cardSelector = ".auth-flip-scene",
}: {
  cardSelector?: string;
}) {
  const [placed, setPlaced] = useState<Placed[]>([]);

  useEffect(() => {
    let frame = 0;
    let cancelled = false;

    const apply = () => {
      if (!cancelled) setPlaced(place(cardSelector));
    };
    const schedule = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(apply);
    };

    schedule();
    // re-place when the viewport changes (resize, mobile keyboard)
    window.addEventListener("resize", schedule);

    return () => {
      cancelled = true;
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", schedule);
    };
  }, [cardSelector]);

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

      {placed.map((p, i) => (
        <div
          key={p.item.type === "img" ? p.item.src : `svg-${i}`}
          className="food-float"
          style={{
            position: "absolute",
            // fixed size so Tailwind's img max-width:100% can't shrink
            // the item to the space left of the viewport edge
            width: `${p.item.w}px`,
            height: `${p.item.h}px`,
            left: `${p.x}px`,
            top: `${p.y}px`,
            transform: `translate(-50%, -50%) rotate(${p.rotate}deg) scale(${p.scale})`,
            animationDuration: `${p.duration}s`,
            animationDelay: `${p.delay}s`,
          }}
        >
          {p.item.type === "img" ? (
            <Image
              src={p.item.src}
              alt=""
              width={p.item.w}
              height={p.item.h}
              loading="eager"
              className="food-in"
            />
          ) : (
            <div className="food-in">
              <p.item.Art />
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
