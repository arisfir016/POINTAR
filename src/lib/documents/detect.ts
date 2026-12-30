"use client";

export type DocumentKind = "pdf" | "docx" | "pptx" | "txt" | "md" | "code" | "paste";

const CODE_EXTENSIONS = [
  ".js",
  ".jsx",
  ".ts",
  ".tsx",
  ".py",
  ".java",
  ".c",
  ".cpp",
  ".h",
  ".cs",
  ".php",
  ".go",
  ".rb",
  ".rs",
  ".kt",
  ".swift",
  ".sql",
  ".html",
  ".css",
  ".dart",
] as const;

const TEXT_EXTENSIONS: Record<string, DocumentKind> = {
  pdf: "pdf",
  docx: "docx",
  pptx: "pptx",
  txt: "txt",
  md: "md",
};

/** Ekstensi file ke DocumentKind (khusus dokumen non-kode). */
export function kindFromExtension(ext: string): DocumentKind | null {
  const normalized = ext.toLowerCase().startsWith(".")
    ? ext.toLowerCase()
    : `.${ext.toLowerCase()}`;
  const textKind = TEXT_EXTENSIONS[normalized.slice(1)];
  if (textKind) return textKind;
  if (CODE_EXTENSIONS.includes(normalized as (typeof CODE_EXTENSIONS)[number])) return "code";
  return null;
}

/** Magic bytes pertama file. */
export function magicBytesOf(bytes: Uint8Array): string {
  let str = "";
  const limit = Math.min(bytes.length, 8);
  for (let i = 0; i < limit; i++) str += String.fromCharCode(bytes[i] ?? 0);
  return str;
}

/** Deteksi jenis dari magic bytes. Untuk ZIP (PK\x03\x04) kembali null agar pemanggil periksa isi ZIP. */
export function kindFromMagic(bytes: Uint8Array): DocumentKind | null {
  const head = magicBytesOf(bytes);
  if (head === "%PDF") return "pdf";
  if (head === "PK\x03\x04") return null; // resolved by entry names
  return null;
}

/** Bila teks berisi byte NUL, bukan berkas teks asli. */
export function containsNul(bytes: Uint8Array): boolean {
  return bytes.some((b) => b === 0);
}

/**
 * Deteksi kode untuk teks tempel (lokal). Hitung baris yang cocok dengan penanda
 * kode; jika >= 40% baris tidak kosong cocok, diperlakukan sebagai kode.
 * (Dipakai Fase 7.2 oleh provider AI; tersedia juga di Fase 3 untuk konsistensi.)
 */
export function detectCode(text: string): boolean {
  const lines = text.split("\n").filter((l) => l.trim().length > 0);
  if (lines.length === 0) return false;
  const codeMarkers = [
    /;\s*$/,
    /\{/,
    /\}/,
    /def\s/,
    /function\s/,
    /class\s/,
    /import\s/,
    /#include/,
    /SELECT\s+.*\s+FROM/i,
  ];
  let match = 0;
  for (const line of lines) {
    if (codeMarkers.some((re) => re.test(line))) match++;
  }
  return match / lines.length >= 0.4;
}
