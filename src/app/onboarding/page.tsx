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
    <main className="flex min-h-dvh flex-col justify-center px-5 py-12">
      <div className="mx-auto w-full max-w-sm space-y-8">
        <div>
          <h1 className="mb-2 text-[28px] font-bold leading-[34px]">
            Sediakan dapur anda
          </h1>
          <p className="text-[15px] font-medium leading-[22px] text-ink-2">
            Cipta dapur baru untuk keluarga anda, atau sertai dengan kod
            jemputan.
          </p>
        </div>

        {error ? (
          <p className="rounded-md bg-danger-soft px-4 py-3 text-sm font-medium text-danger">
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
          <h2 className="text-[18px] font-semibold leading-[24px]">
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
            className="btn-press h-[52px] w-full rounded-full bg-ink text-[15px] font-semibold text-white"
          >
            Cipta
          </button>
        </form>

        <div className="flex items-center gap-4 text-[11px] font-semibold text-ink-3">
          <span className="h-px flex-1 bg-line" />
          ATAU
          <span className="h-px flex-1 bg-line" />
        </div>

        <form action={joinHousehold} className="space-y-4">
          <h2 className="text-[18px] font-semibold leading-[24px]">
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
            className="btn-press h-12 w-full rounded-md bg-surface text-[15px] font-semibold text-ink"
          >
            Sertai
          </button>
        </form>

        <form
          action={logout}
          className="text-center text-sm font-medium text-ink-3"
        >
          <button type="submit" className="hover:text-ink-2">
            Log keluar
          </button>
        </form>
      </div>
    </main>
  );
}
