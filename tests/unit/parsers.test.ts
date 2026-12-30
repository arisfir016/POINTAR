import { describe, it, expect } from "vitest";
import { parseText } from "@/lib/documents/parse/text";
import { processSegments } from "@/lib/documents/segment";
import type { Segment } from "@/lib/schemas/document";

describe("parseText", () => {
  it("pecah teks biasa per paragraf", () => {
    const segments = parseText("Pertama.\n\nKedua.\n\nKetiga.", { fileName: "a.txt", kind: "txt" });
    expect(segments.length).toBe(3);
    expect(segments[0]?.label).toBe("Paragraf 1");
    expect(segments[0]?.text).toBe("Pertama.");
  });

  it("pecah markdown per heading", () => {
    const md = "# Judul\nIsi judul.\n\n## Sub\nIsi sub.";
    const segments = parseText(md, { fileName: "a.md", kind: "md" });
    expect(segments.length).toBeGreaterThan(0);
    expect(segments.some((s) => s.label === "Bagian: Judul")).toBe(true);
  });

  it("pecah kode per 60 baris", () => {
    const lines = Array.from({ length: 100 }, (_, i) => `const x${i} = ${i};`);
    const code = lines.join("\n");
    const segments = parseText(code, { fileName: "a.py", kind: "code" });
    expect(segments[0]?.label).toBe("Baris 1–60");
    expect(segments[0]?.text.startsWith("1| const x0 = 0;")).toBe(true);
  });
});

describe("processSegments", () => {
  it("membagi segmen besar dan memberi id berurutan", () => {
    const segs: Segment[] = [
      { id: "S1", label: "Paragraf 1", text: "A".repeat(7000) },
    ];
    const out = processSegments(segs, "txt");
    expect(out.length).toBeGreaterThan(1);
    expect(out[0]?.id).toBe("S1");
    expect(out[out.length - 1]?.id).toBe(`S${out.length}`);
  });

  it("menggabungkan segmen kecil prose", () => {
    const segs: Segment[] = [
      { id: "S1", label: "Paragraf 1", text: "Halo".repeat(200) },
      { id: "S2", label: "Paragraf 2", text: "Dunia".repeat(200) },
    ];
    const out = processSegments(segs, "txt");
    // Dibawah target 1200*2, gabung jadi satu
    expect(out.length).toBeLessThan(segs.length);
  });

  it("tidak menggabungkan segmen slide/halaman", () => {
    const segs: Segment[] = [
      { id: "S1", label: "Slide 1", text: "A".repeat(100) },
      { id: "S2", label: "Slide 2", text: "B".repeat(100) },
    ];
    const out = processSegments(segs, "pptx");
    expect(out.length).toBe(2);
    expect(out[0]?.label).toBe("Slide 1");
  });

  it("maksimum 200 segmen", () => {
    const segs = Array.from({ length: 300 }, (_, i) => ({
      id: `S${i + 1}`,
      label: `Paragraf ${i + 1}`,
      text: `Isi paragraf ${i} `.repeat(100),
    }));
    const out = processSegments(segs, "txt");
    expect(out.length).toBe(200);
  });
});
