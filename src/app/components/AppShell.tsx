import BottomNav from "./BottomNav";

// Mobile-app shell (PWA) per dashboard-mockup.html:
// satu lajur max-w-[560px] di tengah + bottom nav liquid glass
// pada semua saiz skrin — rasa phone app, bukan dashboard web.
export default function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-dvh">
      <main className="px-5 pt-6 pb-32">
        <div className="mx-auto w-full max-w-[560px]">{children}</div>
      </main>
      <BottomNav />
    </div>
  );
}
