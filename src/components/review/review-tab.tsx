"use client";

import * as React from "react";
import { ClaimList } from "@/components/review/claim-list";
import { WritingMetrics } from "@/components/review/writing-metrics";
import { SlopList } from "@/components/review/slop-list";
import { RewriteCompare } from "@/components/review/rewrite-compare";
import { analyzeWriting } from "@/lib/writing/heuristics";
import type { Review } from "@/lib/schemas/review";
import type { Segment, EducationLevel } from "@/lib/schemas/document";

type ReviewTabProps = {
  review: Review | null;
  segments: Segment[];
  level: EducationLevel;
  terms: string[];
  onOpenSource: (segmentId: string) => void;
};

export function ReviewTab({ review, segments, level, terms, onOpenSource }: ReviewTabProps) {
  const metrics = React.useMemo(
    () => analyzeWriting(segments.map((s) => s.text).join(" ")),
    [segments],
  );

  return (
    <div className="flex flex-col gap-8">
      {review === null ? (
        <p role="note" className="rounded-lg border border-warning/40 bg-warning/10 p-3 text-sm text-warning">
          Analisis kritik belum tersedia untuk sesi ini. Jalankan analisis ulang untuk mendapatkannya. Indikator tulisan di bawah tetap bisa dipakai.
        </p>
      ) : (
        <>
          <section className="flex flex-col gap-3">
            <h2 className="text-xl font-bold text-foreground">Klaim yang perlu diperiksa</h2>
            <p className="text-sm text-muted-foreground">Tanda ini mengajakmu memeriksa, bukan menyatakan isi dokumen salah.</p>
            <ClaimList claims={review.claims} segments={segments} onOpenSource={onOpenSource} />
          </section>
          <section className="flex flex-col gap-3">
            <h2 className="text-xl font-bold text-foreground">Kualitas tulisan</h2>
            <SlopList items={review.writing} segments={segments} onOpenSource={onOpenSource} />
          </section>
        </>
      )}
      <WritingMetrics metrics={metrics} />
      <RewriteCompare level={level} terms={terms} />
    </div>
  );
}
