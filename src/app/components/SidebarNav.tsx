"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { buttonClass } from "./ui/Button";
import { isActive, NAV } from "./nav";

const LINKS = [NAV.utama, NAV.inventori, NAV.senarai, NAV.resepi, NAV.dapur];

// Desktop only (≥1024px).
export default function SidebarNav() {
  const pathname = usePathname();

  return (
    <aside className="fixed inset-y-0 left-0 z-20 hidden w-60 flex-col border-r border-line bg-white px-4 py-6 lg:flex">
      <Link href="/" className="flex items-center gap-2.5 px-3">
        <Image
          src="/icon-192.png"
          alt=""
          width={36}
          height={36}
          className="rounded-sm"
        />
        <span className="text-[20px] font-extrabold tracking-[-0.02em]">
          Dapor
        </span>
      </Link>

      <nav aria-label="Navigasi utama" className="mt-8 flex flex-col gap-1">
        {LINKS.map(({ href, label, Icon }) => {
          const active = isActive(pathname, href);
          return (
            <Link
              key={href}
              href={href}
              aria-current={active ? "page" : undefined}
              className={`btn-press flex h-12 items-center gap-3 rounded-md px-3 text-[15px] ${
                active
                  ? "bg-accent-soft font-bold text-ink"
                  : "font-semibold text-ink-2 hover:bg-surface"
              }`}
            >
              <Icon size={20} strokeWidth={active ? 2.25 : 1.75} aria-hidden />
              {label}
            </Link>
          );
        })}
      </nav>

      <Link
        href={NAV.imbas.href}
        className={buttonClass("primary", "lg", "mt-6 w-full")}
      >
        <NAV.imbas.Icon size={20} aria-hidden />
        {NAV.imbas.label}
      </Link>
    </aside>
  );
}
