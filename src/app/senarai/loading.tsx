import AppShell from "../components/AppShell";
import PageHeader from "../components/ui/PageHeader";
import Skeleton from "../components/ui/Skeleton";

function Rows({ count }: { count: number }) {
  return (
    <div className="space-y-2">
      <Skeleton className="mb-2 h-[18px] w-28" />
      {Array.from({ length: count }, (_, i) => (
        <Skeleton key={i} className="h-16" />
      ))}
    </div>
  );
}

export default function Loading() {
  return (
    <AppShell
      aside={<Skeleton className="hidden h-32 rounded-lg lg:block" />}
    >
      <PageHeader title="Senarai belian" subtitle="Membuka senarai…" />
      <Skeleton className="mt-5 h-13" />
      <div className="mt-4 flex gap-2 overflow-hidden">
        {[112, 128, 104].map((width) => (
          <div key={width} style={{ width }} className="shrink-0">
            <Skeleton className="h-11 rounded-full" />
          </div>
        ))}
      </div>
      <div className="mt-6 space-y-5">
        <Rows count={2} />
        <Rows count={3} />
      </div>
    </AppShell>
  );
}
