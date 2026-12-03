// Owner: Iffat (feat/scan-receipt)
// Upload gambar → POST /api/scan-receipt → skrin review → commit ke inventori.
import { ScanLine } from "lucide-react";
import AppShell from "../components/AppShell";

export default function ScanPage() {
  return (
    <AppShell>
      <div className="space-y-6">
        <h1 className="text-[22px] font-bold leading-[28px]">Imbas resit</h1>

        <div className="flex flex-col items-center justify-center gap-3 rounded-xl bg-surface px-6 py-16">
          <ScanLine size={40} strokeWidth={1.75} className="text-ink-3" />
          <p className="text-center text-[15px] font-medium text-ink-2">
            Belum siap — Iffat bina di sini (branch{" "}
            <code className="text-[13px]">feat/scan-receipt</code>).
          </p>
          <p className="text-center text-[13px] font-medium text-ink-3">
            Petua: ambil gambar dalam cahaya terang, elakkan bayang.
          </p>
        </div>
      </div>
    </AppShell>
  );
}
