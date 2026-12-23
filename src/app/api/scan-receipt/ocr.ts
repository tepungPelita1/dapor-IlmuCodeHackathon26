import { access, mkdir, rename, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { gunzipSync } from "node:zlib";
import { createWorker, OEM, PSM } from "tesseract.js";
import { parseReceipt, type ParsedReceipt } from "@/lib/receipt-parse";

// tesseract.js caches this in the working directory by default, which is the
// repo in development and read-only on most hosts.
const LANG_DIR = path.join(tmpdir(), "dapor-tesseract");
const LANG_URL =
  "https://cdn.jsdelivr.net/npm/@tesseract.js-data/eng/4.0.0_best_int/eng.traineddata.gz";

// The library finds this through __dirname, which points nowhere once Next has
// bundled it; the worker then dies silently and the request hangs.
const WORKER_PATH = path.join(
  process.cwd(),
  "node_modules",
  "tesseract.js/src/worker-script/node/index.js"
);

/**
 * Fetch the language file ourselves: createWorker never settles when its own
 * download fails, which would leave the request and its thread hanging.
 */
async function ensureLanguage(signal: AbortSignal) {
  const file = path.join(LANG_DIR, "eng.traineddata");
  if (await access(file).then(() => true, () => false)) return;

  const res = await fetch(LANG_URL, { signal, cache: "no-store" });
  if (!res.ok) throw new Error(`language data: ${res.status}`);
  const data = gunzipSync(Buffer.from(await res.arrayBuffer()));

  // rename is atomic, so a parallel request never reads half a file
  const partial = `${file}.${crypto.randomUUID()}`;
  await mkdir(LANG_DIR, { recursive: true });
  await writeFile(partial, data);
  await rename(partial, file);
}

/** Read a receipt photo. Stops at once when `signal` aborts. */
export async function readReceipt(
  image: Buffer,
  signal: AbortSignal
): Promise<ParsedReceipt> {
  await ensureLanguage(signal);

  let giveUp: (reason: unknown) => void = () => {};
  const failed = new Promise<never>((_, reject) => {
    giveUp = reject;
  });
  failed.catch(() => {});
  const onAbort = () => giveUp(signal.reason);
  signal.addEventListener("abort", onAbort);
  if (signal.aborted) onAbort();

  const starting = createWorker("eng", OEM.LSTM_ONLY, {
    workerPath: WORKER_PATH,
    langPath: LANG_DIR,
    gzip: false,
    cacheMethod: "none",
    // without a handler the library throws outside any promise
    errorHandler: (error) => giveUp(error),
  });

  try {
    const worker = await Promise.race([starting, failed]);
    // One block of text: the default mode splits off the price column.
    await worker.setParameters({ tessedit_pageseg_mode: PSM.SINGLE_BLOCK });

    let best: ParsedReceipt = { items: [], total: null };
    // Straightening helps most photos and hurts some. When the rows do not add
    // up to the printed total, read once more as is and keep the closer one.
    for (const rotateAuto of [true, false]) {
      const { data } = await Promise.race([
        worker.recognize(image, { rotateAuto }),
        failed,
      ]);
      const read = parseReceipt(data.text);
      if (rotateAuto || isBetter(read, best)) best = read;
      if (gap(best) < 0.05) break;
    }
    return best;
  } finally {
    signal.removeEventListener("abort", onAbort);
    starting.then((worker) => worker.terminate()).catch(() => {});
  }
}

/** How far the rows are from the printed total. */
function gap({ items, total }: ParsedReceipt): number {
  if (total === null) return Infinity;
  return Math.abs(items.reduce((sum, i) => sum + (i.price ?? 0), 0) - total);
}

function isBetter(a: ParsedReceipt, b: ParsedReceipt): boolean {
  const [ga, gb] = [gap(a), gap(b)];
  return ga === gb ? a.items.length > b.items.length : ga < gb;
}
