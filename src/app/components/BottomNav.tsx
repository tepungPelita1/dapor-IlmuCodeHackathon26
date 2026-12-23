"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { isActive, NAV } from "./nav";

// Phones and tablets; the sidebar takes over from 1024px.
export default function BottomNav() {
  const pathname = usePathname();

  const tab = ({ href, label }: { href: string; label: string }) => {
    const active = isActive(pathname, href);
    return (
      <Link
        key={href}
        href={href}
        aria-current={active ? "page" : undefined}
        className={`btn-press relative flex h-16 flex-1 items-center justify-center text-[15px] ${
          active
            ? "font-extrabold text-accent before:absolute before:inset-x-1 before:top-0 before:h-[5px] before:bg-accent"
            : "font-semibold text-ink-2"
        }`}
      >
        {label}
      </Link>
    );
  };

  return (
    <nav
      aria-label="Navigasi utama"
      className="fixed inset-x-0 bottom-0 z-20 border-t-[3px] border-accent bg-white pb-[env(safe-area-inset-bottom)] lg:hidden"
    >
      <div className="mx-auto flex max-w-[560px] items-center px-1">
        {tab(NAV.utama)}
        {tab(NAV.senarai)}
        <Link
          href={NAV.imbas.href}
          aria-current={isActive(pathname, NAV.imbas.href) ? "page" : undefined}
          className="btn-press mx-1 flex h-12 shrink-0 items-center rounded-md bg-accent px-3.5 text-[15px] font-bold text-white"
        >
          {NAV.imbas.label}
        </Link>
        {tab(NAV.resepi)}
        {tab({ ...NAV.dapur, label: "Dapur" })}
      </div>
    </nav>
  );
}
