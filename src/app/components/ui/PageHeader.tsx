/** Page title row. `children` sits on the right (counts, small actions). */
export default function PageHeader({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle?: React.ReactNode;
  children?: React.ReactNode;
}) {
  return (
    <header className="flex items-center justify-between gap-4">
      <div className="min-w-0">
        <h1 className="text-[28px] leading-[34px] font-bold tracking-[-0.02em] text-balance">
          {title}
        </h1>
        {subtitle ? (
          <p className="mt-0.5 text-[15px] leading-[22px] text-ink-2">
            {subtitle}
          </p>
        ) : null}
      </div>
      {children ? (
        <div className="flex shrink-0 items-center gap-2">{children}</div>
      ) : null}
    </header>
  );
}
