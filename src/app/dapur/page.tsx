// Dapur settings — kod jemputan, ahli, log keluar (DESIGN.md §7 "Dapur").
import { createClient } from "@/lib/supabase/server";
import { requireHousehold } from "@/lib/household";
import { logout } from "@/lib/auth-actions";
import AppShell from "../components/AppShell";

export const instant = false;

export default async function DapurPage() {
  const household = await requireHousehold();
  const supabase = await createClient();

  const { data: members } = await supabase
    .from("household_members")
    .select("user_id, role, joined_at")
    .eq("household_id", household.id)
    .order("joined_at");

  const list = (members ?? []) as {
    user_id: string;
    role: string;
    joined_at: string;
  }[];

  return (
    <AppShell>
      <div className="space-y-7">
        <h1 className="text-[22px] font-bold leading-[28px]">
          {household.name}
        </h1>

        <section className="rounded-lg bg-accent-soft p-4">
          <p className="text-[11px] font-semibold leading-[14px] text-ink-2">
            Kod jemputan
          </p>
          <p className="font-mono text-lg font-bold tracking-widest text-accent">
            {household.invite_code}
          </p>
          <p className="mt-1 text-[13px] font-medium text-ink-2">
            Kongsi kod ini dengan ahli keluarga untuk sertai dapur.
          </p>
        </section>

        <section>
          <h2 className="mb-3 text-[15px] font-semibold">Ahli dapur</h2>
          <ul className="space-y-2">
            {list.map((m, i) => (
              <li
                key={m.user_id}
                className="flex items-center gap-3 rounded-md bg-surface px-4 py-3"
              >
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-white text-sm font-bold text-ink-2">
                  {i + 1}
                </span>
                <span className="min-w-0 flex-1 text-[15px] font-medium">
                  Ahli {i + 1}
                </span>
              </li>
            ))}
          </ul>
          <p className="mt-2 text-[13px] font-medium text-ink-3">
            Nama/email ahli akan dipaparkan selepas Sokongan tambah profil
            pengguna.
          </p>
        </section>

        <form action={logout} className="pt-2 text-center">
          <button
            type="submit"
            className="btn-press h-12 w-full rounded-md bg-danger-soft text-[15px] font-semibold text-danger"
          >
            Log keluar
          </button>
        </form>
      </div>
    </AppShell>
  );
}
