// Owner: Kirin (feat/household-realtime)
// Senarai belian default dapur, realtime sync merentas device, badge sumber.
import { ClipboardList } from "lucide-react";
import AppShell from "../components/AppShell";

export default function SenaraiPage() {
  return (
    <AppShell>
      <div className="space-y-6">
        <h1 className="text-[22px] font-bold leading-[28px]">
          Senarai Belian
        </h1>

        <div className="flex flex-col items-center justify-center gap-3 rounded-xl bg-surface px-6 py-16">
          <ClipboardList size={40} strokeWidth={1.75} className="text-ink-3" />
          <p className="text-center text-[15px] font-medium text-ink-2">
            Belum siap — Kirin bina di sini (branch{" "}
            <code className="text-[13px]">feat/household-realtime</code>).
          </p>
        </div>
      </div>
    </AppShell>
  );
}
