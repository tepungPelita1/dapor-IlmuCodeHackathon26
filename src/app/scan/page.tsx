import { requireHousehold } from "@/lib/household";
import ReceiptScanner from "./components/ReceiptScanner";
import BottomNav from "../components/BottomNav";

// reads the auth session and household — dynamic by nature
export const instant = false;

export default async function ScanPage() {
  const household = await requireHousehold();

  return (
    <div className="flex min-h-dvh flex-col">
      <main className="flex-1 px-4 pt-6 pb-6">
        <div className="mx-auto max-w-lg space-y-4">
          <h1 className="text-xl font-bold">Imbas resit</h1>
          <p className="text-sm text-neutral-400">
            Ambil gambar resit belian — barang akan dikesan secara automatik untuk
            disemak sebelum masuk inventori.
          </p>
          <ReceiptScanner householdId={household.id} />
        </div>
      </main>
      <BottomNav />
    </div>
  );
}
