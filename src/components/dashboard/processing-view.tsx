"use client";

import { CheckIcon, Loader2Icon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import type { AnalysisStatus } from "@/hooks/use-analysis";

type ProcessingViewProps = {
  status: AnalysisStatus;
  receivedChars: number;
  onCancel: () => void;
};

const STAGES = [
  { key: "validate", label: "Membaca dokumen" },
  { key: "send", label: "Mengirim ke AI" },
  { key: "compose", label: "Menyusun penjelasan" },
  { key: "verify", label: "Memeriksa hasil" },
] as const;

function stageIndex(status: AnalysisStatus): number {
  switch (status) {
    case "validating":
      return 0;
    case "sending":
      return 1;
    case "generating":
      return 2;
    case "verifying":
    case "done":
      return 3;
    default:
      return -1;
  }
}

export function ProcessingView({ status, receivedChars, onCancel }: ProcessingViewProps) {
  const current = stageIndex(status);
  return (
    <Card className="mt-6" aria-busy="true">
      <CardContent className="flex flex-col gap-4 py-4">
        <h2 className="text-lg font-semibold text-foreground">Memproses dokumen</h2>
        <ol className="flex flex-col gap-2" aria-live="polite">
          {STAGES.map((stage, i) => {
            const done = i < current;
            const active = i === current;
            return (
              <li key={stage.key} className="flex items-center gap-2 text-sm">
                {done ? (
                  <CheckIcon className="size-4 text-success" aria-hidden="true" />
                ) : active ? (
                  <Loader2Icon className="size-4 animate-spin text-primary" aria-hidden="true" />
                ) : (
                  <span className="inline-block size-4 rounded-full border border-border" aria-hidden="true" />
                )}
                <span className={active ? "font-medium text-foreground" : done ? "text-foreground" : "text-muted-foreground"}>
                  {stage.label}
                  {active && stage.key === "compose" ? ` (${receivedChars} karakter diterima)` : ""}
                </span>
                {done && <span className="sr-only">selesai</span>}
                {active && <span className="sr-only">sedang berjalan</span>}
              </li>
            );
          })}
        </ol>
        <div className="flex items-center gap-3">
          <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-muted" role="progressbar" aria-label="Progres analisis" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.min(100, Math.max(0, Math.round((current + 1) * 25)))}>
            <div className="h-full rounded-full bg-primary transition-all" style={{ width: `${Math.min(100, Math.max(0, (current + 1) * 25))}%` }} />
          </div>
          <Button type="button" variant="outline" size="sm" onClick={onCancel}>
            Batalkan
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
