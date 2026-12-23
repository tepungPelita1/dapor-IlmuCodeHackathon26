import type { Metadata } from "next";
import { safeNext } from "@/lib/invite";
import AuthForm from "../components/AuthForm";
import AuthLayout from "../components/AuthLayout";

export const metadata: Metadata = { title: "Log masuk" };

// reads ?next= on the server so the form works from the first paint
export const instant = false;

export default async function LoginPage({ searchParams }: PageProps<"/login">) {
  const { next } = await searchParams;
  return (
    <AuthLayout>
      <AuthForm mode="login" next={safeNext(next)} />
    </AuthLayout>
  );
}
