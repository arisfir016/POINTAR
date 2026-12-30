"use client";

import { EmptyState } from "@/components/shared/empty-state";
import { MermaidView } from "@/components/diagram/mermaid-view";
import { mindmapToMermaid, mindmapTextFallback } from "@/lib/diagrams/to-mermaid";
import type { AnalysisResult } from "@/lib/schemas/analysis";

type MindmapTabProps = {
  mindmap: AnalysisResult["mindmap"];
};

export function MindmapTab({ mindmap }: MindmapTabProps) {
  if (!mindmap) {
    return <EmptyState title="Peta konsep gagal disusun" description="Coba analisis ulang dokumen ini." />;
  }
  return (
    <div className="flex flex-col gap-3">
      <h2 className="text-xl font-bold text-foreground">Peta Konsep</h2>
      <p className="text-sm text-muted-foreground">Gunakan tombol untuk memperbesar, memperkecil, atau menggeser diagram.</p>
      <MermaidView
        definition={mindmapToMermaid(mindmap)}
        textFallback={mindmapTextFallback(mindmap)}
        ariaLabel="Peta konsep"
      />
    </div>
  );
}
