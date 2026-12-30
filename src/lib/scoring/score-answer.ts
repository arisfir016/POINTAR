import type { EvaluationAI } from "@/lib/schemas/evaluation";

export function scoreAnswer(ai: EvaluationAI, keyPointCount: number, copied: boolean): number {
  if (keyPointCount < 1) return 0;
  const byIndex = new Map(ai.keyPointResults.map((r) => [r.index, r.status]));
  let covered = 0;
  for (let i = 0; i < keyPointCount; i++) {
    const s = byIndex.get(i);
    covered += s === "covered" ? 1 : s === "partial" ? 0.5 : 0;
  }
  const clarity = copied ? Math.min(ai.clarity, 1) : ai.clarity;
  return Math.round(
    (covered / keyPointCount) * 50 + (ai.accuracy / 4) * 25 + (clarity / 4) * 15 + (ai.reasoning / 4) * 10,
  );
}
