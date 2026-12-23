import BottomNav from "./BottomNav";
import SidebarNav from "./SidebarNav";

/**
 * Phone: one column + bottom nav. Desktop (≥1024px): sidebar + content,
 * with an optional `aside` column on the right from 1280px (stacked below before that).
 */
export default function AppShell({
  children,
  aside,
}: {
  children: React.ReactNode;
  aside?: React.ReactNode;
}) {
  return (
    <div className="min-h-dvh lg:pl-60">
      <SidebarNav />
      <main className="mx-auto w-full max-w-[600px] px-5 pt-[calc(24px+env(safe-area-inset-top))] pb-[calc(112px+env(safe-area-inset-bottom))] lg:max-w-[1160px] lg:px-10 lg:pt-10 lg:pb-16">
        {aside ? (
          <div className="grid gap-8 xl:grid-cols-[minmax(0,1fr)_340px] xl:gap-10">
            <div className="min-w-0">{children}</div>
            <div className="min-w-0">{aside}</div>
          </div>
        ) : (
          children
        )}
      </main>
      <BottomNav />
    </div>
  );
}
