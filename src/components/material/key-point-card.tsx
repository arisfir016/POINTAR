"use client";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { SourceChip } from "@/components/shared/source-chip";
import type { Material } from "@/lib/schemas/analysis";
import type { Segment } from "@/lib/schemas/document";

type KeyPoint = Material["keyPoints"][number];

type KeyPointCardProps = {
  point: KeyPoint;
  segments: Segment[];
  onOpenSource: (segmentId: string) => void;
};

export function KeyPointCard({ point, segments, onOpenSource }: KeyPointCardProps) {
  const validRefs = point.sourceRefs.filter((id) => segments.some((s) => s.id === id));
  const illustration = point.example.trim().toLowerCase().startsWith("ilustrasi:");
  const explanation = point.example.replace(/^Ilustrasi:\s*/i, "");

  return (
    <Card>
      <CardHeader>
        <div className="flex flex-wrap items-center gap-2">
          <CardTitle>{point.title}</CardTitle>
          {illustration && <Badge variant="secondary">Ilustrasi AI</Badge>}
        </div>
        <p className="max-w-[68ch] text-sm leading-relaxed text-muted-foreground">{point.explanation}</p>
      </CardHeader>
      <CardContent className="flex flex-col gap-3">
        <p className="max-w-[68ch] text-sm leading-relaxed text-foreground">{point.simpleExplanation}</p>
        <Accordion className="rounded-lg border border-border px-3">
          <AccordionItem value="why">
            <AccordionTrigger>Kenapa</AccordionTrigger>
            <AccordionContent>
              <p className="max-w-[68ch] text-sm text-muted-foreground">{point.supportingReason}</p>
            </AccordionContent>
          </AccordionItem>
          <AccordionItem value="example">
            <AccordionTrigger>Contoh</AccordionTrigger>
            <AccordionContent>
              <p className="max-w-[68ch] text-sm text-muted-foreground">{explanation || point.example}</p>
            </AccordionContent>
          </AccordionItem>
        </Accordion>
        <div className="flex flex-wrap items-center gap-2">
          {validRefs.length > 0 ? (
            validRefs.map((id) => {
              const seg = segments.find((s) => s.id === id)!;
              return <SourceChip key={id} segmentId={id} label={seg.label} onOpen={onOpenSource} />;
            })
          ) : (
            <span className="text-xs text-warning">Tanpa referensi, cek ke dokumen asli</span>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
