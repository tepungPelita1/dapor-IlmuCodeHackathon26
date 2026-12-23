/** Inline error above a submit button. */
export default function FormError({ children }: { children?: string }) {
  return (
    <div role="alert">
      {children ? (
        <p className="animate-rise rounded-md bg-danger-soft px-4 py-3 text-[15px] leading-[22px] font-medium text-danger">
          {children}
        </p>
      ) : null}
    </div>
  );
}
