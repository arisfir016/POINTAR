"use client";

import * as React from "react";
import { QuizRunner } from "@/components/quiz/quiz-runner";
import { ScoreView } from "@/components/quiz/score-view";
import { RubricDialog } from "@/components/quiz/rubric-dialog";
import { computeUnderstanding } from "@/lib/scoring/understanding";
import type { AnalysisResult } from "@/lib/schemas/analysis";
import type { Attempt } from "@/lib/schemas/evaluation";
import type { DocumentPayload, EducationLevel } from "@/lib/schemas/document";

type PracticeTabProps = {
  result: AnalysisResult;
  document: DocumentPayload;
  contentHash: string;
  level: EducationLevel;
  attempts: Attempt[];
  onAttempt: (attempt: Attempt) => void;
  onOpenSource: (segmentId: string) => void;
};

export function PracticeTab({
  result,
  document,
  contentHash,
  level,
  attempts,
  onAttempt,
  onOpenSource,
}: PracticeTabProps) {
  const [view, setView] = React.useState<"pertanyaan" | "skor">("pertanyaan");
  const [startQuestionId, setStartQuestionId] = React.useState<string | null>(null);
  const understanding = React.useMemo(
    () => computeUnderstanding(result.questions, attempts),
    [result.questions, attempts],
  );

  const retryWeak = () => {
    const weak = understanding.topics.find((t) => t.score !== null && t.score < 75);
    const match = weak ? result.questions.find((q) => q.topic === weak.topic) : undefined;
    setStartQuestionId(match?.id ?? null);
    setView("pertanyaan");
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div role="tablist" aria-label="Mode latihan" className="flex flex-wrap gap-2">
          {(["pertanyaan", "skor"] as const).map((v) => (
            <button
              key={v}
              type="button"
              role="tab"
              aria-selected={view === v}
              onClick={() => setView(v)}
              className={`rounded-lg px-3 py-2 text-sm font-medium capitalize transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${
                view === v ? "bg-primary text-primary-foreground" : "bg-muted text-foreground hover:bg-muted/70"
              }`}
            >
              {v === "pertanyaan" ? "Pertanyaan" : "Skor"}
            </button>
          ))}
        </div>
        <RubricDialog />
      </div>

      {view === "pertanyaan" ? (
        <>
          {result.presentation === null && (
            <p className="text-xs text-muted-foreground">Penilaian simulasi: hasil ini tidak memakai model berbayar pada mode demo.</p>
          )}
          <QuizRunner
            questions={result.questions}
            segments={document.segments}
            contentHash={contentHash}
            level={level}
            attempts={attempts}
            onAttempt={onAttempt}
            onOpenSource={onOpenSource}
            startQuestionId={startQuestionId}
          />
        </>
      ) : (
        <ScoreView
          understanding={understanding}
          segments={document.segments}
          onOpenSource={onOpenSource}
          onRetryWeak={retryWeak}
        />
      )}
    </div>
  );
}
