"use client";

import { LIMITS } from "@/lib/documents/limits";
import { containsNul, kindFromExtension } from "@/lib/documents/detect";
import { processSegments } from "@/lib/documents/segment";
import { parseText } from "@/lib/documents/parse/text";
import type { DocumentKind, Segment } from "@/lib/schemas/document";

export type ParseResult =
  | {
      ok: true;
      fileName: string;
      kind: DocumentKind;
      codeLanguage?: string;
      segments: Segment[];
    }
  | {
      ok: false;
      code: "UNSUPPORTED_TYPE" | "FILE_TOO_LARGE" | "FILE_CORRUPT" | "FILE_ENCRYPTED" | "NO_TEXT";
    };

/**
 * Parse file di browser. Semua parsing berjalan di client; tidak ada request jaringan
 * yang membawa isi file.
 *
 * Langkah:
 * 1. Cek ekstensi didukung
 * 2. Cek ukuran <= 10 MB
 * 3. Baca bytes, cek magic bytes (PDF: %PDF, DOCX/PPTX: PK\x03\x04)
 * 4. Dispatch ke parser sesuai jenis
 * 5. Normalisasi dan gabungkan segmen via segment.ts
 */
export async function parseDocument(file: File): Promise<ParseResult> {
  // 1. Ekstensi
  const ext = file.name.split(".").pop()?.toLowerCase() ?? "";
  const kind = kindFromExtension(ext);
  if (!kind) {
    return { ok: false, code: "UNSUPPORTED_TYPE" };
  }

  // 2. Ukuran
  if (file.size > LIMITS.maxFileBytes) {
    return { ok: false, code: "FILE_TOO_LARGE" };
  }

  // 3. Baca bytes
  const bytes = new Uint8Array(await file.arrayBuffer());

  // Tekst-based: tidak boleh ada NUL byte
  if (kind === "txt" || kind === "md" || kind === "paste") {
    if (containsNul(bytes)) {
      return { ok: false, code: "FILE_CORRUPT" };
    }
  }

  // PDF: harus dimulai dengan %PDF
  if (kind === "pdf") {
    if (
      bytes[0] !== 0x25 ||
      bytes[1] !== 0x50 ||
      bytes[2] !== 0x44 ||
      bytes[3] !== 0x46
    ) {
      return { ok: false, code: "FILE_CORRUPT" };
    }
  }

  // DOCX/PPTX: harus dimulai dengan PK\x03\x04
  if (kind === "docx" || kind === "pptx") {
    if (
      bytes[0] !== 0x50 ||
      bytes[1] !== 0x4b ||
      bytes[2] !== 0x03 ||
      bytes[3] !== 0x04
    ) {
      return { ok: false, code: "FILE_CORRUPT" };
    }
  }

  // 4. Dispatch — library parser dimuat dinamis agar tidak masuk bundle awal
  let raw: ParseResult;
  switch (kind) {
    case "pdf": {
      const { parsePdf } = await import("@/lib/documents/parse/pdf");
      raw = await parsePdf(file);
      break;
    }
    case "docx": {
      const { parseDocx } = await import("@/lib/documents/parse/docx");
      raw = await parseDocx(file);
      break;
    }
    case "pptx": {
      const { parsePptx } = await import("@/lib/documents/parse/pptx");
      raw = await parsePptx(file);
      break;
    }
    case "txt":
    case "md":
    case "code":
    case "paste": {
      const decoder = new TextDecoder();
      const text = decoder.decode(bytes);
      const textSegments = parseText(text, {
        fileName: file.name,
        kind: kind === "code" ? "code" : kind === "paste" && detectKindFromText(text) ? "code" : kind,
        codeLanguage: undefined,
      });
      const processed = processSegments(textSegments, kind);
      if (processed.length === 0) return { ok: false, code: "NO_TEXT" };
      return {
        ok: true,
        fileName: file.name,
        kind,
        segments: processed,
      };
    }
    default:
      return { ok: false, code: "UNSUPPORTED_TYPE" };
  }

  if (!raw.ok) return raw;

  // 5. Proses segmen
  const processed = processSegments(raw.segments, kind);
  return { ...raw, segments: processed };
}

function detectKindFromText(text: string): boolean {
  const nonEmpty = text.split("\n").filter((l) => l.trim().length > 0);
  if (nonEmpty.length === 0) return false;
  const markers = [/;\s*$/, /\{/, /\}/, /def\s/, /function\s/, /class\s/, /import\s/, /#include/, /SELECT\s+.*\s+FROM/i];
  let match = 0;
  for (const line of nonEmpty) {
    if (markers.some((re) => re.test(line))) match++;
  }
  return match / nonEmpty.length >= 0.4;
}

/**
 * Parse teks tempel (paste) tanpa file. Mendeteksi apakah berupa kode atau prosa.
 */
export function parsePasted(text: string): ParseResult {
  // Cek ukuran karakter: max 40.000 (analysis limit)
  if (text.length > LIMITS.maxAnalysisChars) {
    return { ok: false, code: "NO_TEXT" }; // ditangani UI sebagai terlalu panjang
  }

  const kind: "paste" | "code" = detectKindFromText(text) ? "code" : "paste";
  const segments = parseText(text, { fileName: "Pasted text", kind });

  if (segments.length === 0) {
    return { ok: false, code: "NO_TEXT" };
  }

  const processed = processSegments(segments, kind);
  return {
    ok: true,
    fileName: "Pasted text",
    kind,
    segments: processed,
  };
}
