// Dapur settings — kod jemputan, ahli, log keluar (DESIGN.md §7 "Dapur").
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { requireHousehold } from "@/lib/household";
import { logout } from "@/lib/auth-actions";
import AppShell from "../components/AppShell";
import CopyInvite from "./CopyInvite";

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
          <div className="flex items-center justify-between gap-3">
            <p className="text-[11px] font-semibold leading-[14px] text-ink-2">
              Kod jemputan
            </p>
            <CopyInvite code={household.invite_code} />
          </div>
          <p className="mt-1 font-mono text-2xl font-bold tracking-widest text-accent">
            {household.invite_code}
          </p>
          <p className="mt-1 text-[13px] font-medium text-ink-2">
            Kongsi kod ini dengan ahli keluarga untuk sertai dapur.
          </p>
        </section>

        <section>
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-[15px] font-semibold">Ahli dapur</h2>
            <span className="text-[13px] font-medium text-ink-3">
              {list.length} orang
            </span>
          </div>
          <ul className="space-y-2">
            {list.map((m, i) => (
              <li
                key={m.user_id}
                className="flex items-center gap-3 rounded-md bg-surface px-4 py-3"
              >
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-olive-light text-sm font-extrabold text-olive">
                  {i + 1}
                </span>
                <span className="min-w-0 flex-1 text-[15px] font-semibold">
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

        <Link
          href="/senarai"
          className="btn-press flex items-center gap-3 rounded-2xl bg-white px-4 py-4 shadow-card"
        >
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-olive-light">
            🧺
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-[13px] font-bold">Lihat senarai belian</p>
            <p className="text-[11px] font-medium text-ink-2">
              Barang yang perlu dibeli hari ini.
            </p>
          </div>
        </Link>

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
