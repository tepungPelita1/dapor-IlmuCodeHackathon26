import type { Metadata } from "next";
import { safeNext } from "@/lib/invite";
import AuthForm from "../components/AuthForm";
import AuthLayout from "../components/AuthLayout";

export const metadata: Metadata = { title: "Daftar" };

export default async function SignupPage({ searchParams }: PageProps<"/signup">) {
  const { next } = await searchParams;
  return (
    <AuthLayout>
      <AuthForm mode="signup" next={safeNext(next)} />
    </AuthLayout>
  );
}
