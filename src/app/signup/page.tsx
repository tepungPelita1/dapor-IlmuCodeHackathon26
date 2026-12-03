import Link from "next/link";
import { signup } from "@/lib/auth-actions";
import { SearchParamError } from "../components/SearchParamError";

export default function SignupPage() {
  return (
    <main className="flex min-h-dvh flex-col justify-center px-6 py-12">
      <div className="mx-auto w-full max-w-sm">
        <h1 className="text-2xl font-bold text-center mb-2">Dapor 🍳</h1>
        <p className="text-sm text-neutral-500 text-center mb-8">
          Cipta akaun baru
        </p>

        <SearchParamError
          messages={{
            "1": "Pendaftaran gagal — email mungkin sudah digunakan.",
          }}
        />

        <form action={signup} className="space-y-4">
          <div>
            <label htmlFor="email" className="block text-sm font-medium mb-1">
              Email
            </label>
            <input
              id="email"
              name="email"
              type="email"
              required
              autoComplete="email"
              className="w-full rounded-lg border border-neutral-300 px-3 py-2.5 text-base bg-white"
            />
          </div>
          <div>
            <label
              htmlFor="password"
              className="block text-sm font-medium mb-1"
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
              className="w-full rounded-lg border border-neutral-300 px-3 py-2.5 text-base bg-white"
            />
          </div>
          <button
            type="submit"
            className="w-full rounded-lg bg-orange-500 px-4 py-3 font-semibold text-white hover:bg-orange-600"
          >
            Daftar
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-neutral-500">
          Sudah ada akaun?{" "}
          <Link href="/login" className="font-medium text-orange-600">
            Log masuk
          </Link>
        </p>
      </div>
    </main>
  );
}
