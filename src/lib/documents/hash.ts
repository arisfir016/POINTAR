"use client";

import type { DocumentKind, Segment } from "@/lib/schemas/document";

/**
 * SHA-256 heksadesimal dari teks segmen yang dipilih ditambah kind.
 * Gunakan di workspace-store untuk cache dan dedup.
 */
export async function computeContentHash(segments: Segment[], kind: DocumentKind): Promise<string> {
  // Gabungkan seluruh teks segmen dan kind sebagai data input hash
  const payload = segments.map((s) => s.text).join("|") + `|${kind}`;
  const encoder = new TextEncoder();
  const data = encoder.encode(payload);
  const hash = await crypto.subtle.digest("SHA-256", data);
  const hex = Array.from(new Uint8Array(hash))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
  return hex;
}
