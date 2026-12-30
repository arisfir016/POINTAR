"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { SourceChip } from "@/components/shared/source-chip";
import type { Question } from "@/lib/schemas/analysis";
import type { EvaluationResult } from "@/lib/schemas/evaluation";
import type { Segment } from "@/lib/schemas/document";

type EvaluationCardProps = {
  question: Question;
  evaluation: EvaluationResult;
  segments: Segment[];
  followUpAllowed: boolean;
  onFollowUp: () => void;
  onRetry: () => void;
  onOpenSource: (segmentId: string) => void;
};

const STATUS_LABEL = {
  covered: "Tercakup",
  partial: "Sebagian",
  missing: "Belum",
} as const;

export function EvaluationCard({
  question,
  evaluation,
  segments,
  followUpAllowed,
  onFollowUp,
  onRetry,
  onOpenSource,
}: EvaluationCardProps) {
  const refs = question.sourceRefs.filter((id) => segments.some((s) => s.id === id));
  return (
    <Card data-evaluation-card>
      <CardHeader>
        <div className="flex flex-wrap items-center gap-2">
          <CardTitle>Skor: {evaluation.score}</CardTitle>
          {evaluation.simulated && <Badge variant="secondary">Penilaian simulasi</Badge>}
        </div>
        <p className="text-xs text-muted-foreground">Skor latihan berdasarkan jawabanmu. Ini bukan nilai akademik.</p>
      </CardHeader>
      <CardContent className="flex flex-col gap-3">
        {evaluation.copiedFromSource && (
          <p role="note" className="rounded-lg border border-warning/40 bg-warning/10 p-3 text-sm text-warning">
            Jawabanmu hampir sama dengan teks asli. Coba jelaskan dengan kalimatmu sendiri.
          </p>
        )}
        <ul className="flex flex-col gap-1.5">
          {question.keyPoints.map((kp, index) => {
            const result = evaluation.keyPointResults.find((r) => r.index === index);
            const status = result?.status ?? "missing";
            return (
              <li key={index} className="flex flex-col gap-0.5 text-sm">
                <span className="font-medium text-foreground">
                  {STATUS_LABEL[status]}: {kp}
                </span>
                {result?.note && <span className="text-xs text-muted-foreground">{result.note}</span>}
              </li>
            );
          })}
        </ul>
        <p className="text-sm text-foreground"><strong>Umpan balik:</strong> {evaluation.feedback}</p>
        <p className="text-sm text-foreground"><strong>Perbaikan:</strong> {evaluation.improvement}</p>
        {refs.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {refs.map((id) => {
              const seg = segments.find((s) => s.id === id)!;
              return <SourceChip key={id} segmentId={id} label={seg.label} onOpen={onOpenSource} />;
            })}
          </div>
        )}
        <div className="flex flex-wrap gap-2">
          {followUpAllowed && evaluation.followUpQuestion && (
            <Button type="button" onClick={onFollowUp}>Jawab pertanyaan lanjutan</Button>
          )}
          <Button type="button" variant="outline" onClick={onRetry}>Latih ulang</Button>
        </div>
      </CardContent>
    </Card>
  );
}
