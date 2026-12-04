// Owner: Iffat (feat/scan-receipt)
// Upload gambar → POST /api/scan-receipt → skrin review → commit ke inventori.
import { requireHousehold } from "@/lib/household";
import ReceiptScanner from "./components/ReceiptScanner";
import AppShell from "../components/AppShell";

// reads the auth session and household — dynamic by nature
export const instant = false;

export default async function ScanPage() {
  const household = await requireHousehold();

  return (
    <AppShell>
      <div className="space-y-6">
        <h1 className="text-[22px] font-bold leading-[28px]">Imbas resit</h1>
        <p className="text-[13px] font-medium text-ink-3">
          Ambil gambar resit belian — barang akan dikesan secara automatik untuk
          disemak sebelum masuk inventori. Petua: ambil gambar dalam cahaya
          terang, elakkan bayang.
        </p>
        <ReceiptScanner householdId={household.id} />
      </div>
    </AppShell>
  );
}
