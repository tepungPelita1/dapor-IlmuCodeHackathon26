import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { getHouseholdForUser, getUserId } from "@/lib/household";
import { IS_DEMO } from "@/lib/demo";
import type { ParsedReceipt } from "@/lib/receipt-parse";

export const maxDuration = 60;

const OCR_TIMEOUT_MS = 50_000;
const MAX_BYTES = 10 * 1024 * 1024;
// exactly one file inside the household folder: no "..", no subfolders
const FILE_NAME = /^[\w-]+\.(?:jpe?g|png|webp)$/i;

export async function POST(request: Request) {
  if (IS_DEMO) return problem("Imbas resit tak tersedia dalam versi demo.", 503);

  const userId = await getUserId();
  if (!userId) return problem("Sesi tamat. Log masuk semula.", 401);

  const household = await getHouseholdForUser().catch((error) => {
    console.error("scan-receipt household:", error);
    return undefined;
  });
  if (household === undefined) return problem("Pelayan sibuk. Cuba lagi sebentar.", 503);
  if (household === null) return problem("Anda belum sertai mana-mana dapur.", 403);

  const body = (await request.json().catch(() => null)) as { path?: unknown } | null;
  const path = body?.path;
  if (typeof path !== "string") return problem("Permintaan tidak sah.", 400);
  const [folder, file, ...extra] = path.split("/");
  if (folder !== household.id || !FILE_NAME.test(file ?? "") || extra.length > 0) {
    return problem("Gambar ini bukan milik dapur anda.", 403);
  }

  const supabase = await createClient();
  const { data: image, error: imageError } = await supabase.storage
    .from("receipts")
    .download(path);
  if (imageError) return problem("Gambar resit tidak dijumpai. Cuba muat naik semula.", 404);
  if (image.size > MAX_BYTES) return problem("Gambar terlalu besar.", 413);

  const { data: receipt, error: insertError } = await supabase
    .from("receipts")
    .insert({
      household_id: household.id,
      image_url: path,
      uploaded_by: userId,
      status: "pending",
    })
    .select("id")
    .single();
  if (insertError) {
    console.error("scan-receipt insert:", insertError);
    return problem("Resit gagal disimpan. Cuba lagi.", 500);
  }

  // The receipt id goes back even on failure: the photo is safe, so the rows
  // can still be typed in by hand against it.
  const fail = async (error: string, status: number) => {
    await supabase.from("receipts").update({ status: "failed" }).eq("id", receipt.id);
    return NextResponse.json({ error, receipt_id: receipt.id }, { status });
  };

  let read: ParsedReceipt;
  try {
    // loaded late so the demo never touches the OCR library
    const { readReceipt } = await import("./ocr");
    read = await readReceipt(
      Buffer.from(await image.arrayBuffer()),
      AbortSignal.any([request.signal, AbortSignal.timeout(OCR_TIMEOUT_MS)])
    );
  } catch (error) {
    if (!request.signal.aborted) console.error("scan-receipt OCR:", error);
    return fail("Resit tak dapat dibaca sekarang. Cuba lagi, atau isi sendiri.", 502);
  }
  if (read.items.length === 0) {
    return fail("Resit kabur sikit. Cuba ambil gambar lagi dalam cahaya terang.", 422);
  }

  const { error: updateError } = await supabase
    .from("receipts")
    .update({ parsed_json: read.items, status: "reviewed" })
    .eq("id", receipt.id);
  if (updateError) console.error("scan-receipt update:", updateError);

  return NextResponse.json({ receipt_id: receipt.id, ...read });
}

const problem = (error: string, status: number) =>
  NextResponse.json({ error }, { status });
