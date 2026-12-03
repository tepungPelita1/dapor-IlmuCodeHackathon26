import Link from "next/link";
import { logout } from "@/lib/auth-actions";
import { createHousehold, joinHousehold } from "@/lib/household-actions";
import { getHouseholdForUser } from "@/lib/household";
import { redirect } from "next/navigation";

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
    <main className="flex min-h-dvh flex-col justify-center px-6 py-12">
      <div className="mx-auto w-full max-w-sm space-y-8">
        <div>
          <h1 className="text-2xl font-bold mb-2">Sediakan dapur anda</h1>
          <p className="text-sm text-neutral-500">
            Cipta dapur baru untuk keluarga anda, atau sertai dengan kod
            jemputan daripada ahli keluarga.
          </p>
        </div>

        {error ? (
          <p className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">
            {error === "tiada"
              ? "Kod jemputan tidak dijumpai."
              : error === "nama"
                ? "Sila masukkan nama dapur."
                : error === "kod"
                  ? "Sila masukkan kod jemputan."
                  : "Sesuatu tidak kena. Cuba lagi."}
          </p>
        ) : null}

        <form action={createHousehold} className="space-y-4">
          <h2 className="font-semibold">Cipta dapur baru</h2>
          <input
            name="name"
            placeholder="cth. Dapur Keluarga Abu"
            required
            className="w-full rounded-lg border border-neutral-300 px-3 py-2.5 text-base bg-white"
          />
          <button
            type="submit"
            className="w-full rounded-lg bg-orange-500 px-4 py-3 font-semibold text-white hover:bg-orange-600"
          >
            Cipta
          </button>
        </form>

        <div className="flex items-center gap-4 text-xs text-neutral-400">
          <span className="h-px flex-1 bg-neutral-200" />
          ATAU
          <span className="h-px flex-1 bg-neutral-200" />
        </div>

        <form action={joinHousehold} className="space-y-4">
          <h2 className="font-semibold">Sertai dengan kod</h2>
          <input
            name="invite_code"
            placeholder="cth. A7X2K9"
            required
            maxLength={6}
            autoCapitalize="characters"
            className="w-full rounded-lg border border-neutral-300 px-3 py-2.5 text-base bg-white uppercase tracking-widest text-center font-mono"
          />
          <button
            type="submit"
            className="w-full rounded-lg border border-orange-500 px-4 py-3 font-semibold text-orange-600 hover:bg-orange-50"
          >
            Sertai
          </button>
        </form>

        <form action={logout} className="text-center text-sm text-neutral-400">
          <button type="submit" className="hover:text-neutral-600">
            Log keluar
          </button>
        </form>
      </div>
    </main>
  );
}
