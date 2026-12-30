import { LIMITS } from "@/lib/documents/limits";
import type { Segment } from "@/lib/schemas/document";

export type ParseResult =
  | { ok: true; fileName: string; kind: "docx"; codeLanguage?: undefined; segments: Segment[] }
  | { ok: false; code: "UNSUPPORTED_TYPE" | "FILE_TOO_LARGE" | "FILE_CORRUPT" | "FILE_ENCRYPTED" | "NO_TEXT" };

/**
 * Parse DOCX di browser menggunakan mammoth: convertToHtml, lalu baca dengan DOMParser dan pecah per heading H1–H3.
 * Label: "Bagian: <judul>" atau "Paragraf 1–8".
 * Build Node mammoth (tes) menerima buffer, build browser menerima arrayBuffer; tangani keduanya.
 */
export async function parseDocx(file: File): Promise<ParseResult> {
  try {
    const { convertToHtml } = await import("mammoth");

    // Kompromi: Node build butuh buffer, browser butuh arrayBuffer
    const arrayBuffer = await file.arrayBuffer();

    let result;
    try {
      result = await convertToHtml({ arrayBuffer: arrayBuffer as ArrayBuffer });
    } catch {
      // Coba dengan buffer (untuk Node test)
      try {
        const buffer = Buffer.from(arrayBuffer);
        result = await convertToHtml({ buffer } as unknown as { arrayBuffer: ArrayBuffer });
      } catch {
        return { ok: false, code: "FILE_CORRUPT" };
      }
    }

    if (!result || typeof result.value !== "string") {
      return { ok: false, code: "NO_TEXT" };
    }

    const html = result.value;

    // Parse HTML dengan DOMParser
    const doc = new DOMParser().parseFromString(html, "text/html");
    const body = doc.body;

    if (!body || body.textContent?.trim().length === 0) {
      return { ok: false, code: "NO_TEXT" };
    }

    // Pecah per heading H1-H3
    const segments = splitByHeadings(body);

    if (segments.length === 0) {
      // Fallback: pecah per paragraf
      const paragraphs = Array.from(body.querySelectorAll("p"))
        .map((p) => p.textContent?.trim() ?? "")
        .filter((t) => t.length > 0);

      if (paragraphs.length === 0) {
        return { ok: false, code: "NO_TEXT" };
      }

      for (let i = 0; i < paragraphs.length; i++) {
        const text = paragraphs[i] ?? "";
        segments.push({
          id: `S${i + 1}`,
          label: `Paragraf ${i + 1}`,
          text,
        });
        if (segments.length >= LIMITS.maxSegments) break;
      }
    }

    return {
      ok: true,
      fileName: file.name,
      kind: "docx",
      segments,
    };
  } catch {
    return { ok: false, code: "FILE_CORRUPT" };
  }
}

function splitByHeadings(body: HTMLElement): Segment[] {
  const segments: Segment[] = [];
  let currentLabel: string | null = null;
  let currentText: string[] = [];
  let paragraphCount = 0;
  let id = 1;

  const flush = () => {
    if (currentText.length === 0) return;
    const text = currentText.join(" ").trim();
    if (text.length === 0) return;
    segments.push({
      id: `S${id}`,
      label: currentLabel ?? `Paragraf ${paragraphCount}`,
      text: text.slice(0, LIMITS.maxSegmentChars),
    });
    id++;
    currentText = [];
    if (segments.length >= LIMITS.maxSegments) {
      throw new Error("max_segments_reached");
    }
  };

  try {
    for (const el of Array.from(body.children)) {
      const tag = el.tagName.toUpperCase();
      const text = el.textContent?.trim() ?? "";

      if (tag === "H1" || tag === "H2" || tag === "H3") {
        flush();
        currentLabel = `Bagian: ${text}`;
      } else if (tag === "P") {
        paragraphCount++;
        if (currentText.length > 0) currentText.push(text);
        else currentText.push(text);
      }
    }
    flush();
  } catch (e) {
    if ((e as Error).message !== "max_segments_reached") throw e;
  }

  return segments;
}
