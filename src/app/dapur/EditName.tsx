"use client";

import { useState, useTransition } from "react";
import type { ActionResult } from "@/lib/types";
import { OFFLINE } from "@/lib/auth-errors";
import FormError from "../components/FormError";
import Button, { buttonClass } from "../components/ui/Button";
import Field from "../components/ui/Field";
import Sheet from "../components/ui/Sheet";
import { useToast } from "../components/ui/Toast";

/** A small button that opens a one-field sheet: kitchen name, own name. */
export default function EditName({
  children,
  ariaLabel,
  title,
  label,
  hint,
  value,
  maxLength,
  save,
  saved,
}: {
  /** Button content. */
  children: React.ReactNode;
  ariaLabel?: string;
  title: string;
  label: string;
  hint?: string;
  value: string;
  maxLength: number;
  save: (name: string) => Promise<ActionResult>;
  /** Toast after saving. */
  saved: string;
}) {
  const [open, setOpen] = useState(false);
  const [error, setError] = useState<string>();
  const [pending, startTransition] = useTransition();
  const toast = useToast();

  const close = () => {
    setOpen(false);
    setError(undefined);
  };

  const submit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const name = String(new FormData(event.currentTarget).get("name")).trim();
    if (name === value) return close();
    if (!name) return setError("Nama tak boleh kosong.");
    startTransition(async () => {
      const result = await save(name).catch(
        () => ({ ok: false, error: OFFLINE }) as const
      );
      if (!result.ok) return setError(result.error);
      close();
      toast(saved);
    });
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label={ariaLabel}
        className={buttonClass("secondary", "sm", ariaLabel ? "w-11 px-0!" : "")}
      >
        {children}
      </button>
      <Sheet open={open} onClose={close} title={title}>
        <form onSubmit={submit} className="space-y-4">
          <Field
            label={label}
            name="name"
            required
            data-autofocus
            autoComplete="off"
            maxLength={maxLength}
            defaultValue={value}
            hint={hint}
          />
          <FormError>{error}</FormError>
          <Button type="submit" pending={pending} className="w-full">
            {pending ? "Menyimpan…" : "Simpan"}
          </Button>
        </form>
      </Sheet>
    </>
  );
}
