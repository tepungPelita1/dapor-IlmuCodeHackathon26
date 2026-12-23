import AppShell from "../components/AppShell";
import PageHeader from "../components/ui/PageHeader";
import Skeleton from "../components/ui/Skeleton";
import { SplitLayout } from "./components/Viewfinder";

export default function ScanLoading() {
  return (
    <AppShell>
      <PageHeader title="Imbas resit" />
      <SplitLayout
        className="mt-6"
        left={<Skeleton className="h-[300px] rounded-xl lg:h-[460px]" />}
        right={
          <div className="space-y-3">
            <Skeleton className="h-13" />
            <Skeleton className="h-13" />
            <Skeleton className="h-28" />
          </div>
        }
      />
    </AppShell>
  );
}
