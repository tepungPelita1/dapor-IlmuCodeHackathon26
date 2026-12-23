"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { isActive, NAV } from "./nav";

// Phones and tablets; the sidebar takes over from 1024px.
export default function BottomNav() {
  const pathname = usePathname();

  const tab = ({ href, label, Icon }: (typeof NAV)[keyof typeof NAV]) => {
    const active = isActive(pathname, href);
    return (
      <Link
        key={href}
        href={href}
        aria-current={active ? "page" : undefined}
        className={`btn-press flex h-16 flex-1 flex-col items-center justify-center gap-1 text-[11px] leading-[14px] ${
          active ? "font-bold text-ink" : "font-semibold text-ink-3"
        }`}
      >
        <Icon size={22} strokeWidth={active ? 2.25 : 1.75} aria-hidden />
        {label}
      </Link>
    );
  };

  return (
    <nav
      aria-label="Navigasi utama"
      className="fixed inset-x-0 bottom-0 z-20 border-t border-line bg-white pb-[env(safe-area-inset-bottom)] lg:hidden"
    >
      <div className="mx-auto flex max-w-[560px] items-center px-2">
        {tab(NAV.utama)}
        {tab(NAV.inventori)}
        <Link
          href={NAV.imbas.href}
          aria-label={NAV.imbas.label}
          aria-current={isActive(pathname, NAV.imbas.href) ? "page" : undefined}
          className="btn-press mx-1 -mt-6 flex size-14 shrink-0 items-center justify-center rounded-full bg-accent text-white shadow-float ring-4 ring-white"
        >
          <NAV.imbas.Icon size={26} strokeWidth={2} aria-hidden />
        </Link>
        {tab(NAV.senarai)}
        {tab(NAV.resepi)}
      </div>
    </nav>
  );
}
