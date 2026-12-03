"use client";

import { useEffect, useState } from "react";
import { useFormStatus } from "react-dom";
import Image from "next/image";
import { login, signup } from "@/lib/auth-actions";
import { SearchParamError } from "./SearchParamError";
import FoodDecor from "./FoodDecor";

// Flip card log masuk ↔ daftar (3D rotateY, gaya uiverse "pretty-snake-70"),
// ditema ikut Dapor: kad putih + bayang float, butang primary oren.

type Side = "login" | "signup";

const FLIP_CSS = `
  .auth-flip-scene { perspective: 1200px; }
  .auth-flip-card {
    position: relative;
    transform-style: preserve-3d;
    transition: transform 600ms var(--ease-soft);
  }
  .auth-flip-card.flipped { transform: rotateY(180deg); }
  .auth-flip-face {
    backface-visibility: hidden;
    -webkit-backface-visibility: hidden;
  }
  .auth-flip-face.back {
    position: absolute;
    inset: 0;
    transform: rotateY(180deg);
  }
  @media (prefers-reduced-motion: reduce) {
    .auth-flip-card,
    .auth-flip-card.flipped { transition: none; transform: none; }
    .auth-flip-face.back { transform: none; }
    .auth-flip-face[aria-hidden="true"] { display: none; }
  }
`;

function SubmitButton({
  label,
  pendingLabel,
}: {
  label: string;
  pendingLabel: string;
}) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className="btn-press mt-6 h-[52px] w-full rounded-full bg-accent text-[15px] font-semibold text-white disabled:opacity-60"
    >
      {pending ? pendingLabel : label}
    </button>
  );
}

function FlipToggle({
  text,
  action,
  onFlip,
}: {
  text: string;
  action: string;
  onFlip: () => void;
}) {
  return (
    <p className="mt-5 text-center text-[13px] font-medium text-ink-2">
      {text}{" "}
      <button
        type="button"
        onClick={onFlip}
        className="btn-press rounded-full px-1 py-0.5 font-semibold text-accent"
      >
        {action}
      </button>
    </p>
  );
}

const fieldClasses =
  "h-12 w-full rounded-md bg-surface px-4 text-[15px] outline-none focus:ring-2 focus:ring-accent";

export default function AuthFlipCard({
  initial,
  errorMessages,
}: {
  initial: Side;
  errorMessages: Record<string, string>;
}) {
  const [side, setSide] = useState<Side>(initial);

  // keep the URL in sync with the visible side (no reload) — the address
  // bar and shared links always say which mode the user is on
  useEffect(() => {
    const target = side === "login" ? "/login" : "/signup";
    if (window.location.pathname !== target) {
      window.history.replaceState(null, "", target);
    }
  }, [side]);

  return (
    <div className="relative mx-auto w-full max-w-sm">
      <style>{FLIP_CSS}</style>

      {/* decorative food items scattered behind the card (random per visit) */}
      <FoodDecor />

      <div className="relative z-10">
        {/* segmented tabs — the mode is always explicit, flip is just the
          transition; the error banner only shows on the side it belongs to */}
        <div
          role="tablist"
          aria-label="Mod akaun"
          className="mb-4 flex rounded-full bg-surface p-1"
        >
          {(["login", "signup"] as const).map((tabSide) => {
            const active = side === tabSide;
            return (
              <button
                key={tabSide}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSide(tabSide)}
                className={`btn-press flex-1 rounded-full py-2.5 text-[13px] font-semibold ${
                  active ? "bg-white text-ink shadow-soft" : "text-ink-2"
                }`}
              >
                {tabSide === "login" ? "Log masuk" : "Daftar"}
              </button>
            );
          })}
        </div>

        {side === initial ? (
          <SearchParamError messages={errorMessages} />
        ) : null}

        <div className="auth-flip-scene">
          <div
            className={`auth-flip-card ${side === "signup" ? "flipped" : ""}`}
          >
            {/* depan — log masuk */}
            <section
              className="auth-flip-face"
              inert={side !== "login" ? true : undefined}
              aria-hidden={side !== "login"}
            >
              <form
                action={login}
                className="rounded-xl bg-white p-6 shadow-card"
              >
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
                      Selamat datang ke Dapor
                    </h1>
                    <p className="mt-1 text-[13px] font-medium text-ink-2">
                      Log masuk ke dapur keluarga anda
                    </p>
                  </div>
                </div>

                <div className="space-y-4">
                  <div>
                    <label
                      htmlFor="login-email"
                      className="mb-1 block text-[13px] font-medium text-ink-2"
                    >
                      Email
                    </label>
                    <input
                      id="login-email"
                      name="email"
                      type="email"
                      required
                      autoComplete="email"
                      className={fieldClasses}
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="login-password"
                      className="mb-1 block text-[13px] font-medium text-ink-2"
                    >
                      Kata laluan
                    </label>
                    <input
                      id="login-password"
                      name="password"
                      type="password"
                      required
                      autoComplete="current-password"
                      className={fieldClasses}
                    />
                  </div>
                </div>

                <SubmitButton label="Log masuk" pendingLabel="Memproses…" />
                <FlipToggle
                  text="Belum ada akaun?"
                  action="Daftar"
                  onFlip={() => setSide("signup")}
                />
              </form>
            </section>

            {/* belakang — daftar */}
            <section
              className="auth-flip-face back"
              inert={side !== "signup" ? true : undefined}
              aria-hidden={side !== "signup"}
            >
              <form
                action={signup}
                className="rounded-xl bg-white p-6 shadow-card"
              >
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
                      Cipta akaun Dapor
                    </h1>
                    <p className="mt-1 text-[13px] font-medium text-ink-2">
                      Satu akaun untuk satu dapur keluarga
                    </p>
                  </div>
                </div>

                <div className="space-y-4">
                  <div>
                    <label
                      htmlFor="signup-email"
                      className="mb-1 block text-[13px] font-medium text-ink-2"
                    >
                      Email
                    </label>
                    <input
                      id="signup-email"
                      name="email"
                      type="email"
                      required
                      autoComplete="email"
                      className={fieldClasses}
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="signup-password"
                      className="mb-1 block text-[13px] font-medium text-ink-2"
                    >
                      Kata laluan
                    </label>
                    <input
                      id="signup-password"
                      name="password"
                      type="password"
                      required
                      minLength={6}
                      autoComplete="new-password"
                      className={fieldClasses}
                    />
                  </div>
                </div>

                <SubmitButton label="Daftar" pendingLabel="Mendaftar…" />
                <FlipToggle
                  text="Sudah ada akaun?"
                  action="Log masuk"
                  onFlip={() => setSide("login")}
                />
              </form>
            </section>
          </div>
        </div>
      </div>

      {/* Vecteezy free license requires attribution */}
      <p className="relative z-10 mt-6 text-center text-[11px] font-medium text-ink-3">
        Ilustrasi makanan oleh Vecteezy
      </p>
    </div>
  );
}
