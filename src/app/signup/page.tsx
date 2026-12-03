import Link from "next/link";
import { signup } from "@/lib/auth-actions";
import { SearchParamError } from "../components/SearchParamError";

export default function SignupPage() {
  return (
    <main className="flex min-h-dvh flex-col justify-center px-6 py-12">
      <div className="mx-auto w-full max-w-sm">
        <h1 className="mb-2 text-center text-[28px] font-bold leading-[34px]">
          Cipta akaun Dapor
        </h1>
        <p className="mb-8 text-center text-sm font-medium text-ink-2">
          Satu akaun untuk satu dapur keluarga
        </p>

        <SearchParamError
          messages={{
            "1": "Pendaftaran gagal — email mungkin sudah digunakan.",
          }}
        />

        <form action={signup} className="space-y-4">
          <div>
            <label
              htmlFor="email"
              className="mb-1 block text-[13px] font-medium text-ink-2"
            >
              Email
            </label>
            <input
              id="email"
              name="email"
              type="email"
              required
              autoComplete="email"
              className="h-12 w-full rounded-md bg-surface px-4 text-[15px] outline-none focus:ring-2 focus:ring-accent"
            />
          </div>
          <div>
            <label
              htmlFor="password"
              className="mb-1 block text-[13px] font-medium text-ink-2"
            >
              Kata laluan
            </label>
            <input
              id="password"
              name="password"
              type="password"
              required
              minLength={6}
              autoComplete="new-password"
              className="h-12 w-full rounded-md bg-surface px-4 text-[15px] outline-none focus:ring-2 focus:ring-accent"
            />
          </div>
          <button
            type="submit"
            className="btn-press h-[52px] w-full rounded-full bg-ink text-[15px] font-semibold text-white"
          >
            Daftar
          </button>
        </form>

        <p className="mt-6 text-center text-sm font-medium text-ink-2">
          Sudah ada akaun?{" "}
          <Link href="/login" className="font-semibold text-accent">
            Log masuk
          </Link>
        </p>
      </div>
    </main>
  );
}
