"use client";

import { Badge } from "@/components/ui/badge";
import { SourceChip } from "@/components/shared/source-chip";
import type { TopicMastery as TopicMasteryItem } from "@/lib/scoring/understanding";
import type { Segment } from "@/lib/schemas/document";

type TopicMasteryProps = {
  topics: TopicMasteryItem[];
  segments: Segment[];
  onOpenSource: (segmentId: string) => void;
};

const STATUS_VARIANT: Record<TopicMasteryItem["status"], "default" | "secondary" | "destructive" | "outline"> = {
  Dipahami: "default",
  "Perlu diperkuat": "secondary",
  "Pelajari lagi": "destructive",
  "Belum diuji": "outline",
};

export function TopicMastery({ topics, segments, onOpenSource }: TopicMasteryProps) {
  return (
    <ul className="flex flex-col gap-3">
      {topics.map((t, i) => {
        const refs = t.sourceRefs.filter((id) => segments.some((s) => s.id === id));
        return (
          <li key={`${t.topic}-${i}`} className="rounded-lg border border-border bg-card p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-semibold text-foreground">{t.topic}</span>
              <Badge variant={STATUS_VARIANT[t.status]}>{t.status}</Badge>
            </div>
            {t.score !== null && <p className="mt-1 text-sm text-muted-foreground">Skor: {t.score}</p>}
            {t.missing.length > 0 && (
              <div className="mt-2 text-sm text-foreground">
                <p className="font-medium">Perlu dipelajari lagi:</p>
                <ul className="mt-1 list-disc pl-5">
                  {t.missing.map((m, j) => <li key={j}>{m}</li>)}
                </ul>
              </div>
            )}
            {t.status !== "Dipahami" && t.status !== "Belum diuji" && refs.length > 0 && (
              <div className="mt-2 flex flex-wrap gap-2">
                {refs.map((id) => {
                  const seg = segments.find((s) => s.id === id)!;
                  return <SourceChip key={id} segmentId={id} label={seg.label} onOpen={onOpenSource} />;
                })}
              </div>
            )}
          </li>
        );
      })}
    </ul>
  );
}
