import { FoodArt } from "./ui/Food";

/** Full-screen message with one way forward: not found, error, already home. */
export default function MessageScreen({
  art,
  title,
  body,
  children,
}: {
  /** e.g. "/food/basket.png" */
  art: string;
  title: string;
  body: string;
  children: React.ReactNode;
}) {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center px-5 py-10 text-center">
      <span className="flex h-52 w-full max-w-[335px] animate-rise items-center justify-center rounded-xl bg-accent-soft">
        <FoodArt src={art} size={144} />
      </span>
      <h1 className="mt-7 max-w-[24ch] text-[28px] leading-[34px] font-bold tracking-[-0.02em] text-balance">
        {title}
      </h1>
      <p className="mt-2 max-w-[38ch] text-[15px] leading-[22px] text-pretty text-ink-2">
        {body}
      </p>
      <div className="mt-7 flex w-full max-w-[335px] flex-col gap-2">
        {children}
      </div>
    </main>
  );
}
