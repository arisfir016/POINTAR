"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { SourceChip } from "@/components/shared/source-chip";
import { formatDuration, totalDuration } from "@/lib/presentation/duration";
import type { Presentation } from "@/lib/schemas/analysis";
import type { Segment } from "@/lib/schemas/document";

type PresentationGuideProps = {
  presentation: Presentation;
  segments: Segment[];
  onOpenSource: (segmentId: string) => void;
};

export function PresentationGuide({ presentation, segments, onOpenSource }: PresentationGuideProps) {
  const total = totalDuration(presentation.sections);
  return (
    <div className="flex flex-col gap-6">
      <div className="rounded-lg border border-border bg-muted px-4 py-3">
        <p className="text-xs font-medium text-muted-foreground">Total durasi</p>
        <p className="text-2xl font-bold text-foreground">{formatDuration(total)}</p>
        <p className="text-xs text-muted-foreground">{total} detik</p>
      </div>

      <section className="flex flex-col gap-2">
        <h2 className="text-xl font-bold text-foreground">Pembukaan</h2>
        <p className="max-w-[68ch] text-base leading-relaxed text-foreground">{presentation.opening}</p>
      </section>

      <section className="flex flex-col gap-3">
        <h2 className="text-xl font-bold text-foreground">Daftar bagian</h2>
        {presentation.sections.map((section, i) => {
          const refs = section.sourceRefs.filter((id) => segments.some((s) => s.id === id));
          return (
            <Card key={i}>
              <CardHeader>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <CardTitle>{i + 1}. {section.title}</CardTitle>
                  <span className="text-xs font-medium text-muted-foreground">{formatDuration(section.estimatedSeconds)}</span>
                </div>
              </CardHeader>
              <CardContent className="flex flex-col gap-2">
                <ul className="list-disc pl-5 text-sm text-foreground">
                  {section.talkingPoints.map((tp, j) => (
                    <li key={j} className="max-w-[68ch]">{tp}</li>
                  ))}
                </ul>
                <p className="max-w-[68ch] text-sm text-muted-foreground">{section.explanation}</p>
                {section.transition && (
                  <p className="max-w-[68ch] text-sm italic text-muted-foreground">Transisi: {section.transition}</p>
                )}
                {refs.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {refs.map((id) => {
                      const seg = segments.find((s) => s.id === id)!;
                      return <SourceChip key={id} segmentId={id} label={seg.label} onOpen={onOpenSource} />;
                    })}
                  </div>
                )}
              </CardContent>
            </Card>
          );
        })}
      </section>

      <section className="flex flex-col gap-2">
        <h2 className="text-xl font-bold text-foreground">Penutup</h2>
        <p className="max-w-[68ch] text-base leading-relaxed text-foreground">{presentation.closing}</p>
      </section>
    </div>
  );
}
