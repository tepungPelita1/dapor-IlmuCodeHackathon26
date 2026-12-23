/** The Dapor pot with its name. Same drawing as public/icon-512.png. */
export default function Logo() {
  return (
    <span className="flex items-center gap-2.5">
      <svg viewBox="0 0 512 512" aria-hidden className="size-9 rounded-sm bg-accent">
        <path
          fill="#fff"
          d="M227 150v-9a24 24 0 0 1 24-24h10a24 24 0 0 1 24 24v9c57 8 99 40 99 77H128c0-37 42-69 99-77zM128 249h256v16h29a20 20 0 0 1 0 41h-29v18a64 64 0 0 1-64 64H192a64 64 0 0 1-64-64v-18H99a20 20 0 0 1 0-41h29z"
        />
      </svg>
      <span className="text-[22px] font-extrabold">Dapor</span>
    </span>
  );
}
