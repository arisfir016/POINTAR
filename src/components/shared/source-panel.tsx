"use client";

import * as React from "react";
import { XIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { Segment } from "@/lib/schemas/document";

type SourcePanelProps = {
  segmentId: string | null;
  segments: Segment[];
  onClose: () => void;
};

export function SourcePanel({ segmentId, segments, onClose }: SourcePanelProps) {
  const closeRef = React.useRef<HTMLButtonElement>(null);
  const segment = segmentId ? segments.find((s) => s.id === segmentId) : null;

  React.useEffect(() => {
    if (!segmentId) return;
    const previous = document.activeElement as HTMLElement | null;
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      previous?.focus?.();
    };
  }, [segmentId, onClose]);

  if (!segmentId) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-end sm:items-stretch" data-source-panel>
      <button
        type="button"
        aria-label="Tutup panel sumber"
        className="absolute inset-0 bg-black/30"
        onClick={onClose}
      />
      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Sumber"
        className="relative z-10 flex max-h-[80vh] w-full flex-col overflow-hidden rounded-t-2xl bg-card shadow-3 sm:h-full sm:max-h-none sm:w-96 sm:rounded-none sm:border-l sm:border-border"
      >
        <div className="flex items-center justify-between gap-2 border-b border-border px-4 py-3">
          <div>
            <p className="text-xs font-medium text-muted-foreground">Sumber</p>
            <h2 className="text-base font-semibold text-foreground">{segment?.label ?? "Segmen tidak ditemukan"}</h2>
          </div>
          <Button ref={closeRef} type="button" variant="ghost" size="icon-sm" aria-label="Tutup panel sumber" onClick={onClose}>
            <XIcon />
          </Button>
        </div>
        <div className="overflow-auto px-4 py-4">
          {segment ? (
            <p className="max-w-[68ch] text-sm leading-relaxed text-foreground">
              <mark className="rounded-sm bg-highlight px-0.5 text-highlight-foreground">{segment.text}</mark>
            </p>
          ) : (
            <p className="text-sm text-muted-foreground">Referensi ini tidak menemukan segmen di dokumen.</p>
          )}
        </div>
      </aside>
    </div>
  );
}
