import BottomNav from "./BottomNav";
import SidebarNav from "./SidebarNav";

// Responsive shell per DESIGN.md §8:
// < 1024px — mobile/tablet: content max-w-[560px], bottom nav
// ≥ 1024px — desktop: sidebar kiri 240px + content max-w-[960px]
export default function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-dvh">
      <SidebarNav />
      <div className="flex min-w-0 flex-1 flex-col">
        <main className="flex-1 px-5 pt-6 pb-8">
          <div className="mx-auto w-full max-w-[560px] lg:max-w-[960px]">
            {children}
          </div>
        </main>
        <BottomNav />
      </div>
    </div>
  );
}
