import {
  ChefHat,
  ClipboardList,
  House,
  ScanLine,
  Settings2,
} from "lucide-react";

export const NAV = {
  utama: { href: "/", label: "Rak", Icon: House },
  imbas: { href: "/scan", label: "Imbas resit", Icon: ScanLine },
  senarai: { href: "/senarai", label: "Senarai", Icon: ClipboardList },
  resepi: { href: "/resepi", label: "Resepi", Icon: ChefHat },
  dapur: { href: "/dapur", label: "Dapur saya", Icon: Settings2 },
} as const;

export const isActive = (pathname: string, href: string) =>
  href === "/" ? pathname === "/" : pathname.startsWith(href);
