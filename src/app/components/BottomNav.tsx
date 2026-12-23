"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChefHat, ClipboardList, Home, ScanLine, Settings } from "lucide-react";

// Bottom nav "liquid glass" per dashboard-mockup.html (Material 3 pattern):
// 4 destinasi dengan pil putih pada tab aktif + FAB Imbas di tengah.
// Dipaparkan pada semua saiz skrin — app ini mobile-first (PWA).
// "Utama" merangkumi dashboard (/) dan inventori penuh (/inventori).
const TABS = [
  { href: "/", label: "Utama", Icon: Home },
  { href: "/senarai", label: "Senarai", Icon: ClipboardList },
  { href: "/scan", label: "Imbas", Icon: ScanLine }, // rendered as center FAB
  { href: "/resepi", label: "Resepi", Icon: ChefHat },
  { href: "/dapur", label: "Dapur", Icon: Settings },
];

export default function BottomNav() {
  const pathname = usePathname();
  const scan = TABS[2];
  const others = TABS.filter((t) => t.href !== "/scan");

  const isActive = (href: string) =>
    href === "/"
      ? pathname === "/" || pathname.startsWith("/inventori")
      : pathname.startsWith(href);

  const tab = (t: (typeof TABS)[number]) => {
    const active = isActive(t.href);
    return (
      <Link
        key={t.href}
        href={t.href}
        className="btn-press flex h-16 w-[68px] flex-col items-center justify-center gap-0.5"
      >
        <span
          className={`flex h-7 w-12 items-center justify-center rounded-full ${
            active ? "bg-white shadow-soft" : ""
          }`}
        >
          <t.Icon
            size={20}
            strokeWidth={active ? 2.25 : 1.75}
            className={active ? "text-ink" : "text-ink-3"}
          />
        </span>
        <span
          className={`text-[10px] leading-[12px] ${
            active ? "font-extrabold text-ink" : "font-semibold text-ink-3"
          }`}
        >
          {t.label}
        </span>
      </Link>
    );
  };

  return (
    <>
      {/* Liquid Glass SVG distortion filter (Chromium; fallback frosted glass) */}
      <svg aria-hidden="true" className="absolute h-0 w-0 overflow-hidden">
        <filter id="liquid-glass" x="-10%" y="-10%" width="120%" height="120%">
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.008 0.012"
            numOctaves="2"
            seed="7"
            result="noise"
          />
          <feDisplacementMap
            in="SourceGraphic"
            in2="noise"
            scale="26"
            xChannelSelector="R"
            yChannelSelector="G"
          />
        </filter>
      </svg>

      <nav className="liquid-glass fixed bottom-0 left-0 right-0 z-20 px-2 pt-1.5 pb-safe">
        <div className="mx-auto flex max-w-[560px] items-center justify-around">
          {others.slice(0, 2).map(tab)}

          {/* FAB: imbas resit (tindakan utama, primary) */}
          <Link
            href={scan.href}
            aria-label="Imbas resit"
            className="flex h-16 w-[76px] flex-col items-center justify-center"
          >
            <span className="btn-press relative flex h-14 w-14 items-center justify-center rounded-full bg-accent shadow-float ring-4 ring-bg">
              <span
                className="fab-ring absolute inset-0 rounded-full bg-accent"
                aria-hidden
              />
              <scan.Icon
                size={28}
                strokeWidth={2}
                className="relative text-white"
              />
            </span>
            <span className="mt-0.5 text-[10px] font-semibold leading-[12px] text-ink-3">
              {scan.label}
            </span>
          </Link>

          {others.slice(2).map(tab)}
        </div>
      </nav>
    </>
  );
}
