import Plank from "./pantry/Plank";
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
      <span className="w-full max-w-[335px] animate-rise">
        <FoodArt src={art} size={132} className="mx-auto block" />
        <Plank />
      </span>
      <h1 className="mt-7 max-w-[24ch] text-[31px] leading-[33px] font-extrabold tracking-[-0.01em] text-balance">
        {title}
      </h1>
      <p className="mt-2 max-w-[38ch] text-[16px] leading-[23px] text-pretty text-ink-2">
        {body}
      </p>
      <div className="mt-7 flex w-full max-w-[335px] flex-col gap-2">
        {children}
      </div>
    </main>
  );
}
