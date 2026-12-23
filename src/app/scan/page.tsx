import type { Metadata } from "next";
import { requireHousehold } from "@/lib/household";
import AppShell from "../components/AppShell";
import ReceiptScanner from "./components/ReceiptScanner";

export const metadata: Metadata = { title: "Imbas resit" };

export default async function ScanPage() {
  const household = await requireHousehold();

  return (
    <AppShell>
      <ReceiptScanner householdId={household.id} />
    </AppShell>
  );
}
