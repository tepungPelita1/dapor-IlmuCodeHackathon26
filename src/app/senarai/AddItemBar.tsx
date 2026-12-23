"use client";

import { useRef, useState } from "react";
import { Plus } from "lucide-react";
import { FoodArt } from "../components/ui/Food";
import { inputClass } from "../components/ui/Field";
import type { ActionResult } from "@/lib/types";
import { parseItem, sentence, type NewItem } from "./parse-item";

/** Always-ready input. It keeps focus, so several items go in one after another. */
export default function AddItemBar({
  suggestions,
  onAdd,
}: {
  /** Pantry items running low that are not on the list yet. */
  suggestions: NewItem[];
  onAdd: (item: NewItem) => Promise<ActionResult<string[]>>;
}) {
  const [text, setText] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [announced, setAnnounced] = useState("");
  const input = useRef<HTMLInputElement>(null);

  const add = async (item: NewItem, typed: string) => {
    setError(null);
    const result = await onAdd(item);
    if (!result.ok) {
      setError(result.error);
      // give the words back, unless the next item is already being typed
      setText((current) => current || typed);
      return;
    }
    setAnnounced(`${sentence(item.name)} ditambah`);
    requestAnimationFrame(() => {
      document
        .getElementById(`barang-${result.data[0]}`)
        ?.scrollIntoView({ block: "nearest", behavior: "smooth" });
    });
  };

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    input.current?.focus();
    if (!text.trim()) return;
    const item = parseItem(text);
    if (!item) {
      setError("Tulis nama barang sekali, contohnya 2 kg ayam.");
      return;
    }
    setText("");
    void add(item, text);
  };

  return (
    <>
      <div className="sticky top-0 z-10 -mx-5 mt-2 bg-white px-5 pt-[max(12px,env(safe-area-inset-top))] pb-3 lg:mx-0 lg:px-0">
        <form onSubmit={submit} className="relative">
          <input
            ref={input}
            value={text}
            onChange={(event) => {
              setText(event.target.value);
              setError(null);
            }}
            aria-label="Tambah barang"
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? "ralat-tambah" : undefined}
            placeholder="Tulis barang, cth. 2 kg ayam"
            autoComplete="off"
            autoCapitalize="none"
            enterKeyHint="done"
            maxLength={120}
            className={`${inputClass} h-13 pr-14`}
          />
          <button
            type="submit"
            aria-label="Tambah ke senarai"
            // keep the keyboard open when the button is tapped
            onPointerDown={(event) => event.preventDefault()}
            onMouseDown={(event) => event.preventDefault()}
            className="btn-press absolute top-1 right-1 flex size-11 items-center justify-center rounded-[6px] bg-accent text-white"
          >
            <Plus size={22} strokeWidth={2.25} aria-hidden />
          </button>
        </form>
        {error ? (
          <p
            id="ralat-tambah"
            role="alert"
            className="mt-2 text-[15px] leading-5 font-medium text-danger"
          >
            {error}
          </p>
        ) : null}
        <p aria-live="polite" className="sr-only">
          {announced}
        </p>
      </div>

      {suggestions.length > 0 ? (
        <section aria-labelledby="hampir-habis" className="mt-1">
          <h2
            id="hampir-habis"
            className="text-[15px] leading-5 font-semibold text-ink"
          >
            Hampir habis di dapur
          </h2>
          <ul className="no-scrollbar -mx-5 mt-2 flex gap-2 overflow-x-auto px-5 lg:mx-0 lg:flex-wrap lg:px-0">
            {suggestions.map((item) => (
              <li key={`${item.name}|${item.unit}`} className="shrink-0">
                <button
                  type="button"
                  onClick={() => add(item, "")}
                  aria-label={`Tambah ${item.name} ke senarai`}
                  className="btn-press flex h-11 items-center gap-2 rounded-md border-2 border-line bg-white pr-3 pl-2.5 text-[15px] font-semibold hover:border-accent"
                >
                  {/* on this list because a quarter or less is left */}
                  <FoodArt name={item.name} quantity={1} full={5} size={30} />
                  {sentence(item.name)}
                  <Plus size={16} className="text-ink-2" aria-hidden />
                </button>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </>
  );
}
