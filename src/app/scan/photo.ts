// Browser side of a scan: shrink the photo, upload it, have it read.
import { createClient } from "@/lib/supabase/client";
import type { ParsedReceipt } from "@/lib/receipt-parse";

/** A failure with a BM message ready to show. */
export class ScanError extends Error {
  /** Trying again with the same photo can help. */
  canRetry: boolean;
  /** Set when the photo was stored but could not be read. */
  receiptId: string | null;

  constructor(message: string, canRetry = false, receiptId: string | null = null) {
    super(message);
    this.canRetry = canRetry;
    this.receiptId = receiptId;
  }
}

const MAX_FILE_BYTES = 30 * 1024 * 1024;
const LONG_EDGE = 2000;
// A long narrow receipt cut to LONG_EDGE would lose its small print.
const SHORT_EDGE = 1000;

const OFFLINE = "Talian terputus. Semak internet dan cuba lagi.";
const SIGNED_OUT = "Sesi tamat. Log masuk semula.";

/** Any photo the browser can open → upright JPEG of a sensible size. */
export async function preparePhoto(file: File): Promise<Blob> {
  const heic = /hei[cf]/i.test(`${file.type} ${file.name}`);
  if (!file.type.startsWith("image/") && !heic) {
    throw new ScanError("Fail ini bukan gambar. Pilih gambar JPG atau PNG.");
  }
  if (file.size > MAX_FILE_BYTES) {
    throw new ScanError("Gambar ini terlalu besar. Pilih gambar bawah 30 MB.");
  }

  const url = URL.createObjectURL(file);
  try {
    // drawing an <img> applies the EXIF rotation, and Safari can open HEIC here
    const img = new Image();
    img.src = url;
    await img.decode().catch(() => {
      throw new ScanError(
        heic
          ? "Pelayar ini tak boleh buka gambar HEIC. Hantar sebagai JPG, atau ambil gambar terus dari sini."
          : "Gambar ini tak dapat dibuka. Cuba gambar lain."
      );
    });

    const { naturalWidth: w, naturalHeight: h } = img;
    const scale = Math.min(
      1,
      Math.max(LONG_EDGE / Math.max(w, h), SHORT_EDGE / Math.min(w, h))
    );
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(w * scale);
    canvas.height = Math.round(h * scale);
    const ctx = canvas.getContext("2d");
    if (ctx) {
      // transparent PNGs would turn black as JPEG
      ctx.fillStyle = "white";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    }
    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, "image/jpeg", 0.88)
    );
    if (!ctx || !blob) {
      throw new ScanError("Gambar ini tak dapat disediakan. Cuba gambar lain.");
    }
    return blob;
  } finally {
    URL.revokeObjectURL(url);
  }
}

/** Store the photo in the household's folder and return its path. */
export async function uploadPhoto(
  householdId: string,
  photo: Blob,
  signal: AbortSignal
): Promise<string> {
  const { data } = await createClient().auth.getSession();
  if (!data.session) throw new ScanError(SIGNED_OUT);

  // plain fetch, because storage-js cannot abort an upload
  const path = `${householdId}/${crypto.randomUUID()}.jpg`;
  const res = await fetch(
    `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/receipts/${path}`,
    {
      method: "POST",
      headers: {
        apikey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
        authorization: `Bearer ${data.session.access_token}`,
        "content-type": "image/jpeg",
      },
      body: photo,
      signal,
    }
  ).catch(() => {
    throw new ScanError(OFFLINE, true);
  });
  if (!res.ok) throw new ScanError("Gambar gagal dimuat naik. Cuba lagi.", true);
  return path;
}

export async function readPhoto(
  path: string,
  signal: AbortSignal
): Promise<ParsedReceipt & { receiptId: string }> {
  const res = await fetch("/api/scan-receipt", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ path }),
    signal,
  }).catch(() => {
    throw new ScanError(OFFLINE, true);
  });
  // the proxy answers a signed-out request with the login page
  if (res.redirected) throw new ScanError(SIGNED_OUT);

  const body = (await res.json().catch(() => null)) as
    | (Partial<ParsedReceipt> & { receipt_id?: string; error?: string })
    | null;
  if (!res.ok || !body?.items || !body.receipt_id) {
    throw new ScanError(
      body?.error ?? "Resit tak dapat dibaca. Cuba lagi.",
      res.status !== 422,
      body?.receipt_id ?? null
    );
  }
  return { receiptId: body.receipt_id, items: body.items, total: body.total ?? null };
}

/** Temporary link to a stored photo, or null if it cannot be opened. */
export async function photoLink(path: string): Promise<string | null> {
  const { data } = await createClient()
    .storage.from("receipts")
    .createSignedUrl(path, 3600);
  return data?.signedUrl ?? null;
}
