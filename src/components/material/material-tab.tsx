import type { Material } from "@/lib/schemas/analysis";
import type { Segment } from "@/lib/schemas/document";
import { SummarySection } from "@/components/material/summary-section";
import { KeyPointCard } from "@/components/material/key-point-card";
import { TermList } from "@/components/material/term-list";
import { ConclusionSection } from "@/components/material/conclusion-section";

type MaterialTabProps = {
  material: Material;
  segments: Segment[];
  onOpenSource: (segmentId: string) => void;
};

export function MaterialTab({ material, segments, onOpenSource }: MaterialTabProps) {
  return (
    <div className="flex flex-col gap-8">
      <p className="text-xs text-muted-foreground">Hasil AI bisa keliru. Cocokkan dengan sumber.</p>
      <SummarySection summary={material.summary} mainIdea={material.mainIdea} />
      <section aria-labelledby="materi-poin" className="flex flex-col gap-3">
        <h2 id="materi-poin" className="text-xl font-bold text-foreground">Poin penting</h2>
        <div className="flex flex-col gap-4">
          {material.keyPoints.map((point, i) => (
            <KeyPointCard key={i} point={point} segments={segments} onOpenSource={onOpenSource} />
          ))}
        </div>
      </section>
      <TermList terms={material.terms} segments={segments} onOpenSource={onOpenSource} />
      <ConclusionSection conclusion={material.conclusion} />
    </div>
  );
}
