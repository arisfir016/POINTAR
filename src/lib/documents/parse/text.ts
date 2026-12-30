import { LIMITS } from "@/lib/documents/limits";
import { detectCode } from "@/lib/documents/detect";
import type { DocumentKind, Segment } from "@/lib/schemas/document";

export type TextParseOptions = {
  fileName: string;
  kind: Extract<DocumentKind, "txt" | "md" | "code" | "paste">;
  codeLanguage?: string;
};

/**
 * Parse teks: UTF-8; Markdown dipecah per heading; teks biasa per paragraf;
 * kode per 60 baris dengan awalan `12| `, label "Baris 1–60".
 */
export function parseText(raw: string, opts: TextParseOptions): Segment[] {
  const { kind } = opts;

  // Normalisasi dasar (jangan ubah indentasi kode)
  const text = raw.replace(/\r\n?/g, "\n").replace(/\u0000/g, "");

  if (text.trim().length === 0) return [];

  if (kind === "code") {
    return parseCode(text);
  }

  if (kind === "md") {
    return parseMarkdown(text);
  }

  // txt / paste: kalau terdeteksi kode (paste), perlakukan sebagai kode
  if (kind === "paste" && detectCode(text)) {
    return parseCode(text);
  }

  return parseParagraphs(text);
}

export function parseCode(text: string): Segment[] {
  const lines = text.split("\n");
  const segments: Segment[] = [];
  let id = 1;

  for (let start = 0; start < lines.length; start += LIMITS.codeLinesPerSegment) {
    const end = Math.min(start + LIMITS.codeLinesPerSegment, lines.length);
    const slice = lines.slice(start, end);
    // 1-based line numbers
    const numbered = slice.map((line, i) => `${start + i + 1}| ${line}`).join("\n");
    if (numbered.trim().length === 0) continue;
    segments.push({
      id: `S${id}`,
      label: `Baris ${start + 1}–${end}`,
      text: numbered,
    });
    id++;
    if (segments.length >= LIMITS.maxSegments) break;
  }

  return segments;
}

export function parseMarkdown(text: string): Segment[] {
  const lines = text.split("\n");
  const segments: Segment[] = [];
  let currentHeading: string | null = null;
  let currentLines: string[] = [];
  let id = 1;

  const flush = () => {
    const content = currentLines.join("\n").trim();
    if (content.length === 0) return;
    // Pecah jika > 6000 char
    if (content.length > LIMITS.maxSegmentChars) {
      for (const chunk of splitLongText(content, LIMITS.maxSegmentChars)) {
        segments.push({
          id: `S${id}`,
          label: currentHeading ? `Bagian: ${currentHeading}` : `Paragraf ${id}`,
          text: chunk,
        });
        id++;
        if (segments.length >= LIMITS.maxSegments) break;
      }
    } else {
      segments.push({
        id: `S${id}`,
        label: currentHeading ? `Bagian: ${currentHeading}` : `Paragraf ${id}`,
        text: content,
      });
      id++;
    }
    currentLines = [];
  };

  for (const line of lines) {
    const headingMatch = /^(#{1,6})\s+(.+)$/.exec(line);
    if (headingMatch) {
      flush();
      currentHeading = (headingMatch[2] ?? "").trim().slice(0, 80);
      if (segments.length >= LIMITS.maxSegments) break;
    } else {
      currentLines.push(line);
    }
  }
  if (segments.length < LIMITS.maxSegments) flush();

  return segments.slice(0, LIMITS.maxSegments);
}

export function parseParagraphs(text: string): Segment[] {
  // Pecah per paragraf (dipisah baris kosong)
  const paragraphs = text
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter((p) => p.length > 0);

  const segments: Segment[] = [];
  let id = 1;

  for (const para of paragraphs) {
    if (para.length > LIMITS.maxSegmentChars) {
      for (const chunk of splitLongText(para, LIMITS.maxSegmentChars)) {
        segments.push({
          id: `S${id}`,
          label: `Paragraf ${id}`,
          text: chunk,
        });
        id++;
        if (segments.length >= LIMITS.maxSegments) break;
      }
    } else {
      segments.push({
        id: `S${id}`,
        label: `Paragraf ${id}`,
        text: para,
      });
      id++;
    }
    if (segments.length >= LIMITS.maxSegments) break;
  }

  return segments;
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
