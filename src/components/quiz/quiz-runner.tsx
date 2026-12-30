"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { AnswerForm } from "@/components/quiz/answer-form";
import { EvaluationCard } from "@/components/quiz/evaluation-card";
import { evaluateAnswer } from "@/lib/client/api-client";
import type { Question } from "@/lib/schemas/analysis";
import type { Attempt, EvaluationResult } from "@/lib/schemas/evaluation";
import type { EducationLevel, Segment } from "@/lib/schemas/document";

type QuizRunnerProps = {
  questions: Question[];
  segments: Segment[];
  contentHash: string;
  level: EducationLevel;
  attempts: Attempt[];
  onAttempt: (attempt: Attempt) => void;
  onOpenSource: (segmentId: string) => void;
  startQuestionId?: string | null;
};

const DIFF_ORDER = { mudah: 0, sedang: 1, sulit: 2 } as const;

function excerptsFor(question: Question, segments: Segment[]): string[] {
  return question.sourceRefs
    .map((id) => segments.find((s) => s.id === id)?.text ?? "")
    .filter(Boolean)
    .slice(0, 3)
    .map((t) => t.slice(0, 1500));
}

export function QuizRunner({
  questions,
  segments,
  contentHash,
  level,
  attempts,
  onAttempt,
  onOpenSource,
  startQuestionId,
}: QuizRunnerProps) {
  const ordered = React.useMemo(
    () => [...questions].sort((a, b) => DIFF_ORDER[a.difficulty] - DIFF_ORDER[b.difficulty]),
    [questions],
  );
  const [index, setIndex] = React.useState(() => {
    if (!startQuestionId) return 0;
    const found = ordered.findIndex((q) => q.id === startQuestionId);
    return found >= 0 ? found : 0;
  });
  const question = ordered[index];
  const [answer, setAnswer] = React.useState("");
  const [submitting, setSubmitting] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [evaluation, setEvaluation] = React.useState<EvaluationResult | null>(null);
  const [followUp, setFollowUp] = React.useState<string | null>(null);
  const [followUpUsed, setFollowUpUsed] = React.useState(false);

  const navigate = (nextIndex: number) => {
    setIndex(Math.max(0, Math.min(ordered.length - 1, nextIndex)));
    setAnswer("");
    setEvaluation(null);
    setError(null);
    setFollowUp(null);
    setFollowUpUsed(false);
  };

  if (!question) return null;

  const submit = async (isFollowUp: boolean, questionText: string) => {
    const trimmed = answer.trim();
    if (!trimmed) return;
    setError(null);
    if (trimmed.split(/\s+/).filter(Boolean).length < 5) {
      const emptyEvaluation: EvaluationResult = {
        keyPointResults: question.keyPoints.map((_, i) => ({ index: i, status: "missing" as const, note: "Jawaban terlalu pendek." })),
        accuracy: 0,
        clarity: 0,
        reasoning: 0,
        feedback: "Jawaban kurang dari lima kata.",
        improvement: "Tulis penjelasan singkat dengan bahasa sendiri.",
        followUpQuestion: null,
        score: 0,
        copiedFromSource: false,
        simulated: true,
      };
      setEvaluation(emptyEvaluation);
      onAttempt({ questionId: question.id, isFollowUp, answer: trimmed, createdAt: new Date().toISOString(), evaluation: emptyEvaluation });
      setAnswer("");
      return;
    }
    setSubmitting(true);
    try {
      const response = await evaluateAnswer({
        contentHash,
        level,
        question: {
          id: question.id,
          question: questionText,
          keyPoints: isFollowUp ? question.keyPoints : question.keyPoints,
        },
        excerpts: excerptsFor(question, segments),
        answer: trimmed,
        isFollowUp,
      });
      setEvaluation(response.data);
      onAttempt({
        questionId: question.id,
        isFollowUp,
        answer: trimmed,
        createdAt: new Date().toISOString(),
        evaluation: response.data,
      });
      if (isFollowUp) setFollowUpUsed(true);
      setAnswer("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "NETWORK");
    } finally {
      setSubmitting(false);
    }
  };

  const alreadyFollowUp = followUpUsed || attempts.some((a) => a.questionId === question.id && a.isFollowUp);
  const activeQuestionText = followUp ?? question.question;

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm text-muted-foreground">
          Pertanyaan {index + 1} dari {ordered.length}
        </p>
        <Badge variant="outline">Tingkat: {question.difficulty}</Badge>
      </div>
      <div className="rounded-lg border border-border bg-card p-4">
        <p className="text-xs font-medium text-muted-foreground">Topik: {question.topic}</p>
        <h3 className="mt-1 max-w-[68ch] text-base font-semibold text-foreground">{activeQuestionText}</h3>
        {followUp && <p className="mt-1 text-xs text-muted-foreground">Pertanyaan lanjutan</p>}
      </div>

      {evaluation ? (
        <EvaluationCard
          question={question}
          evaluation={evaluation}
          segments={segments}
          followUpAllowed={!alreadyFollowUp && Boolean(evaluation.followUpQuestion)}
          onFollowUp={() => {
            setFollowUp(evaluation.followUpQuestion);
            setEvaluation(null);
          }}
          onRetry={() => setEvaluation(null)}
          onOpenSource={onOpenSource}
        />
      ) : (
        <AnswerForm
          key={`${question.id}-${followUp ? "followup" : "main"}`}
          questionId={question.id}
          value={answer}
          onChange={setAnswer}
          onSubmit={() => void submit(Boolean(followUp), activeQuestionText)}
          submitting={submitting}
          error={error}
        />
      )}

      <div className="flex flex-wrap gap-2">
        <Button
          type="button"
          variant="outline"
          disabled={index === 0}
          onClick={() => navigate(index - 1)}
        >
          Sebelumnya
        </Button>
        <Button
          type="button"
          variant="outline"
          disabled={index >= ordered.length - 1}
          onClick={() => navigate(index + 1)}
        >
          Lewati / Berikutnya
        </Button>
      </div>
    </div>
  );
}
