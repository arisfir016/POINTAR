import type { Attempt } from "@/lib/schemas/evaluation";
import type { Question } from "@/lib/schemas/analysis";

const WEIGHT: Record<Question["difficulty"], number> = { mudah: 1, sedang: 1.25, sulit: 1.5 };

export type TopicStatus = "Dipahami" | "Perlu diperkuat" | "Pelajari lagi" | "Belum diuji";

export type TopicMastery = {
  topic: string;
  status: TopicStatus;
  score: number | null;
  missing: string[];
  sourceRefs: string[];
};

export type Understanding = {
  score: number;
  provisional: boolean;
  answered: number;
  total: number;
  topics: TopicMastery[];
};

export function computeUnderstanding(questions: Question[], attempts: Attempt[]): Understanding {
  const latest = new Map<string, Attempt>();
  for (const attempt of attempts) {
    if (attempt.isFollowUp) continue;
    latest.set(attempt.questionId, attempt);
  }
  let weightSum = 0;
  let acc = 0;
  const topics: TopicMastery[] = questions.map((q) => {
    const attempt = latest.get(q.id);
    if (!attempt) {
      return { topic: q.topic, status: "Belum diuji", score: null, missing: [], sourceRefs: q.sourceRefs };
    }
    const score = attempt.evaluation.score;
    weightSum += WEIGHT[q.difficulty];
    acc += score * WEIGHT[q.difficulty];
    const missing = attempt.evaluation.keyPointResults
      .filter((r) => r.status !== "covered")
      .map((r) => q.keyPoints[r.index])
      .filter((x): x is string => Boolean(x));
    const status: TopicStatus = score >= 75 ? "Dipahami" : score >= 50 ? "Perlu diperkuat" : "Pelajari lagi";
    return { topic: q.topic, status, score, missing, sourceRefs: q.sourceRefs };
  });
  const answered = topics.filter((t) => t.score !== null).length;
  return {
    score: weightSum === 0 ? 0 : Math.round(acc / weightSum),
    provisional: answered < Math.min(3, questions.length),
    answered,
    total: questions.length,
    topics,
  };
}
