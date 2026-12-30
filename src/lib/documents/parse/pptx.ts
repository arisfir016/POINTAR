import { LIMITS } from "@/lib/documents/limits";
import type { Segment } from "@/lib/schemas/document";

export type ParseResult =
  | { ok: true; fileName: string; kind: "pptx"; codeLanguage?: undefined; segments: Segment[] }
  | { ok: false; code: "UNSUPPORTED_TYPE" | "FILE_TOO_LARGE" | "FILE_CORRUPT" | "FILE_ENCRYPTED" | "NO_TEXT" };

/**
 * Parse PPTX di browser menggunakan jszip: urutan slide diambil dari sldIdLst di ppt/presentation.xml
 * dan ppt/_rels/presentation.xml.rels (BUKAN urutan nama file).
 * Gabungkan a:t per a:p. Label "Slide N". Slide tanpa teks dilewati tanpa mengubah nomor slide lain.
 * Periksa jumlah entry dan ukuran dekompresi.
 */
export async function parsePptx(file: File): Promise<ParseResult> {
  try {
    const JSZip = (await import("jszip")).default;

    const arrayBuffer = await file.arrayBuffer();
    const zip = await JSZip.loadAsync(arrayBuffer);

    // Periksa jumlah entry dan ukuran dekompresi
    const entries = Object.keys(zip.files);
    if (entries.length > LIMITS.maxZipEntries) {
      return { ok: false, code: "FILE_CORRUPT" };
    }

    let totalUncompressed = 0;
    for (const name of entries) {
      const entry = zip.files[name];
      const size = (entry as unknown as { _data?: { uncompressedSize?: number } })._data?.uncompressedSize ?? 0;
      totalUncompressed += size;
      if (totalUncompressed > LIMITS.maxZipUncompressedBytes) {
        return { ok: false, code: "FILE_CORRUPT" };
      }
    }

    // Baca urutan slide dari presentation.xml
    const presFile = zip.file("ppt/presentation.xml");
    if (!presFile) {
      return { ok: false, code: "FILE_CORRUPT" };
    }
    const presXml = await presFile.async("text");

    // Baca rels
    const relsFile = zip.file("ppt/_rels/presentation.xml.rels");
    if (!relsFile) {
      return { ok: false, code: "FILE_CORRUPT" };
    }
    const relsXml = await relsFile.async("text");

    // Parse XML
    const parser = new DOMParser();
    const presDoc = parser.parseFromString(presXml, "application/xml");
    const relsDoc = parser.parseFromString(relsXml, "application/xml");

    // Cek parse error
    if (presDoc.querySelector("parsererror") || relsDoc.querySelector("parsererror")) {
      return { ok: false, code: "FILE_CORRUPT" };
    }

    // Ambil urutan slideId dari sldIdLst
    const sldIdLst = presDoc.getElementsByTagName("p:sldIdLst")[0];
    if (!sldIdLst) {
      return { ok: false, code: "NO_TEXT" };
    }

    const sldIds = Array.from(sldIdLst.getElementsByTagName("p:sldId"));
    // Ambil rels mapping: rId -> Target
    const rels: Record<string, string> = {};
    const relationships = Array.from(relsDoc.getElementsByTagName("Relationship"));
    for (const rel of relationships) {
      const id = rel.getAttribute("Id");
      const target = rel.getAttribute("Target");
      if (id && target) {
        // Target bisa "slides/slide1.xml" atau "ppt/slides/slide1.xml"
        const normalized = target.startsWith("ppt/") ? target : `ppt/${target}`;
        rels[id] = normalized;
      }
    }

    const segments: Segment[] = [];
    let slideNumber = 0; // nomor slide presentasi (1-based, melompat slide kosong)

    for (const sldId of sldIds) {
      const rId = sldId.getAttribute("r:id");
      if (!rId) continue;
      const target = rels[rId];
      if (!target) continue;

      const slideFile = zip.file(target);
      if (!slideFile) continue;

      slideNumber++;
      const slideXml = await slideFile.async("text");
      const slideDoc = parser.parseFromString(slideXml, "application/xml");
      if (slideDoc.querySelector("parsererror")) continue;

      // Gabungkan semua a:t per a:p
      const paragraphs = Array.from(slideDoc.getElementsByTagName("a:p"));
      const texts: string[] = [];
      for (const p of paragraphs) {
        const tNodes = Array.from(p.getElementsByTagName("a:t"));
        const paraText = tNodes.map((t) => t.textContent ?? "").join("");
        const trimmed = paraText.trim();
        if (trimmed.length > 0) texts.push(trimmed);
      }

      const combined = texts.join("\n").trim();
      if (combined.length === 0) {
        // Slide tanpa teks dilewati tanpa mengubah nomor slide lain
        continue;
      }

      // Pecah jika > 6000 char
      const chunks = splitLongText(combined, LIMITS.maxSegmentChars);
      let id = segments.length + 1;
      for (const chunk of chunks) {
        segments.push({
          id: `S${id}`,
          label: `Slide ${slideNumber}`,
          text: chunk,
        });
        id++;
        if (segments.length >= LIMITS.maxSegments) break;
      }
      if (segments.length >= LIMITS.maxSegments) break;
    }

    if (segments.length === 0) {
      return { ok: false, code: "NO_TEXT" };
    }

    // re-number ids sequentially
    segments.forEach((s, i) => {
      s.id = `S${i + 1}`;
    });

    return {
      ok: true,
      fileName: file.name,
      kind: "pptx",
      segments,
    };
  } catch {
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
