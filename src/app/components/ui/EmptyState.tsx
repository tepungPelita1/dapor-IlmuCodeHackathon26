import { FoodArt } from "./Food";

/** One picture, one sentence, one action (DESIGN.md §7). */
export default function EmptyState({
  art,
  title,
  body,
  children,
}: {
  /** e.g. "/food/basket.png" */
  art: string;
  title: string;
  body?: string;
  children?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col items-center px-4 py-10 text-center">
      <FoodArt src={art} size={148} />
      <h2 className="mt-5 text-[23px] leading-7 font-extrabold">{title}</h2>
      {body ? (
        <p className="mt-1.5 max-w-[32ch] text-[16px] leading-[23px] text-ink-2">
          {body}
        </p>
      ) : null}
      {children ? <div className="mt-6">{children}</div> : null}
    </div>
  );
}
