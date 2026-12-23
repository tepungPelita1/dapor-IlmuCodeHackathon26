"use client";

import { useActionState, useState } from "react";
import { ArrowLeft, ChevronRight } from "lucide-react";
import {
  createHousehold,
  joinHousehold,
  type OnboardingState,
} from "@/lib/household-actions";
import { cleanInviteCode } from "@/lib/invite";
import { offlineSafe } from "@/lib/offline-action";
import FormError from "../components/FormError";
import Button from "../components/ui/Button";
import Field, { inputClass } from "../components/ui/Field";
import { FoodArt } from "../components/ui/Food";
import SubmitButton from "../components/ui/SubmitButton";

const create = offlineSafe<OnboardingState>(createHousehold);
const join = offlineSafe<OnboardingState>(joinHousehold);

type Mode = "create" | "join";

const CHOICES = [
  {
    mode: "create",
    title: "Cipta dapur baru",
    body: "Anda yang pertama. Lepas ini boleh jemput keluarga.",
    art: "/food/house-with-garden.png",
    tile: "bg-dry",
    ink: "text-dry-ink",
  },
  {
    mode: "join",
    title: "Sertai dengan kod",
    body: "Ahli keluarga dah ada dapur dan beri anda kod.",
    art: "/food/waving-hand.png",
    tile: "bg-fish",
    ink: "text-fish-ink",
  },
] as const;

const titleClass =
  "text-[28px] leading-[34px] font-bold tracking-[-0.02em] text-balance";

export default function Onboarding({ inviteCode }: { inviteCode: string }) {
  const [mode, setMode] = useState<Mode | null>(inviteCode ? "join" : null);

  if (!mode) {
    return (
      <div className="animate-rise">
        <h1 className={titleClass}>Sediakan dapur anda</h1>
        <p className="mt-1.5 text-[15px] leading-[22px] text-ink-2">
          Satu dapur dikongsi seisi keluarga: barang, resepi dan senarai belian.
        </p>
        <div className="mt-6 space-y-3">
          {CHOICES.map((choice) => (
            <button
              key={choice.mode}
              type="button"
              onClick={() => setMode(choice.mode)}
              className={`btn-press flex w-full items-center gap-3 rounded-xl px-4 py-5 text-left ${choice.tile}`}
            >
              <FoodArt src={choice.art} size={80} />
              <span className="min-w-0 flex-1">
                <span className="block text-[18px] leading-6 font-bold">
                  {choice.title}
                </span>
                <span
                  className={`mt-1 block text-[13px] leading-[18px] font-medium ${choice.ink}`}
                >
                  {choice.body}
                </span>
              </span>
              <ChevronRight size={20} className={`shrink-0 ${choice.ink}`} aria-hidden />
            </button>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div key={mode} className="animate-rise">
      <Button
        variant="secondary"
        size="sm"
        onClick={() => setMode(null)}
        className="mb-6"
      >
        <ArrowLeft size={18} aria-hidden />
        Kembali
      </Button>
      {mode === "create" ? <CreateForm /> : <JoinForm inviteCode={inviteCode} />}
    </div>
  );
}

function DisplayNameField({ defaultValue }: { defaultValue?: string }) {
  return (
    <Field
      label="Nama anda (boleh isi kemudian)"
      name="display_name"
      maxLength={40}
      autoComplete="given-name"
      placeholder="cth. Ibu"
      defaultValue={defaultValue}
    />
  );
}

function CreateForm() {
  const [state, action] = useActionState(create, {});
  return (
    <form action={action}>
      <h1 className={titleClass}>Cipta dapur baru</h1>
      <p className="mt-1.5 text-[15px] leading-[22px] text-ink-2">
        Beri nama yang seisi keluarga kenal.
      </p>
      <div className="mt-6 space-y-4">
        <Field
          label="Nama dapur"
          name="name"
          required
          autoFocus
          maxLength={60}
          autoComplete="off"
          placeholder="cth. Dapur Keluarga Abu"
          defaultValue={state.name}
        />
        <DisplayNameField defaultValue={state.display_name} />
        <FormError>{state.error}</FormError>
        <SubmitButton pendingLabel="Sedang cipta…" className="w-full">
          Cipta dapur
        </SubmitButton>
      </div>
    </form>
  );
}

function JoinForm({ inviteCode }: { inviteCode: string }) {
  const [state, action] = useActionState(join, {});
  const [code, setCode] = useState(inviteCode);
  return (
    <form action={action}>
      <h1 className={titleClass}>Sertai dapur keluarga</h1>
      <p className="mt-1.5 text-[15px] leading-[22px] text-ink-2">
        {inviteCode
          ? "Kod dari pautan jemputan dah siap diisi."
          : "Minta kod 6 aksara daripada ahli keluarga. Kod ada dalam Dapur saya."}
      </p>
      <div className="mt-6 space-y-4">
        <label className="block">
          <span className="mb-1.5 block text-[13px] font-medium text-ink-2">
            Kod jemputan
          </span>
          {/* no maxLength: it would cut a pasted link or " A7X 2K9" before cleaning */}
          <input
            name="invite_code"
            required
            autoFocus={!inviteCode}
            value={code}
            onChange={(event) => setCode(cleanInviteCode(event.target.value))}
            autoComplete="off"
            autoCapitalize="characters"
            autoCorrect="off"
            spellCheck={false}
            placeholder="A7X2K9"
            className={`${inputClass} h-16! text-center text-[28px]! font-bold! tracking-[0.2em] tabular-nums placeholder:font-medium placeholder:opacity-50`}
          />
        </label>
        <DisplayNameField defaultValue={state.display_name} />
        <FormError>{state.error}</FormError>
        <SubmitButton pendingLabel="Sedang sertai…" className="w-full">
          Sertai dapur
        </SubmitButton>
      </div>
    </form>
  );
}
