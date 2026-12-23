import AppShell from "../components/AppShell";
import Skeleton from "../components/ui/Skeleton";

export default function Loading() {
  return (
    <AppShell>
      <Skeleton className="h-9 w-64" />
      <div className="mt-6 grid gap-x-12 gap-y-8 lg:mt-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
        <div className="space-y-8">
          <Skeleton className="h-60 rounded-xl" />
          <div className="space-y-3">
            <Skeleton className="h-6 w-28" />
            {[0, 1].map((i) => (
              <div key={i} className="flex items-center gap-3">
                <Skeleton className="size-12 rounded-full" />
                <Skeleton className="h-10 flex-1" />
              </div>
            ))}
          </div>
        </div>
        <div className="space-y-2">
          <Skeleton className="mb-3 h-6 w-36" />
          {Array.from({ length: 6 }, (_, i) => (
            <Skeleton key={i} className="h-16" />
          ))}
        </div>
      </div>
    </AppShell>
  );
}
