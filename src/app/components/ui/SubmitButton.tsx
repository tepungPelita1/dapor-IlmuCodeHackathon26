"use client";

import { useFormStatus } from "react-dom";
import type { ComponentProps } from "react";
import Button from "./Button";

/** Submit button for `<form action>`: shows pendingLabel while it runs. */
export default function SubmitButton({
  pendingLabel,
  children,
  ...props
}: ComponentProps<typeof Button> & { pendingLabel: string }) {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" pending={pending} {...props}>
      {pending ? pendingLabel : children}
    </Button>
  );
}
