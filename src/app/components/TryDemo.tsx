"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { OFFLINE } from "@/lib/auth-errors";
import { createClient } from "@/lib/supabase/client";
import FormError from "./FormError";
import Button from "./ui/Button";

const CLOSED = "Demo tak dapat dibuka sekarang. Cuba sebentar lagi.";
const BUSY = "Terlalu ramai mencuba dari sambungan ini. Cuba lagi sejam lagi.";

/** Signs the visitor in as a guest and gives them a sample kitchen. */
async function openDemo(): Promise<string | undefined> {
  // From the browser, not a server action: guest sign-ins are limited per IP
  // address, and on the server every visitor would share Cloudflare's.
  const supabase = createClient();

  // asks the server, so a guest removed overnight does not count as signed in
  const { data } = await supabase.auth.getUser();
  if (!data.user) {
    const { error } = await supabase.auth.signInAnonymously();
    if (error) {
      console.error("demo sign-in:", error.code ?? error.name, error.status);
      if (error.status === 429) return BUSY;
      return error.status ? CLOSED : OFFLINE;
    }
  }

  const { error } = await supabase.rpc("start_demo");
  if (error) {
    console.error("start_demo:", error.code, error.message);
    // else the next visit skips this screen and asks them to set up a kitchen
    await supabase.auth.signOut({ scope: "local" });
    return CLOSED;
  }
}

export default function TryDemo() {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string>();

  async function open() {
    setPending(true);
    setError(undefined);
    const problem = await openDemo().catch(() => OFFLINE);
    if (problem) {
      setError(problem);
      setPending(false);
      return;
    }
    router.replace("/");
  }

  return (
    <section
      aria-labelledby="demo-title"
      className="mb-8 rounded-lg border-[3px] border-accent px-5 py-5"
    >
      <h2 id="demo-title" className="text-[20px] leading-6 font-bold">
        Cuba tanpa daftar
      </h2>
      <p className="mt-1.5 text-[16px] leading-[23px] text-ink-2">
        Anda dapat dapur contoh sendiri. Orang lain tak nampak, dan ia dipadam
        selepas sehari.
      </p>
      <div className="mt-4 space-y-4">
        <FormError>{error}</FormError>
        <Button className="w-full" pending={pending} onClick={open}>
          {pending ? "Menyediakan dapur…" : "Cuba demo"}
        </Button>
      </div>
    </section>
  );
}
