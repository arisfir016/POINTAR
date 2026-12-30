import { LIMITS } from "@/lib/documents/limits";
import type { Segment } from "@/lib/schemas/document";

export type ParseResult =
  | { ok: true; fileName: string; kind: "pdf"; codeLanguage?: undefined; segments: Segment[] }
  | { ok: false; code: "UNSUPPORTED_TYPE" | "FILE_TOO_LARGE" | "FILE_CORRUPT" | "FILE_ENCRYPTED" | "NO_TEXT" };

/**
 * Parse PDF di browser menggunakan unpdf: teks per halaman.
 * Memuat unpdf dinamis (tidak ikut di bundle awal halaman utama).
 */
export async function parsePdf(file: File): Promise<ParseResult> {
  try {
    const { getDocumentProxy, extractText } = await import("unpdf");

    const bytes = new Uint8Array(await file.arrayBuffer());

    // Cek %PDF magic bytes
    if (bytes[0] !== 0x25 || bytes[1] !== 0x50 || bytes[2] !== 0x44 || bytes[3] !== 0x46) {
      return { ok: false, code: "FILE_CORRUPT" };
    }

    const doc = await getDocumentProxy(bytes);

    const numPages = doc.numPages;

    if (numPages > LIMITS.maxPdfPages) {
      return { ok: false, code: "FILE_CORRUPT" };
    }

    const result = await extractText(doc, { mergePages: false });

    if (!result || typeof result === "string") {
      return { ok: false, code: "NO_TEXT" };
    }

    const pages: string[] = result.text;

    if (pages.length === 0) {
      return { ok: false, code: "NO_TEXT" };
    }

    // Cek rata-rata karakter per halaman < 50 berarti NO_TEXT
    const totalChars = pages.reduce((n, p) => n + p.trim().length, 0);
    const avgPerPage = totalChars / pages.length;
    if (avgPerPage < LIMITS.minScannedCharsPerPage) {
      return { ok: false, code: "NO_TEXT" };
    }

    // Buat segmen per halaman (skip halaman kosong)
    const segments: Segment[] = [];
    let id = 1;
    for (let i = 0; i < pages.length; i++) {
      const raw = pages[i];
      if (raw === undefined) continue;
      const text = raw.trim();
      if (text.length === 0) continue;

      // Pecah segmen > 6000 char
      if (text.length > LIMITS.maxSegmentChars) {
        const chunks = splitLongText(text, LIMITS.maxSegmentChars);
        for (const chunk of chunks) {
          segments.push({
            id: `S${id}`,
            label: `Halaman ${i + 1}`,
            text: chunk,
          });
          id++;
        }
      } else {
        segments.push({
          id: `S${id}`,
          label: `Halaman ${i + 1}`,
          text,
        });
        id++;
      }

      if (segments.length >= LIMITS.maxSegments) break;
    }

    if (segments.length === 0) {
      return { ok: false, code: "NO_TEXT" };
    }

    return {
      ok: true,
      fileName: file.name,
      kind: "pdf",
      segments,
    };
  } catch (error) {
    // Tangkap error PDF.js
    const msg = error instanceof Error ? error.message : "";
    if (msg.includes("PasswordException") || msg.includes("password")) {
      return { ok: false, code: "FILE_ENCRYPTED" };
    }
    return { ok: false, code: "FILE_CORRUPT" };
  }
}

function splitLongText(text: string, maxLen: number): string[] {
  const chunks: string[] = [];
  let start = 0;
  while (start < text.length) {
    chunks.push(text.slice(start, start + maxLen));
    start += maxLen;
  }
  return chunks;
}
