import type { Metadata } from "next";
import { safeNext } from "@/lib/invite";
import AuthForm from "../components/AuthForm";
import AuthLayout from "../components/AuthLayout";

export const metadata: Metadata = { title: "Daftar" };

// reads ?next= on the server so the form works from the first paint
export const instant = false;

export default async function SignupPage({ searchParams }: PageProps<"/signup">) {
  const { next } = await searchParams;
  return (
    <AuthLayout>
      <AuthForm mode="signup" next={safeNext(next)} />
    </AuthLayout>
  );
}
