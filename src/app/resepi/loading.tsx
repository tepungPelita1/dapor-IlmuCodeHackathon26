import AppShell from "../components/AppShell";
import PageHeader from "../components/ui/PageHeader";
import Skeleton from "../components/ui/Skeleton";

export default function Loading() {
  return (
    <AppShell>
      <PageHeader title="Resepi" subtitle="Masak apa hari ini?" />
      <div className="mt-5 flex gap-2">
        <Skeleton className="h-11 w-28 rounded-full" />
        <Skeleton className="h-11 w-28 rounded-full" />
      </div>
      <div className="mt-7 lg:grid lg:grid-cols-[minmax(0,1fr)_320px] lg:gap-10">
        <div>
          <Skeleton className="h-6 w-44" />
          <div className="mt-4 grid grid-cols-4 gap-x-2.5 gap-y-4 sm:grid-cols-5 lg:grid-cols-6 lg:gap-x-3">
            {Array.from({ length: 12 }, (_, i) => (
              <div key={i}>
                <Skeleton className="aspect-square rounded-lg" />
                <Skeleton className="mx-auto mt-2 h-3.5 w-3/4" />
              </div>
            ))}
          </div>
        </div>
        <Skeleton className="mt-7 h-13 rounded-full lg:mt-0 lg:h-56 lg:rounded-xl" />
      </div>
    </AppShell>
  );
}
