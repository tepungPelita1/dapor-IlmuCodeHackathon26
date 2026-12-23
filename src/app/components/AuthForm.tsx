"use client";

import { useActionState, useId, useState } from "react";
import Link from "next/link";
import { Eye, EyeOff, MailCheck } from "lucide-react";
import { login, signup, type AuthState } from "@/lib/auth-actions";
import { withNext } from "@/lib/invite";
import { offlineSafe } from "@/lib/offline-action";
import FormError from "./FormError";
import { buttonClass } from "./ui/Button";
import Field, { inputClass } from "./ui/Field";
import SubmitButton from "./ui/SubmitButton";

const COPY = {
  login: {
    title: "Selamat datang ke Dapor",
    subtitle: "Log masuk untuk buka dapur keluarga anda.",
    submit: "Log masuk",
    pending: "Sedang log masuk…",
    question: "Belum ada akaun?",
    other: { path: "/signup", label: "Daftar" },
    action: offlineSafe<AuthState>(login),
  },
  signup: {
    title: "Cipta akaun Dapor",
    subtitle: "Setiap ahli keluarga guna akaun sendiri, dapurnya sama.",
    submit: "Daftar",
    pending: "Sedang daftar…",
    question: "Sudah ada akaun?",
    other: { path: "/login", label: "Log masuk" },
    action: offlineSafe<AuthState>(signup),
  },
} as const;

function PasswordField({ isNew }: { isNew: boolean }) {
  const id = useId();
  const [shown, setShown] = useState(false);
  const Icon = shown ? EyeOff : Eye;

  return (
    <div>
      <label
        htmlFor={id}
        className="mb-1.5 block text-[13px] font-medium text-ink-2"
      >
        Kata laluan
      </label>
      <div className="relative">
        <input
          id={id}
          name="password"
          type={shown ? "text" : "password"}
          required
          minLength={isNew ? 6 : undefined}
          autoComplete={isNew ? "new-password" : "current-password"}
          autoCapitalize="none"
          spellCheck={false}
          aria-describedby={isNew ? `${id}-hint` : undefined}
          className={`${inputClass} pr-13`}
        />
        <button
          type="button"
          onClick={() => setShown(!shown)}
          aria-label={shown ? "Sembunyikan kata laluan" : "Tunjukkan kata laluan"}
          className="btn-press absolute top-0.5 right-1 flex size-11 items-center justify-center rounded-full text-ink-2"
        >
          <Icon size={20} strokeWidth={1.75} aria-hidden />
        </button>
      </div>
      {isNew ? (
        <span id={`${id}-hint`} className="mt-1 block text-[13px] text-ink-3">
          Sekurang-kurangnya 6 aksara.
        </span>
      ) : null}
    </div>
  );
}

export default function AuthForm({
  mode,
  next,
}: {
  mode: keyof typeof COPY;
  /** Already checked with safeNext. */
  next: string;
}) {
  const copy = COPY[mode];
  const [state, action] = useActionState<AuthState, FormData>(copy.action, {});
  const invited = next.startsWith("/onboarding?kod=");

  if (state.confirmEmail) {
    return (
      <div role="status" className="animate-rise">
        <span className="flex size-24 items-center justify-center rounded-xl bg-accent-soft text-accent-ink">
          <MailCheck size={44} strokeWidth={1.75} aria-hidden />
        </span>
        <h1 className="mt-6 text-[28px] leading-[34px] font-bold tracking-[-0.02em]">
          Semak email anda
        </h1>
        <p className="mt-2 text-[15px] leading-[22px] text-ink-2">
          Kami dah hantar pautan pengesahan ke{" "}
          <strong className="font-bold wrap-anywhere text-ink">
            {state.email}
          </strong>
          . Buka pautan itu, kemudian log masuk.
        </p>
        <p className="mt-3 text-[15px] leading-[22px] text-ink-2">
          Tak jumpa? Cuba tengok dalam folder spam.
        </p>
        <Link
          href={withNext("/login", next)}
          className={buttonClass("primary", "lg", "mt-7 w-full")}
        >
          Ke log masuk
        </Link>
      </div>
    );
  }

  return (
    <div>
      <h1 className="text-[28px] leading-[34px] font-bold tracking-[-0.02em] text-balance">
        {copy.title}
      </h1>
      <p className="mt-1.5 text-[15px] leading-[22px] text-ink-2">
        {invited
          ? mode === "login"
            ? "Anda dijemput ke sebuah dapur. Log masuk, atau daftar dulu kalau belum ada akaun."
            : "Anda dijemput ke sebuah dapur. Cipta akaun dulu untuk sertai."
          : copy.subtitle}
      </p>

      <form action={action} className="mt-6 space-y-4">
        <input type="hidden" name="next" value={next} />
        <Field
          label="Email"
          name="email"
          type="email"
          required
          autoComplete="email"
          autoCapitalize="none"
          spellCheck={false}
          defaultValue={state.email}
        />
        <PasswordField isNew={mode === "signup"} />
        <FormError>{state.error}</FormError>
        <SubmitButton pendingLabel={copy.pending} className="w-full">
          {copy.submit}
        </SubmitButton>
      </form>

      <p className="mt-4 text-center text-[15px] text-ink-2">
        {copy.question}
        <Link
          href={withNext(copy.other.path, next)}
          className="inline-flex h-11 items-center px-2 font-bold text-accent-ink"
        >
          {copy.other.label}
        </Link>
      </p>
    </div>
  );
}
