import Image from "next/image";
import { LogOut } from "lucide-react";
import { logout } from "@/lib/auth-actions";
import { createHousehold, joinHousehold } from "@/lib/household-actions";
import { getHouseholdForUser } from "@/lib/household";
import { redirect } from "next/navigation";
import FoodDecor from "../components/FoodDecor";

// reads the auth session to check household membership — dynamic by nature
export const instant = false;

export default async function OnboardingPage({
  searchParams,
}: PageProps<"/onboarding">) {
  // already in a household? go home
  const existing = await getHouseholdForUser();
  if (existing) redirect("/");

  const { error } = await searchParams;

  return (
    <main className="relative flex min-h-dvh flex-col items-center justify-center px-5 py-10">
      {/* decorative food items scattered around the card (random per visit) */}
      <FoodDecor cardSelector=".onboarding-card" />

      <div className="relative z-10 mx-auto w-full max-w-sm">
        {error ? (
          <p className="mb-4 rounded-md bg-danger-soft px-4 py-3 text-sm font-medium text-danger">
            {error === "tiada"
              ? "Kod jemputan tidak dijumpai."
              : error === "nama"
                ? "Sila masukkan nama dapur."
                : error === "kod"
                  ? "Sila masukkan kod jemputan."
                  : "Sesuatu tidak kena. Cuba lagi."}
          </p>
        ) : null}

        <div className="onboarding-card rounded-xl bg-white p-6 shadow-card">
          <div className="mb-5 flex flex-col items-center gap-3 text-center">
            <Image
              src="/icon-512.png"
              alt=""
              width={56}
              height={56}
              className="rounded-xl shadow-soft"
              priority
            />
            <div>
              <h1 className="text-[22px] font-bold leading-[28px]">
                Sediakan dapur anda
              </h1>
              <p className="mt-1 text-[13px] font-medium text-ink-2">
                Cipta dapur baru, atau sertai dengan kod jemputan.
              </p>
            </div>
          </div>

          <form action={createHousehold} className="space-y-3">
            <h2 className="text-[15px] font-semibold leading-[20px]">
              Cipta dapur baru
            </h2>
            <input
              name="name"
              placeholder="cth. Dapur Keluarga Abu"
              required
              className="h-12 w-full rounded-md bg-surface px-4 text-[15px] outline-none focus:ring-2 focus:ring-accent"
            />
            <button
              type="submit"
              className="btn-press mt-3 h-[52px] w-full rounded-full bg-accent text-[15px] font-semibold text-white"
            >
              Cipta
            </button>
          </form>

          <div className="my-5 flex items-center gap-4 text-[11px] font-semibold text-ink-3">
            <span className="h-px flex-1 bg-line" />
            ATAU
            <span className="h-px flex-1 bg-line" />
          </div>

          <form action={joinHousehold} className="space-y-3">
            <h2 className="text-[15px] font-semibold leading-[20px]">
              Masuk kod jemputan
            </h2>
            <input
              name="invite_code"
              placeholder="cth. A7X2K9"
              required
              maxLength={6}
              autoCapitalize="characters"
              className="h-12 w-full rounded-md bg-surface px-4 text-center font-mono text-[15px] uppercase tracking-widest outline-none focus:ring-2 focus:ring-accent"
            />
            <button
              type="submit"
              className="btn-press mt-3 h-[52px] w-full rounded-full bg-accent text-[15px] font-semibold text-white"
            >
              Sertai
            </button>
          </form>
        </div>

        <form action={logout} className="mt-6">
          <button
            type="submit"
            className="btn-press flex h-12 w-full items-center justify-center gap-2 rounded-full bg-danger-soft text-[15px] font-semibold text-danger"
          >
            <LogOut size={18} strokeWidth={1.75} aria-hidden />
            Log keluar
          </button>
        </form>
      </div>
    </main>
  );
}
