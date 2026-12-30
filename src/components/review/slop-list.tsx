"use client";

import { SourceChip } from "@/components/shared/source-chip";
import type { Review } from "@/lib/schemas/review";
import type { Segment } from "@/lib/schemas/document";

const TYPE_LABEL: Record<Review["writing"][number]["type"], string> = {
  repetitif: "Repetitif",
  "minim-informasi": "Minim informasi",
  "terlalu-generik": "Terlalu generik",
  "kata-berlebihan": "Kata berlebihan",
  "kurang-jelas": "Kurang jelas",
};

type SlopListProps = {
  items: Review["writing"];
  segments: Segment[];
  onOpenSource: (segmentId: string) => void;
};

export function SlopList({ items, segments, onOpenSource }: SlopListProps) {
  if (items.length === 0) {
    return <p className="text-sm text-muted-foreground">Tidak ada kalimat yang ditandai.</p>;
  }
  return (
    <ul className="flex flex-col gap-3">
      {items.map((w, i) => {
        const seg = segments.find((s) => s.id === w.segmentId);
        return (
          <li key={i} className="rounded-lg border border-border bg-card p-4">
            <p className="text-xs font-semibold text-warning">{TYPE_LABEL[w.type]}</p>
            <blockquote className="mt-2 border-l-2 border-border pl-3 text-sm italic text-foreground">“{w.quote}”</blockquote>
            <p className="mt-2 max-w-[68ch] text-sm text-foreground">Saran: {w.suggestion}</p>
            {seg && (
              <div className="mt-2">
                <SourceChip segmentId={w.segmentId} label={seg.label} onOpen={onOpenSource} />
              </div>
            )}
          </li>
        );
      })}
    </ul>
  );
}
