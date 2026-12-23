"use client";

import { Copy, Share2 } from "lucide-react";
import { invitePath } from "@/lib/invite";
import Button from "../components/ui/Button";
import { useToast } from "../components/ui/Toast";

export default function Invite({
  code,
  kitchen,
}: {
  code: string;
  kitchen: string;
}) {
  const toast = useToast();

  const copy = async (text: string, done: string) => {
    try {
      await navigator.clipboard.writeText(text);
      toast(done);
    } catch {
      // blocked, or a page opened without https
      toast(`Tak dapat salin di sini. Beri kod ${code} kepada keluarga.`, {
        tone: "error",
      });
    }
  };

  const share = async () => {
    const url = window.location.origin + invitePath(code);
    if (navigator.share) {
      try {
        await navigator.share({
          title: "Dapor",
          text: `Jom sertai ${kitchen} di Dapor. Kod jemputan: ${code}`,
          url,
        });
        return;
      } catch (error) {
        // closing the share sheet is a choice, not a failure
        if (error instanceof DOMException && error.name === "AbortError") return;
      }
    }
    await copy(url, "Pautan jemputan disalin");
  };

  return (
    <>
      <div className="mt-4 flex items-center justify-between gap-3">
        <p className="text-[42px] leading-[46px] font-extrabold tracking-[0.1em] text-accent select-all">
          {code}
        </p>
        <button
          type="button"
          onClick={() => copy(code, "Kod jemputan disalin")}
          aria-label="Salin kod jemputan"
          className="btn-press flex size-12 shrink-0 items-center justify-center rounded-md border-2 border-line text-accent hover:border-accent"
        >
          <Copy size={20} strokeWidth={1.75} aria-hidden />
        </button>
      </div>
      <Button onClick={share} className="mt-4 w-full">
        <Share2 size={18} aria-hidden />
        Kongsi jemputan
      </Button>
    </>
  );
}
