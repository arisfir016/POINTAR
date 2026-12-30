"use client";

import * as React from "react";
import { Card } from "@/components/ui/card";
import type { Segment } from "@/lib/schemas/document";

type DocumentPreviewProps = {
  segments: Segment[];
};

export function DocumentPreview({ segments }: DocumentPreviewProps) {
  if (segments.length === 0) return null;

  return (
    <Card className="mt-4 flex flex-col gap-3 p-4">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold">Preview dokumen</h2>
        <span className="text-sm text-muted-foreground">{segments.length} bagian</span>
      </div>
      <div className="flex flex-col gap-2">
        {segments.map((seg) => (
          <SegmentRow key={seg.id} segment={seg} />
        ))}
      </div>
    </Card>
  );
}

function SegmentRow({ segment }: { segment: Segment }) {
  const [expanded, setExpanded] = React.useState(false);

  return (
    <div className="rounded-lg border border-border px-3 py-2 text-sm">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="font-medium text-foreground">{segment.label}</span>
          <span className="text-muted-foreground">({segment.text.length} char)</span>
        </div>
        <button
          type="button"
          onClick={() => setExpanded(!expanded)}
          className="text-primary hover:underline"
          aria-expanded={expanded}
        >
          {expanded ? "Sembunyikan" : "Tampilkan"}
        </button>
      </div>
      {expanded && (
        <pre className="mt-2 max-h-64 overflow-auto whitespace-pre-wrap rounded bg-muted p-2 text-xs">
          {segment.text}
        </pre>
      )}
    </div>
  );
}
