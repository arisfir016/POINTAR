"use client";

import * as React from "react";
import { EmptyState } from "@/components/shared/empty-state";
import { PresentationGuide } from "@/components/presentation/presentation-guide";
import { FlashcardDeck } from "@/components/presentation/flashcard-deck";
import { PracticeMode } from "@/components/presentation/practice-mode";
import type { Presentation } from "@/lib/schemas/analysis";
import type { Segment } from "@/lib/schemas/document";

type PresentationTabProps = {
  presentation: Presentation | null;
  segments: Segment[];
  onOpenSource: (segmentId: string) => void;
};

const SUBTABS = [
  { id: "panduan", label: "Panduan" },
  { id: "flashcard", label: "Flashcard" },
  { id: "latihan", label: "Latihan" },
] as const;

export function PresentationTab({ presentation, segments, onOpenSource }: PresentationTabProps) {
  const [sub, setSub] = React.useState<(typeof SUBTABS)[number]["id"]>("panduan");

  if (!presentation) {
    return <EmptyState title="Panduan presentasi gagal disusun" description="Coba analisis ulang dokumen ini." />;
  }

  return (
    <div className="flex flex-col gap-4">
      <div role="tablist" aria-label="Mode presentasi" className="flex flex-wrap gap-2">
        {SUBTABS.map((t) => (
          <button
            key={t.id}
            type="button"
            role="tab"
            aria-selected={sub === t.id}
            onClick={() => setSub(t.id)}
            className={`rounded-lg px-3 py-2 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${
              sub === t.id ? "bg-primary text-primary-foreground" : "bg-muted text-foreground hover:bg-muted/70"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>
      {sub === "panduan" && (
        <PresentationGuide presentation={presentation} segments={segments} onOpenSource={onOpenSource} />
      )}
      {sub === "flashcard" && <FlashcardDeck flashcards={presentation.flashcards} />}
      {sub === "latihan" && <PracticeMode presentation={presentation} />}
    </div>
  );
}
