import { describe, it, expect } from "vitest";
import { formatDuration, totalDuration } from "@/lib/presentation/duration";
import {
  flowTextFallback,
  flowToMermaid,
  mindmapTextFallback,
  mindmapToMermaid,
} from "@/lib/diagrams/to-mermaid";
import { analyzeWriting, findMissingProtected } from "@/lib/writing/heuristics";
import type { FlowGraph } from "@/lib/schemas/analysis";

describe("duration", () => {
  it("menjumlahkan durasi bagian", () => {
    expect(totalDuration([{ estimatedSeconds: 30 }, { estimatedSeconds: 45 }])).toBe(75);
    expect(totalDuration([])).toBe(0);
  });

  it("memformat mm:ss termasuk negatif", () => {
    expect(formatDuration(0)).toBe("00:00");
    expect(formatDuration(65)).toBe("01:05");
    expect(formatDuration(3599)).toBe("59:59");
    expect(formatDuration(-75)).toBe("-01:15");
  });
});

const flow: FlowGraph = {
  nodes: [
    { id: "n1", label: "Mulai", shape: "start" },
    { id: "n2", label: 'Cek "input" <x>', shape: "decision" },
    { id: "n3", label: "Tampilkan hasil", shape: "io" },
  ],
  edges: [
    { from: "n1", to: "n2", label: "lanjut" },
    { from: "n2", to: "n3", label: "" },
    { from: "n2", to: "hilang", label: "abaikan" },
  ],
};

describe("to-mermaid", () => {
  it("membuat flowchart dengan node dan edge valid", () => {
    const m = flowToMermaid(flow);
    expect(m.startsWith("flowchart TD")).toBe(true);
    expect(m).toContain('n_n1(["Mulai"])');
    expect(m).toContain('n_n2{"Cek #quot;input#quot; #lt;x#gt;"}');
    expect(m).toContain('n_n1 -->|"lanjut"| n_n2');
    expect(m).not.toContain("hilang");
  });

  it("membuat mindmap dengan root dan fallback teks", () => {
    const mindmap = {
      root: "Basis Data",
      nodes: [
        { id: "m1", label: "Normalisasi", parentId: null },
        { id: "m2", label: "1NF", parentId: "m1" },
      ],
    };
    const m = mindmapToMermaid(mindmap);
    expect(m.startsWith("flowchart LR")).toBe(true);
    expect(m).toContain('root(["Basis Data"])');
    expect(m).toContain("n_m1 --> n_m2");
    expect(mindmapTextFallback(mindmap)[0]).toBe("Basis Data");
    expect(flowTextFallback(flow)).toHaveLength(3);
  });
});

describe("writing heuristics", () => {
  it("menghitung indikator tulisan", () => {
    const m = analyzeWriting(
      "Pada dasarnya normalisasi membantu menjaga data. Normalisasi membantu menjaga tabel. Normalisasi membantu menjaga konsistensi data.",
    );
    expect(m.avgWordsPerSentence).toBeGreaterThan(0);
    expect(m.fillers).toContain("pada dasarnya");
    expect(m.repeatedPhrases.length).toBeGreaterThan(0);
    expect(m.vocabularyDiversity).toBeGreaterThan(0);
    expect(m.vocabularyDiversity).toBeLessThanOrEqual(1);
  });

  it("kalimat panjang dan teks kosong", () => {
    const long = Array.from({ length: 30 }, (_, i) => `kata${i}`).join(" ") + ".";
    const m = analyzeWriting(long);
    expect(m.longSentencePct).toBe(100);
    const empty = analyzeWriting("");
    expect(empty.avgWordsPerSentence).toBe(0);
    expect(empty.vocabularyDiversity).toBe(0);
  });

  it("findMissingProtected mendeteksi angka, sitasi, dan istilah hilang", () => {
    const original = "Menurut (Smith, 2020) ada 25 responden dan normalisasi [1] penting.";
    const rewritten = "Ada 25 responden dan normalisasi penting.";
    const missing = findMissingProtected(original, rewritten, ["normalisasi", "anomali"]);
    expect(missing).toContain("(Smith, 2020)");
    expect(missing).toContain("[1]");
    expect(missing).not.toContain("25");
    expect(missing).not.toContain("normalisasi");
    expect(missing).not.toContain("anomali");
  });

  it("findMissingProtected bersih bila semua dipertahankan", () => {
    const text = "Ada 10 data (Doe, 2021) pada tabel.";
    expect(findMissingProtected(text, text, ["tabel"])).toEqual([]);
  });
});
