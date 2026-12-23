"use client";

import { useState, useTransition } from "react";
import { useToast } from "../ui/Toast";
import type { ActionResult } from "@/lib/types";
import {
  isDecimal,
  parseFields,
  toFields,
  type ItemFields,
  type ItemValues,
} from "./item-values";

/** Field state, checks and saving for ItemForm. */
export function useItemForm({
  item,
  onSubmit,
  onDone,
}: {
  item?: ItemValues;
  onSubmit: (values: ItemValues) => Promise<ActionResult>;
  onDone: (values: ItemValues) => void;
}) {
  const toast = useToast();
  const [pending, startTransition] = useTransition();
  const [fields, setFields] = useState(() => toFields(item));
  const [error, setError] = useState<string | null>(null);

  const setField = (key: keyof ItemFields, text: string) => {
    if ((key === "quantity" || key === "price") && !isDecimal(text)) return;
    setFields((current) => ({ ...current, [key]: text }));
  };

  const submit = () => {
    const parsed = parseFields(fields, item);
    if ("error" in parsed) return setError(parsed.error);
    setError(null);
    startTransition(async () => {
      try {
        const result = await onSubmit(parsed.values);
        if (result.ok) onDone(parsed.values);
        else toast(result.error, { tone: "error" });
      } catch {
        toast("Tiada sambungan. Cuba lagi.", { tone: "error" });
      }
    });
  };

  return { fields, setField, submit, pending, error };
}
