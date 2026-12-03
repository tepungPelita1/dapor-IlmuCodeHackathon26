"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ChefHat,
  ClipboardList,
  Home,
  ScanLine,
  Settings,
} from "lucide-react";

// Desktop sidebar per DESIGN.md §8 — ≥1024px: nav menegak 240px,
// butang Imbas jadi butang primary navy.
const TABS = [
  { href: "/", label: "Inventori", Icon: Home },
  { href: "/senarai", label: "Senarai Belian", Icon: ClipboardList },
  { href: "/scan", label: "Imbas resit", Icon: ScanLine },
  { href: "/resepi", label: "Resepi", Icon: ChefHat },
  { href: "/dapur", label: "Dapur", Icon: Settings },
];

export default function SidebarNav() {
  const pathname = usePathname();

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  const scan = TABS[2];
  const links = TABS.filter((t) => t.href !== "/scan");

  return (
    <aside className="sticky top-0 hidden h-dvh w-60 shrink-0 flex-col border-r border-line bg-white px-4 py-6 lg:flex">
      <div className="mb-8 px-3">
        <p className="text-[11px] font-semibold leading-[14px] text-ink-3">
          Dapor
        </p>
        <p className="text-[18px] font-semibold leading-[24px] text-ink">
          Dapur digital
        </p>
      </div>

      <nav className="flex flex-1 flex-col gap-1">
        {links.map((tab) => (
          <Link
            key={tab.href}
            href={tab.href}
            className={`btn-press flex items-center gap-3 rounded-md px-3 py-2.5 text-[15px] font-semibold ${
              isActive(tab.href)
                ? "bg-accent-soft text-accent"
                : "text-ink-2 hover:bg-surface"
            }`}
          >
            <tab.Icon size={20} strokeWidth={1.75} />
            {tab.label}
          </Link>
        ))}
      </nav>

      <Link
        href={scan.href}
        className={`btn-press mt-4 flex h-[52px] items-center justify-center gap-2 rounded-full text-[15px] font-semibold text-white ${
          isActive(scan.href) ? "bg-accent" : "bg-ink"
        }`}
      >
        <scan.Icon size={20} strokeWidth={1.75} />
        {scan.label}
      </Link>
    </aside>
  );
}
