import { LIMITS } from "@/lib/documents/limits";
import type { DocumentKind, Segment } from "@/lib/schemas/document";

/**
 * Normalisasi teks: buang karakter kontrol, rapikan spasi (kecuali untuk kode
 * agar indentasi terjaga).
 */
export function normalizeText(text: string, isCode = false): string {
  let out = text.replace(/\r\n?/g, "\n").replace(/\u0000/g, "");
  // Buang karakter kontrol lain selain \n dan \t
  out = out.replace(/[\u0001-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "");
  if (isCode) {
    // Jangan ubah indentasi kode; hanya trim trailing whitespace tiap baris
    return out
      .split("\n")
      .map((line) => line.replace(/[ \t]+$/g, ""))
      .join("\n")
      .trim();
  }
  // Prosa: rapikan spasi berlebih dalam baris, pertahankan struktur paragraf
  out = out
    .split("\n")
    .map((line) => line.replace(/[ \t]+/g, " ").trim())
    .join("\n");
  return out.replace(/\n{3,}/g, "\n\n").trim();
}

/** Pecah segmen yang lebih dari maxSegmentChars. */
function splitSegment(seg: Segment, maxLen: number): Segment[] {
  if (seg.text.length <= maxLen) return [seg];
  const chunks: string[] = [];
  let start = 0;
  while (start < seg.text.length) {
    chunks.push(seg.text.slice(start, start + maxLen));
    start += maxLen;
  }
  return chunks.map((chunk) => ({ ...seg, text: chunk }));
}

/** Segmen halaman/slide tidak digabung agar penomoran tetap jelas. */
function isAtomicLabel(label: string): boolean {
  return /^(Halaman|Slide)\s+\d+$/.test(label);
}

/**
 * Proses segmen hasil parser:
 * 1. Normalisasi teks
 * 2. Pecah segmen > 6.000 karakter
 * 3. Gabungkan segmen kecil (kecuali slide dan halaman) menuju ±1.200 karakter
 * 4. Beri id S1..Sn, maksimal 200
 */
export function processSegments(segments: Segment[], kind: DocumentKind): Segment[] {
  const isCode = kind === "code";
  let normalized: Segment[] = [];

  for (const seg of segments) {
    const text = normalizeText(seg.text, isCode);
    if (text.length === 0) continue;
    if (text.length > LIMITS.maxSegmentChars) {
      normalized = normalized.concat(splitSegment({ ...seg, text }, LIMITS.maxSegmentChars));
    } else {
      normalized.push({ ...seg, text });
    }
  }

  // Gabungkan segmen kecil menuju target 1200 (kecuali slide/halaman)
  const merged: Segment[] = [];
  for (const seg of normalized) {
    const prev = merged[merged.length - 1];
    if (
      prev &&
      !isAtomicLabel(prev.label) &&
      !isAtomicLabel(seg.label) &&
      (prev.label === seg.label || prev.label.startsWith("Paragraf")) &&
      prev.text.length + seg.text.length + 2 <= LIMITS.targetSegmentChars * 2 &&
      prev.text.length < LIMITS.targetSegmentChars
    ) {
      prev.text = prev.text + "\n\n" + seg.text;
    } else {
      merged.push({ ...seg });
    }
  }

  // Pastikan maksimal 200 segmen
  const capped = merged.slice(0, LIMITS.maxSegments);

  // Beri id berurutan S1..Sn
  return capped.map((seg, i) => ({
    ...seg,
    id: `S${i + 1}`,
    label: seg.label.length > 80 ? seg.label.slice(0, 80) : seg.label,
    text: seg.text.length > LIMITS.maxSegmentChars ? seg.text.slice(0, LIMITS.maxSegmentChars) : seg.text,
  }));
}
