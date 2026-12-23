import { Check } from "lucide-react";
import Button from "../../components/ui/Button";
import PageHeader from "../../components/ui/PageHeader";
import Skeleton from "../../components/ui/Skeleton";
import type { Phase } from "../useScan";
import Viewfinder, { SplitLayout } from "./Viewfinder";

const STEPS: { phase: Phase; label: string }[] = [
  { phase: "preparing", label: "Sediakan gambar" },
  { phase: "uploading", label: "Muat naik gambar" },
  { phase: "reading", label: "Baca barang dan harga" },
];

export default function ReadingView({
  phase,
  photoUrl,
  onCancel,
}: {
  phase: Phase;
  photoUrl: string | null;
  onCancel: () => void;
}) {
  const current = STEPS.findIndex((step) => step.phase === phase);

  return (
    <>
      <PageHeader title="Membaca resit" subtitle="Biasanya beberapa saat sahaja." />
      <SplitLayout
        className="mt-6"
        left={
          <Viewfinder>
            {photoUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={photoUrl}
                alt="Gambar resit anda"
                className="max-h-full max-w-full rounded-sm object-contain"
              />
            ) : (
              <Skeleton className="h-full w-40 bg-surface-2" />
            )}
            <span
              aria-hidden
              className="absolute inset-x-6 top-1/2 h-1 animate-scan bg-accent"
            />
          </Viewfinder>
        }
        right={
          <>
            <p role="status" className="sr-only">
              {STEPS[current]?.label}
            </p>
            <ol className="space-y-1">
              {STEPS.map((step, i) => (
                <li
                  key={step.phase}
                  aria-current={i === current ? "step" : undefined}
                  className={`flex h-12 items-center gap-3 text-[17px] ${
                    i === current ? "font-bold text-ink" : "font-medium text-ink-2"
                  }`}
                >
                  <span
                    className={`flex size-8 shrink-0 items-center justify-center rounded-md text-[16px] font-bold ${
                      i < current
                        ? "bg-success-soft text-success"
                        : i === current
                          ? "bg-accent text-white"
                          : "bg-surface"
                    }`}
                  >
                    {i < current ? <Check size={18} aria-label="Siap" /> : i + 1}
                  </span>
                  {step.label}
                </li>
              ))}
            </ol>
            <Button variant="secondary" className="mt-5 w-full" onClick={onCancel}>
              Batal
            </Button>
          </>
        }
      />
    </>
  );
}
