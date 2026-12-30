"use client";

import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { AnalysisResult } from "@/lib/schemas/analysis";
import type { Attempt } from "@/lib/schemas/evaluation";
import { computeUnderstanding } from "@/lib/scoring/understanding";

type AnalysisHeaderProps = {
  result: AnalysisResult;
  attempts: Attempt[];
  mode: "demo" | "live";
};

export function AnalysisHeader({ result, attempts, mode }: AnalysisHeaderProps) {
  const understanding = computeUnderstanding(result.questions, attempts);
  return (
    <header className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-col gap-1">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="outline">{result.documentType}</Badge>
            {mode === "demo" && <Badge variant="secondary">Mode demo</Badge>}
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">{result.title}</h1>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div className="rounded-lg border border-border bg-card px-3 py-2 text-sm" data-understanding-summary>
            <span className="text-muted-foreground">Pemahaman: </span>
            <span className="font-semibold text-foreground">
              {understanding.answered > 0 ? understanding.score : "belum diukur"}
            </span>
            {understanding.provisional && understanding.answered > 0 && (
              <span className="ml-1 text-xs text-muted-foreground">(sementara)</span>
            )}
          </div>
          <Button nativeButton={false} variant="outline" size="sm" render={<Link href="/workspace" />}>
            Unggah dokumen lain
          </Button>
        </div>
      </div>
      {mode === "demo" && (
        <p className="text-xs text-muted-foreground">
          Mode demo: hasil berasal dari dokumen contoh, bukan analisis AI langsung.
        </p>
      )}
    </header>
  );
}
