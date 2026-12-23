import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { LogOut } from "lucide-react";
import { logout } from "@/lib/auth-actions";
import { getHouseholdForUser } from "@/lib/household";
import { cleanInviteCode } from "@/lib/invite";
import AuthLayout from "../components/AuthLayout";
import MessageScreen from "../components/MessageScreen";
import { buttonClass } from "../components/ui/Button";
import SubmitButton from "../components/ui/SubmitButton";
import Onboarding from "./Onboarding";

export const metadata: Metadata = { title: "Sediakan dapur" };

// reads the auth session to check household membership — dynamic by nature
export const instant = false;

export default async function OnboardingPage({
  searchParams,
}: PageProps<"/onboarding">) {
  const { kod } = await searchParams;
  const inviteCode = typeof kod === "string" ? cleanInviteCode(kod) : "";
  const household = await getHouseholdForUser();

  if (household) {
    if (!inviteCode) redirect("/");
    const same = household.invite_code === inviteCode;
    return (
      <MessageScreen
        art="/food/house-with-garden.png"
        title={same ? "Anda dah pun dalam dapur ini" : "Anda sudah ada dapur"}
        body={
          same
            ? `Jemputan ini untuk ${household.name}, dapur anda sekarang.`
            : `Akaun ini dalam ${household.name}. Jemputan ${inviteCode} untuk dapur lain, dan satu akaun boleh berada dalam satu dapur sahaja.`
        }
      >
        <Link href="/" className={buttonClass()}>
          Buka dapur saya
        </Link>
      </MessageScreen>
    );
  }

  return (
    <AuthLayout compact>
      <Onboarding inviteCode={inviteCode} />
      <form action={logout} className="mt-4 flex justify-center">
        <SubmitButton variant="ghost" size="sm" pendingLabel="Sedang log keluar…">
          <LogOut size={18} strokeWidth={1.75} aria-hidden />
          Log keluar
        </SubmitButton>
      </form>
    </AuthLayout>
  );
}
