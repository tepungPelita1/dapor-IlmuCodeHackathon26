/** The shelf board things stand on. A pixel of overlap hides the joins. */
export default function Plank() {
  return (
    <span
      aria-hidden
      className="block h-2 w-[calc(100%+1px)] shrink-0 bg-accent shadow-[0_5px_0_var(--color-line)]"
    />
  );
}

/**
 * Bare plank after the last item, so the row still reaches the wall.
 * Goes at the end of a grid with these column counts; `className` is the
 * height of whatever stands on the other planks.
 */
export function PlankRest({
  count,
  phone,
  desktop,
  className,
}: {
  count: number;
  phone: number;
  desktop: number;
  className: string;
}) {
  const short = (columns: number) => (columns - (count % columns)) % columns;
  const onPhone = short(phone);
  const onDesktop = short(desktop);

  return Array.from({ length: Math.max(onPhone, onDesktop) }, (_, i) => (
    <li
      key={i}
      aria-hidden
      className={`${className} ${i < onPhone ? "" : "max-lg:hidden"} ${
        i < onDesktop ? "" : "lg:hidden"
      }`}
    >
      <Plank />
    </li>
  ));
}
