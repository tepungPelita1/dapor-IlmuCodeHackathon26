import type { Metadata } from "next";
import { LogOut, Pencil } from "lucide-react";
import { logout } from "@/lib/auth-actions";
import { formatDay } from "@/lib/format";
import { getMembers, getUserId, requireHousehold } from "@/lib/household";
import { renameHousehold, setDisplayName } from "@/lib/household-actions";
import { memberNames } from "@/lib/members";
import { createClient } from "@/lib/supabase/server";
import type { Purchase } from "@/lib/types";
import AppShell from "../components/AppShell";
import EmptyState from "../components/ui/EmptyState";
import { FoodArt } from "../components/ui/Food";
import PageHeader from "../components/ui/PageHeader";
import SubmitButton from "../components/ui/SubmitButton";
import EditName from "./EditName";
import History from "./History";
import Invite from "./Invite";

export const metadata: Metadata = { title: "Dapur saya" };

export const instant = false;

const AVATARS = [
  "bg-veg text-veg-ink",
  "bg-dry text-dry-ink",
  "bg-fish text-fish-ink",
  "bg-sauce text-sauce-ink",
  "bg-dairy text-dairy-ink",
  "bg-meat text-meat-ink",
];

const headingClass = "text-[18px] leading-6 font-bold";

function LoadError({ children }: { children: string }) {
  return (
    <p className="mt-3 rounded-md bg-danger-soft px-4 py-3 text-[15px] leading-[22px] font-medium text-danger">
      {children}
    </p>
  );
}

export default async function DapurPage() {
  const household = await requireHousehold();
  const supabase = await createClient();
  const [viewerId, members, history] = await Promise.all([
    getUserId(),
    getMembers(household.id),
    supabase
      .from("purchases")
      .select("id, source, total, item_count, items, created_by, created_at")
      .eq("household_id", household.id)
      .order("created_at", { ascending: false })
      .limit(20),
  ]);
  if (history.error) console.error("dapur history:", history.error);

  const names = memberNames(members, viewerId ?? "");
  const purchases = (history.data ?? []) as Omit<
    Purchase,
    "household_id" | "receipt_id"
  >[];

  return (
    <AppShell>
      <PageHeader title={household.name}>
        <EditName
          ariaLabel="Tukar nama dapur"
          title="Tukar nama dapur"
          label="Nama dapur"
          value={household.name}
          maxLength={60}
          save={renameHousehold}
          saved="Nama dapur ditukar"
        >
          <Pencil size={18} aria-hidden />
        </EditName>
      </PageHeader>

      <div className="mt-6 grid gap-x-12 gap-y-8 lg:mt-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:grid-rows-[auto_1fr]">
        <div className="min-w-0 space-y-8">
          <section
            aria-labelledby="jemput"
            className="relative overflow-hidden rounded-xl bg-accent-soft p-5"
          >
            <FoodArt
              src="/food/waving-hand.png"
              size={76}
              className="absolute top-4 right-4"
            />
            <div className="pr-20">
              <h2 id="jemput" className={headingClass}>
                Jemput keluarga
              </h2>
              <p className="mt-1 text-[13px] leading-[18px] text-ink-2">
                Siapa yang ada kod ini boleh masuk dapur anda.
              </p>
            </div>
            <Invite code={household.invite_code} kitchen={household.name} />
          </section>

          <section aria-labelledby="ahli">
            <h2 id="ahli" className={headingClass}>
              Ahli dapur
            </h2>
            {/* the viewer is always a member, so none means the query failed */}
            {members.length === 0 ? (
              <LoadError>
                Senarai ahli tak dapat dimuatkan. Cuba buka semula halaman ini.
              </LoadError>
            ) : (
              <ul className="mt-3 space-y-3">
                {members.map((member, i) => {
                  const isViewer = member.user_id === viewerId;
                  const name = member.display_name ?? `Ahli ${i + 1}`;
                  return (
                    <li key={member.user_id} className="flex items-center gap-3">
                      <span
                        aria-hidden
                        className={`flex size-12 shrink-0 items-center justify-center rounded-full text-[18px] font-bold uppercase ${AVATARS[i % AVATARS.length]}`}
                      >
                        {member.display_name ? [...name][0] : i + 1}
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="flex items-center gap-2">
                          <span className="truncate text-[15px] leading-[22px] font-semibold">
                            {name}
                          </span>
                          {isViewer ? (
                            <span className="shrink-0 rounded-full bg-accent-soft px-2 text-[11px] leading-[22px] font-semibold text-accent-ink">
                              Anda
                            </span>
                          ) : null}
                        </p>
                        <p className="text-[13px] leading-[18px] text-ink-2">
                          Sertai {formatDay(member.joined_at)}
                        </p>
                      </div>
                      {isViewer ? (
                        <EditName
                          title="Nama anda"
                          label="Nama anda"
                          hint="Ahli lain nampak nama ini bila anda tambah atau beli barang."
                          value={member.display_name ?? ""}
                          maxLength={40}
                          save={setDisplayName}
                          saved="Nama anda disimpan"
                        >
                          {member.display_name ? "Tukar nama" : "Letak nama"}
                        </EditName>
                      ) : null}
                    </li>
                  );
                })}
              </ul>
            )}
          </section>
        </div>

        <section aria-labelledby="sejarah" className="min-w-0 lg:row-span-2">
          <h2 id="sejarah" className={headingClass}>
            Sejarah belian
          </h2>
          {history.error ? (
            <LoadError>
              Sejarah belian tak dapat dimuatkan. Cuba buka semula halaman ini.
            </LoadError>
          ) : purchases.length === 0 ? (
            <EmptyState
              art="/food/receipt.png"
              title="Belum ada belian"
              body="Imbas resit atau siapkan senarai belian, dan rekodnya muncul di sini."
            />
          ) : (
            <History
              purchases={purchases.map(({ created_by, ...purchase }) => ({
                ...purchase,
                by: created_by ? (names[created_by] ?? null) : null,
              }))}
            />
          )}
        </section>

        <form action={logout}>
          <SubmitButton
            variant="danger"
            pendingLabel="Sedang log keluar…"
            className="w-full lg:w-auto"
          >
            <LogOut size={18} aria-hidden />
            Log keluar
          </SubmitButton>
        </form>
      </div>
    </AppShell>
  );
}
