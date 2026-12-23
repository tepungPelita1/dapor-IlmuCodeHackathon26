import { useRef, useState } from "react";
import { Camera, Images, PencilLine } from "lucide-react";
import Button from "../../components/ui/Button";
import { FoodArt } from "../../components/ui/Food";
import EmptyState from "../../components/ui/EmptyState";
import PageHeader from "../../components/ui/PageHeader";
import { IS_DEMO } from "@/lib/demo";
import type { Scan } from "../useScan";
import Viewfinder, { SplitLayout } from "./Viewfinder";

const TIPS = [
  "Cari tempat terang, elakkan bayang tangan.",
  "Ratakan resit dan ambil dari atas.",
  "Pastikan semua harga nampak jelas.",
];

export default function CaptureView({ scan }: { scan: Scan }) {
  const camera = useRef<HTMLInputElement>(null);
  const gallery = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const { error, draft } = scan;

  if (IS_DEMO) return <DemoView scan={scan} />;

  const pick = (event: React.ChangeEvent<HTMLInputElement>) => {
    const picked = event.target.files?.[0];
    event.target.value = ""; // so the same photo can be picked again
    if (picked) scan.scan(picked);
  };

  return (
    <div
      onDragOver={(event) => {
        event.preventDefault();
        setDragging(true);
      }}
      onDragLeave={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
          setDragging(false);
        }
      }}
      onDrop={(event) => {
        event.preventDefault();
        setDragging(false);
        const dropped = event.dataTransfer.files[0];
        if (dropped) scan.scan(dropped);
      }}
    >
      <PageHeader
        title="Imbas resit"
        subtitle="Ambil gambar, semak, terus susun atas rak."
      />

      {error ? (
        <div
          role="alert"
          className="mt-6 flex animate-rise flex-wrap items-center gap-3 rounded-lg bg-danger-soft px-5 py-4"
        >
          <p className="min-w-[200px] flex-1 text-[16px] leading-[22px] font-medium text-danger">
            {error.message}
          </p>
          {error.canRetry ? (
            <Button variant="secondary" size="sm" onClick={scan.retry}>
              Cuba lagi
            </Button>
          ) : null}
        </div>
      ) : null}

      {draft && !error ? (
        <div className="mt-6 flex animate-rise flex-wrap items-center gap-3 rounded-lg border-[3px] border-accent px-5 py-4">
          <p className="min-w-[200px] flex-1 text-[17px] leading-[23px] font-semibold">
            Ada {draft.rows.filter((row) => !row.removed).length} barang belum
            disimpan dari tadi.
          </p>
          <Button variant="secondary" size="sm" onClick={scan.resumeDraft}>
            Sambung semak
          </Button>
        </div>
      ) : null}

      <SplitLayout
        className="mt-6"
        left={
          <Viewfinder active={dragging}>
            {error && scan.photoUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={scan.photoUrl}
                alt="Gambar resit tadi"
                className="max-h-full max-w-full rounded-sm object-contain"
              />
            ) : (
              <div className="flex flex-col items-center text-center">
                <FoodArt src="/food/receipt.png" size={140} />
                <p className="mt-4 hidden text-[16px] font-medium text-ink-2 lg:block">
                  {dragging ? "Lepaskan gambar di sini" : "Atau seret gambar resit ke sini"}
                </p>
              </div>
            )}
          </Viewfinder>
        }
        right={
          <>
            <input
              ref={camera}
              type="file"
              accept="image/*"
              capture="environment"
              onChange={pick}
              aria-label="Kamera"
              className="hidden"
            />
            <input
              ref={gallery}
              type="file"
              accept="image/*,.heic,.heif"
              onChange={pick}
              aria-label="Galeri"
              className="hidden"
            />
            <div className="flex flex-col gap-3">
              <div className="flex flex-col gap-3 lg:hidden">
                <Button className="w-full" onClick={() => camera.current?.click()}>
                  <Camera size={20} aria-hidden />
                  Ambil gambar resit
                </Button>
                <Button
                  variant="secondary"
                  className="w-full"
                  onClick={() => gallery.current?.click()}
                >
                  <Images size={20} aria-hidden />
                  Pilih dari galeri
                </Button>
              </div>
              {/* laptops have no camera capture, so there is one button there */}
              <div className="hidden lg:block">
                <Button className="w-full" onClick={() => gallery.current?.click()}>
                  <Images size={20} aria-hidden />
                  Pilih gambar resit
                </Button>
              </div>
              <Button variant="ghost" className="w-full" onClick={scan.startManual}>
                <PencilLine size={20} aria-hidden />
                Isi sendiri
              </Button>
            </div>

            <h2 className="mt-7 text-[20px] leading-6 font-bold">Supaya mudah dibaca</h2>
            <ul className="mt-3 list-disc space-y-2 pl-5 text-[16px] leading-[22px] text-ink-2">
              {TIPS.map((tip) => (
                <li key={tip}>{tip}</li>
              ))}
            </ul>
          </>
        }
      />
    </div>
  );
}

/** Receipt photos need the full server; typing the items in still works. */
function DemoView({ scan }: { scan: Scan }) {
  return (
    <>
      <PageHeader title="Imbas resit" />
      <EmptyState
        art="/food/receipt.png"
        title="Tak tersedia dalam versi demo"
        body="Dalam versi penuh, ambil gambar resit dan barang terus masuk rak. Untuk demo ini, isi barang sendiri."
      >
        <Button onClick={scan.draft ? scan.resumeDraft : scan.startManual}>
          <PencilLine size={20} aria-hidden />
          {scan.draft ? "Sambung semak" : "Isi sendiri"}
        </Button>
      </EmptyState>
    </>
  );
}
