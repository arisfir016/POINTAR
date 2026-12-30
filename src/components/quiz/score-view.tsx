"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { RubricDialog } from "@/components/quiz/rubric-dialog";
import { TopicMastery } from "@/components/quiz/topic-mastery";
import type { Understanding } from "@/lib/scoring/understanding";
import type { Segment } from "@/lib/schemas/document";

type ScoreViewProps = {
  understanding: Understanding;
  segments: Segment[];
  onOpenSource: (segmentId: string) => void;
  onRetryWeak: () => void;
};

export function ScoreView({ understanding, segments, onOpenSource, onRetryWeak }: ScoreViewProps) {
  const hasWeak = understanding.topics.some(
    (t) => t.score !== null && t.score < 75,
  );
  return (
    <div className="flex flex-col gap-4">
      <Card>
        <CardHeader>
          <div className="flex flex-wrap items-center gap-2">
            <CardTitle>Pemahaman: {understanding.answered > 0 ? understanding.score : "belum diukur"}</CardTitle>
            {understanding.provisional && understanding.answered > 0 && <Badge variant="secondary">Sementara</Badge>}
          </div>
          <p className="text-sm text-muted-foreground">
            {understanding.answered} dari {understanding.total} dijawab
          </p>
          <p className="text-xs text-muted-foreground">Skor latihan berdasarkan jawabanmu. Ini bukan nilai akademik.</p>
        </CardHeader>
        <CardContent className="flex flex-wrap gap-2">
          <RubricDialog />
          {hasWeak && (
            <Button type="button" variant="outline" onClick={onRetryWeak}>
              Latih ulang materi lemah
            </Button>
          )}
        </CardContent>
      </Card>
      <section aria-label="Penguasaan topik">
        <h3 className="mb-2 text-base font-semibold text-foreground">Topik</h3>
        <TopicMastery topics={understanding.topics} segments={segments} onOpenSource={onOpenSource} />
      </section>
    </div>
  );
}
