/** Picture on the left and controls on the right from 1024px, else stacked. */
export function SplitLayout({
  left,
  right,
  className = "",
}: {
  left: React.ReactNode;
  right: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={`grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px] lg:gap-10 ${className}`}
    >
      <div className="min-w-0">{left}</div>
      <div className="min-w-0">{right}</div>
    </div>
  );
}

const CORNERS = [
  "top-4 left-4 rounded-tl-md border-t-3 border-l-3",
  "top-4 right-4 rounded-tr-md border-t-3 border-r-3",
  "bottom-4 left-4 rounded-bl-md border-b-3 border-l-3",
  "right-4 bottom-4 rounded-br-md border-r-3 border-b-3",
];

/** Camera frame: a soft surface with four corner marks. */
export default function Viewfinder({
  children,
  active = false,
}: {
  children: React.ReactNode;
  /** A photo is being dragged over it. */
  active?: boolean;
}) {
  return (
    <div
      className={`relative flex h-[300px] items-center justify-center overflow-hidden rounded-lg p-8 lg:h-[460px] ${
        active ? "bg-accent-soft" : "bg-surface"
      }`}
    >
      {CORNERS.map((corner) => (
        <span
          key={corner}
          aria-hidden
          className={`pointer-events-none absolute size-8 border-accent ${corner}`}
        />
      ))}
      {children}
    </div>
  );
}
