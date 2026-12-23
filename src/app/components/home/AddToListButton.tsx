"use client";

import { ClipboardList } from "lucide-react";
import Button from "../ui/Button";
import { useAddToList } from "./useAddToList";

/** Puts one or more items on the shopping list. */
export default function AddToListButton({
  items,
  size,
  className,
  children,
}: {
  items: { name: string; unit: string | null }[];
  size?: "sm" | "lg";
  className?: string;
  children: React.ReactNode;
}) {
  const { add, pending } = useAddToList();

  return (
    <Button
      variant="secondary"
      size={size}
      className={className}
      pending={pending}
      onClick={() => add(items)}
    >
      <ClipboardList size={18} aria-hidden />
      {pending ? "Menambah…" : children}
    </Button>
  );
}
