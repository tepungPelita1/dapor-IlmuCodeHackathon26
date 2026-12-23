/** Shimmering block; size and shape it like the content it stands in for. */
export default function Skeleton({ className = "" }: { className?: string }) {
  return <div aria-hidden className={`shimmer rounded-md bg-surface ${className}`} />;
}
