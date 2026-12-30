"use client";

import { Button } from "@/components/ui/button";

type SourceChipProps = {
  segmentId: string;
  label: string;
  onOpen: (segmentId: string) => void;
};

export function SourceChip({ segmentId, label, onOpen }: SourceChipProps) {
  return (
    <Button
      type="button"
      variant="outline"
      size="xs"
      data-source-chip={segmentId}
      aria-label={`Buka sumber ${label}`}
      onClick={() => onOpen(segmentId)}
    >
      {label}
    </Button>
  );
}
