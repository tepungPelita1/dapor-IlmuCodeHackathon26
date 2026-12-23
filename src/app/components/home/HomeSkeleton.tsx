import AppShell from "../AppShell";
import Skeleton from "../ui/Skeleton";

export default function HomeSkeleton() {
  return (
    <AppShell>
      <p role="status" className="sr-only">
        Memuat dapur anda…
      </p>
      <Skeleton className="h-5 w-40" />
      <Skeleton className="mt-2 h-8 w-80 max-w-full" />
      <Skeleton className="mt-8 h-12" />
      {[1, 2].map((shelf) => (
        <div key={shelf} className="mt-8">
          <Skeleton className="h-6 w-32" />
          <div className="mt-3 grid grid-cols-4 gap-x-3 border-b-8 border-line lg:grid-cols-8">
            {Array.from({ length: 8 }, (_, i) => (
              <Skeleton
                key={i}
                className={`h-[88px] lg:h-[104px] ${i < 4 ? "" : "max-lg:hidden"}`}
              />
            ))}
          </div>
        </div>
      ))}
    </AppShell>
  );
}
