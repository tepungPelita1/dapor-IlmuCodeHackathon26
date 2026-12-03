"use client";

import { useEffect, useState, type ReactElement } from "react";
import Image from "next/image";

// Flat food illustrations scattered behind the auth card
// (source sheet: Vecteezy "illustration of various food items").
// The bread and milk are redrawn as inline SVG for crisp edges;
// the rest are transparent PNG crops from the sheet.
// Items are placed in the free space AROUND the card after mount —
// random on every visit, decorative only (pointer-events off, aria-hidden).

type Rect = { x0: number; y0: number; x1: number; y1: number };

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
const GAP = 14; // keep away from the card
const MIN_BAND = 44; // a band narrower than this is not used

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

/** Free-space bands around the card (top / bottom / left / right). */
function bandsAroundCard(cardSelector: string): Rect[] {
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const card = document.querySelector<HTMLElement>(cardSelector);
  const bands: Rect[] = [];

  if (card) {
    const r = card.getBoundingClientRect();
    if (r.top - GAP - EDGE >= MIN_BAND) {
      bands.push({ x0: EDGE, y0: EDGE, x1: vw - EDGE, y1: r.top - GAP });
    }
    if (vh - EDGE - (r.bottom + GAP) >= MIN_BAND) {
      bands.push({ x0: EDGE, y0: r.bottom + GAP, x1: vw - EDGE, y1: vh - EDGE });
    }
    if (r.left - GAP - EDGE >= MIN_BAND) {
      bands.push({ x0: EDGE, y0: r.top, x1: r.left - GAP, y1: r.bottom });
    }
    if (vw - EDGE - (r.right + GAP) >= MIN_BAND) {
      bands.push({ x0: r.right + GAP, y0: r.top, x1: vw - EDGE, y1: r.bottom });
    }
  }

  // tiny viewport: let items float behind the card instead
  if (bands.length === 0) {
    bands.push({ x0: EDGE, y0: EDGE, x1: vw - EDGE, y1: vh - EDGE });
  }
  return bands;
}

/** Clamp a value into [lo, hi]; center of the range when it is inverted. */
function clampCenter(value: number, lo: number, hi: number) {
  if (lo > hi) return (lo + hi) / 2;
  return Math.min(Math.max(value, lo), hi);
}

function place(cardSelector: string): Placed[] {
  const bands = bandsAroundCard(cardSelector);
  const order = [...bands].sort(() => Math.random() - 0.5);
  const items = [...ITEMS].sort(() => Math.random() - 0.5);

  // distribute items over the bands, one cell per item within each band
  const counts = new Map<Rect, number>();
  const assignments = items.map((item, i) => {
    const band = order[i % order.length];
    const idx = counts.get(band) ?? 0;
    counts.set(band, idx + 1);
    return { item, band, idx };
  });

  return assignments.map(({ item, band, idx }) => {
    const count = counts.get(band) ?? 1;
    const cellW = (band.x1 - band.x0) / count;
    const jitterY = (Math.random() - 0.5) * (band.y1 - band.y0) * 0.4;

    return {
      item,
      x: clampCenter(
        band.x0 + cellW * (idx + 0.5) + (Math.random() * 12 - 6),
        band.x0 + item.w / 2,
        band.x1 - item.w / 2
      ),
      y: clampCenter(
        (band.y0 + band.y1) / 2 + jitterY,
        band.y0 + item.h / 2,
        band.y1 - item.h / 2
      ),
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
