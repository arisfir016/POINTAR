import { describe, it, expect } from "vitest";
import { scoreAnswer } from "@/lib/scoring/score-answer";
import { computeUnderstanding } from "@/lib/scoring/understanding";
import { isCopiedFromSource, wordTokens } from "@/lib/scoring/overlap";
import type { EvaluationAI, Attempt, EvaluationResult } from "@/lib/schemas/evaluation";
import type { Question } from "@/lib/schemas/analysis";

const full: EvaluationAI = {
  keyPointResults: [
    { index: 0, status: "covered", note: "" },
    { index: 1, status: "covered", note: "" },
  ],
  accuracy: 4,
  clarity: 4,
  reasoning: 4,
  feedback: "ok",
  improvement: "ok",
  followUpQuestion: null,
};

const q = (id: string, difficulty: Question["difficulty"], topic = id): Question => ({
  id,
  topic,
  difficulty,
  question: `Pertanyaan ${id}?`,
  keyPoints: ["poin satu", "poin dua"],
  sourceRefs: ["S1"],
});

const attempt = (qid: string, score: number, difficulty: Question["difficulty"], isFollowUp = false): Attempt => ({
  questionId: qid,
  isFollowUp,
  answer: "jawaban panjang cukup",
  createdAt: new Date().toISOString(),
  evaluation: {
    ...full,
    score,
    copiedFromSource: false,
    simulated: true,
  } as EvaluationResult & { difficulty?: Question["difficulty"] },
  ...(difficulty ? {} : {}),
});

describe("scoreAnswer", () => {
  it("memberi 100 untuk semua poin tercakup dan nilai penuh", () => {
    expect(scoreAnswer(full, 2, false)).toBe(100);
  });

  it("memberi 0 untuk semua poin hilang dan nilai nol", () => {
    const zero: EvaluationAI = {
      ...full,
      keyPointResults: [
        { index: 0, status: "missing", note: "" },
        { index: 1, status: "missing", note: "" },
      ],
      accuracy: 0,
      clarity: 0,
      reasoning: 0,
    };
    expect(scoreAnswer(zero, 2, false)).toBe(0);
  });

  it("menghitung partial 0.5 dan bobot 50/25/15/10", () => {
    const partial: EvaluationAI = {
      ...full,
      keyPointResults: [
        { index: 0, status: "covered", note: "" },
        { index: 1, status: "partial", note: "" },
      ],
      accuracy: 2,
      clarity: 2,
      reasoning: 2,
    };
    // covered 0.75*50=37.5, accuracy 12.5, clarity 7.5, reasoning 5 => 62.5 => 63
    expect(scoreAnswer(partial, 2, false)).toBe(63);
  });

  it("copied membatasi clarity maksimal 1", () => {
    const normal = scoreAnswer(full, 2, false);
    const copied = scoreAnswer(full, 2, true);
    // (4-1)/4*15 = 11.25 lebih rendah
    expect(normal - copied).toBe(11);
  });

  it("mengembalikan 0 bila tidak ada poin kunci", () => {
    expect(scoreAnswer(full, 0, false)).toBe(0);
  });
});

describe("computeUnderstanding", () => {
  const questions = [q("Q1", "mudah"), q("Q2", "sedang"), q("Q3", "sulit"), q("Q4", "sedang")];

  it("menandai belum diukur saat belum ada attempt", () => {
    const u = computeUnderstanding(questions, []);
    expect(u.score).toBe(0);
    expect(u.answered).toBe(0);
    expect(u.total).toBe(4);
    expect(u.provisional).toBe(true);
    expect(u.topics.every((t) => t.status === "Belum diuji")).toBe(true);
  });

  it("memakai attempt terbaru dan mengabaikan follow-up", () => {
    const attempts: Attempt[] = [
      attempt("Q1", 40, "mudah"),
      { ...attempt("Q1", 90, "mudah", true), questionId: "Q1" },
      attempt("Q1", 80, "mudah"),
    ];
    const u = computeUnderstanding(questions, attempts);
    expect(u.answered).toBe(1);
    expect(u.topics[0]!.score).toBe(80);
    expect(u.topics[0]!.status).toBe("Dipahami");
  });

  it("memberi bobot lebih besar pada soal sulit", () => {
    const easy100 = computeUnderstanding(questions, [attempt("Q1", 100, "mudah")]);
    expect(easy100.score).toBe(100);
    const mixed = computeUnderstanding(questions, [
      attempt("Q1", 100, "mudah"),
      attempt("Q3", 0, "sulit"),
    ]);
    // (100*1 + 0*1.5) / 2.5 = 40
    expect(mixed.score).toBe(40);
  });

  it("memakai ambang 75 dan 50 untuk status topik", () => {
    const u = computeUnderstanding(questions, [
      attempt("Q1", 75, "mudah"),
      attempt("Q2", 50, "sedang"),
      attempt("Q3", 49, "sulit"),
      attempt("Q4", 0, "sedang"),
    ]);
    expect(u.topics.map((t) => t.status)).toEqual([
      "Dipahami",
      "Perlu diperkuat",
      "Pelajari lagi",
      "Pelajari lagi",
    ]);
  });

  it("provisional sampai minimal 3 soal dijawab (atau semua bila kurang dari 3)", () => {
    const two = computeUnderstanding(questions, [attempt("Q1", 80, "mudah"), attempt("Q2", 80, "sedang")]);
    expect(two.provisional).toBe(true);
    expect(two.answered).toBe(2);
    const three = computeUnderstanding(questions, [
      attempt("Q1", 80, "mudah"),
      attempt("Q2", 80, "sedang"),
      attempt("Q3", 80, "sulit"),
    ]);
    expect(three.provisional).toBe(false);
    expect(three.score).toBe(80);
    const small = computeUnderstanding([q("Q1", "mudah")], [attempt("Q1", 75, "mudah")]);
    expect(small.provisional).toBe(false);
  });

  it("mengumpulkan key point yang belum tercakup", () => {
    const partialEval: Attempt = {
      ...attempt("Q1", 50, "mudah"),
      evaluation: {
        ...full,
        score: 50,
        copiedFromSource: false,
        simulated: false,
        keyPointResults: [
          { index: 0, status: "covered", note: "" },
          { index: 1, status: "partial", note: "" },
        ],
      },
    };
    const u = computeUnderstanding(questions, [partialEval]);
    expect(u.topics[0]!.missing).toEqual(["poin dua"]);
  });
});

describe("overlap", () => {
  it("wordTokens menyaring kata pendek dan stopword", () => {
    expect(wordTokens("Yang dan atau dengan Normalisasi basis data 123")).toEqual([
      "normalisasi",
      "basis",
      "data",
    ]);
  });

  it("mendeteksi jawaban yang menyalin sumber", () => {
    const source = ["Normalisasi basis data menata tabel agar satu fakta disimpan di satu tempat."];
    expect(isCopiedFromSource("Normalisasi basis data menata tabel agar satu fakta disimpan di satu tempat.", source)).toBe(true);
    expect(isCopiedFromSource("Tabel ditata supaya setiap fakta cuma muncul sekali saja", source)).toBe(false);
  });

  it("jawaban pendek tidak dianggap menyalin", () => {
    expect(isCopiedFromSource("satu dua tiga empat", ["satu dua tiga empat lima enam"])).toBe(false);
  });
});
