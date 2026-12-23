import type { ComponentProps } from "react";

type Variant = "primary" | "secondary" | "ghost" | "danger";

const VARIANTS: Record<Variant, string> = {
  primary: "bg-accent text-white hover:bg-ink",
  secondary: "border-2 border-accent bg-white text-accent hover:bg-surface",
  ghost: "text-accent-ink hover:bg-accent-soft",
  danger: "bg-danger-soft text-danger hover:bg-danger-soft/70",
};

const SIZES = {
  sm: "h-11 px-4 text-[15px]",
  lg: "h-13 px-6 text-[17px]",
};

/** Button look for a Link or any other element. One primary per screen. */
export function buttonClass(
  variant: Variant = "primary",
  size: keyof typeof SIZES = "lg",
  extra = ""
) {
  return `btn-press inline-flex items-center justify-center gap-2 rounded-md font-bold whitespace-nowrap disabled:cursor-not-allowed disabled:opacity-50 ${VARIANTS[variant]} ${SIZES[size]} ${extra}`;
}

/** A filter or tab; pair it with aria-pressed. */
export function chipClass(selected: boolean, extra = "") {
  return `btn-press flex h-11 shrink-0 items-center gap-1.5 rounded-md border-2 px-3.5 text-[15px] whitespace-nowrap ${
    selected
      ? "border-accent bg-accent font-bold text-white"
      : "border-line bg-white font-semibold text-ink hover:border-accent"
  } ${extra}`;
}

type Props = ComponentProps<"button"> & {
  variant?: Variant;
  size?: keyof typeof SIZES;
  /** Disables the button and marks it busy; swap the label yourself. */
  pending?: boolean;
};

export default function Button({
  variant,
  size,
  pending = false,
  className = "",
  type = "button",
  disabled,
  ...props
}: Props) {
  return (
    <button
      type={type}
      disabled={disabled || pending}
      aria-busy={pending || undefined}
      className={buttonClass(variant, size, className)}
      {...props}
    />
  );
}
