import { describe, expect, it } from "vitest";
import {
  PRESETS,
  buildLocalAnalysis,
  checkQuizAnswer,
  countWords,
  sanitizeLabel,
} from "@/lib/landing/public-analysis";

describe("countWords", () => {
  it("menghitung nol untuk teks kosong", () => {
    expect(countWords("   ")).toBe(0);
  });

  it("menghitung kata dipisahkan spasi dan baris baru", () => {
    expect(countWords("satu dua\ntiga  empat")).toBe(4);
  });
});

describe("sanitizeLabel", () => {
  it("membersihkan karakter yang berbahaya untuk Mermaid", () => {
    expect(sanitizeLabel('Klaim "utama" {x} [y]', "Fallback")).toBe("Klaim utama x");
  });

  it("memakai fallback jika hasil kosong", () => {
    expect(sanitizeLabel("!!! ???", "Ide Utama")).toBe("Ide Utama");
  });
});

describe("buildLocalAnalysis", () => {
  const text =
    "Digitalisasi UMKM memperluas pasar. Namun margin tergerus diskon. Strategi berkelanjutan perlu arus kas sehat.";

  it("memecah teks menjadi ide utama, argumen, dan kesimpulan", () => {
    const result = buildLocalAnalysis(text);
    expect(result.breakdown.map((point) => point.label)).toEqual([
      "Ide Utama",
      "Argumen Pendukung",
      "Kesimpulan",
    ]);
    expect(result.breakdown[0]?.value).toBe("Digitalisasi UMKM memperluas pasar");
    expect(result.risks.length).toBeGreaterThan(0);
    expect(result.mermaid).toContain("flowchart LR");
  });

  it("menyesuaikan sapaan penguji berdasarkan jenjang", () => {
    expect(buildLocalAnalysis(text, "SMA").quiz.question).toContain("guru");
    expect(buildLocalAnalysis(text, "Kuliah").quiz.question).toContain("dosen");
  });

  it("menandai risiko tinggi saat teks kurang dari tiga kalimat", () => {
    const result = buildLocalAnalysis("Hanya satu kalimat pendek.");
    expect(result.risks[0]?.severity).toBe("Tinggi");
  });
});

describe("checkQuizAnswer", () => {
  it("menolak jawaban terlalu singkat", () => {
    expect(checkQuizAnswer("kurang", ["data"]).kind).toBe("too-short");
  });

  it("mengenali kata kunci tanpa membedakan huruf besar kecil", () => {
    const result = checkQuizAnswer("Perlu data dan sumber yang jelas.", ["data", "sumber"]);
    expect(result.kind).toBe("matched");
    expect(result.matched).toEqual(["data", "sumber"]);
  });

  it("meminta penjelasan saat tidak ada kata kunci yang cocok", () => {
    expect(checkQuizAnswer("Menurut saya jawabannya sudah benar.", PRESETS.economy.quiz.keywords).kind).toBe(
      "unclear",
    );
  });
});
