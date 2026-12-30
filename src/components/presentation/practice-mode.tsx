"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PracticeTimer } from "@/components/presentation/practice-timer";
import { totalDuration, formatDuration } from "@/lib/presentation/duration";
import type { Presentation } from "@/lib/schemas/analysis";

type PracticeModeProps = {
  presentation: Presentation;
};

export function PracticeMode({ presentation }: PracticeModeProps) {
  const [index, setIndex] = React.useState(0);
  const [peeked, setPeeked] = React.useState(false);
  const [peeks, setPeeks] = React.useState(0);
  const [summary, setSummary] = React.useState<{ actual: number; target: number } | null>(null);
  const section = presentation.sections[index];
  const total = totalDuration(presentation.sections);

  if (!section) {
    return <p className="text-sm text-muted-foreground">Belum ada bagian presentasi untuk dilatih.</p>;
  }

  const finish = (actual: number, target: number) => setSummary({ actual, target });

  return (
    <div className="flex flex-col gap-6">
      <PracticeTimer defaultSeconds={total} onFinish={finish} />
      <Card>
        <CardHeader>
          <p className="text-xs font-medium text-muted-foreground">
            Bagian {index + 1} dari {presentation.sections.length}
          </p>
          <CardTitle>{section.title}</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          <p className="text-xs font-medium text-muted-foreground">Kata kunci</p>
          <ul className="flex flex-col gap-2">
            {section.talkingPoints.map((tp, i) => (
              <li key={i} className="max-w-[68ch] text-base text-foreground">• {tp}</li>
            ))}
          </ul>
          {peeked ? (
            <div className="rounded-lg border border-border bg-muted p-3">
              <p className="max-w-[68ch] text-sm text-muted-foreground">{section.explanation}</p>
              {section.transition && (
                <p className="mt-2 max-w-[68ch] text-sm italic text-muted-foreground">Transisi: {section.transition}</p>
              )}
            </div>
          ) : null}
          <div className="flex flex-wrap gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                if (!peeked) setPeeks((n) => n + 1);
                setPeeked((v) => !v);
              }}
            >
              {peeked ? "Sembunyikan" : "Intip"}
            </Button>
            <Button
              type="button"
              variant="outline"
              disabled={index === 0}
              onClick={() => { setIndex((i) => Math.max(0, i - 1)); setPeeked(false); }}
            >
              Sebelumnya
            </Button>
            <Button
              type="button"
              disabled={index >= presentation.sections.length - 1}
              onClick={() => { setIndex((i) => Math.min(presentation.sections.length - 1, i + 1)); setPeeked(false); }}
            >
              Berikutnya
            </Button>
          </div>
        </CardContent>
      </Card>

      {summary && (
        <section role="status" aria-live="polite" className="rounded-lg border border-border bg-muted p-4">
          <h3 className="font-semibold text-foreground">Ringkasan latihan</h3>
          <p className="mt-1 text-sm text-foreground">Durasi nyata: {formatDuration(summary.actual)}</p>
          <p className="text-sm text-foreground">Target: {formatDuration(summary.target)}</p>
          <p className="text-sm text-foreground">Jumlah intip: {peeks}</p>
        </section>
      )}
    </div>
  );
}
