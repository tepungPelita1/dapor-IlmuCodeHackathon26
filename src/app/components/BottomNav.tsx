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

// 5 slots per DESIGN.md §6 — scan button raised in the center
const TABS = [
  { href: "/", label: "Inventori", Icon: Home },
  { href: "/senarai", label: "Senarai", Icon: ClipboardList },
  { href: "/scan", label: "Imbas", Icon: ScanLine }, // rendered as center button
  { href: "/resepi", label: "Resepi", Icon: ChefHat },
  { href: "/dapur", label: "Dapur", Icon: Settings },
];

export default function BottomNav() {
  const pathname = usePathname();
  const scan = TABS[2];
  const others = TABS.filter((t) => t.href !== "/scan");

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  return (
    <nav
      className="sticky bottom-0 z-10 border-t border-line bg-white pb-[env(safe-area-inset-bottom)] lg:hidden"
      style={{ boxShadow: "0 -1px 0 var(--color-line)" }}
    >
      <div className="mx-auto flex h-16 max-w-lg items-end">
        {others.slice(0, 2).map((tab) => (
          <NavItem key={tab.href} {...tab} active={isActive(tab.href)} />
        ))}

        <div className="flex flex-1 justify-center">
          <Link
            href={scan.href}
            aria-label="Imbas resit"
            className="btn-press -mt-3 flex h-14 w-14 items-center justify-center rounded-full bg-accent text-white shadow-float"
          >
            <scan.Icon size={22} strokeWidth={1.75} />
          </Link>
        </div>

        {others.slice(2).map((tab) => (
          <NavItem key={tab.href} {...tab} active={isActive(tab.href)} />
        ))}
      </div>
    </nav>
  );
}

function NavItem({
  href,
  label,
  Icon,
  active,
}: {
  href: string;
  label: string;
  Icon: typeof Home;
  active: boolean;
}) {
  return (
    <Link
      href={href}
      className={`btn-press flex flex-1 flex-col items-center gap-0.5 py-2 ${
        active ? "text-ink" : "text-ink-3"
      }`}
    >
      <Icon size={22} strokeWidth={1.75} />
      <span className="text-[11px] font-semibold leading-[14px]">{label}</span>
    </Link>
  );
}
