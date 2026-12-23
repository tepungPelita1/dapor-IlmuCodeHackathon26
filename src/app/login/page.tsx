import type { Metadata } from "next";
import { IS_DEMO } from "@/lib/demo";
import { safeNext } from "@/lib/invite";
import AuthForm from "../components/AuthForm";
import AuthLayout from "../components/AuthLayout";
import TryDemo from "../components/TryDemo";

export const metadata: Metadata = { title: "Log masuk" };

export default async function LoginPage({ searchParams }: PageProps<"/login">) {
  const { next } = await searchParams;
  return (
    <AuthLayout compact={IS_DEMO}>
      {IS_DEMO ? <TryDemo /> : null}
      <AuthForm mode="login" next={safeNext(next)} />
    </AuthLayout>
  );
}
