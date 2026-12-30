"use client";

import * as React from "react";
import { Input } from "@/components/ui/input";
import { SourceChip } from "@/components/shared/source-chip";
import type { Material } from "@/lib/schemas/analysis";
import type { Segment } from "@/lib/schemas/document";

type TermListProps = {
  terms: Material["terms"];
  segments: Segment[];
  onOpenSource: (segmentId: string) => void;
};

export function TermList({ terms, segments, onOpenSource }: TermListProps) {
  const [query, setQuery] = React.useState("");
  if (terms.length === 0) return null;
  const filtered = terms.filter(
    (t) =>
      !query.trim() ||
      t.term.toLowerCase().includes(query.toLowerCase()) ||
      t.definition.toLowerCase().includes(query.toLowerCase()),
  );

  return (
    <section aria-labelledby="materi-istilah" className="flex flex-col gap-3">
      <h2 id="materi-istilah" className="text-xl font-bold text-foreground">Istilah</h2>
      {terms.length > 6 && (
        <div className="max-w-sm">
          <label htmlFor="term-search" className="text-sm font-medium text-foreground">Cari istilah</label>
          <Input
            id="term-search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari istilah"
            className="mt-1"
          />
        </div>
      )}
      <dl className="flex flex-col gap-3">
        {filtered.map((t) => {
          const validRefs = t.sourceRefs.filter((id) => segments.some((s) => s.id === id));
          return (
            <div key={t.term} className="rounded-lg border border-border bg-card p-4">
              <dt className="font-semibold text-foreground">{t.term}</dt>
              <dd className="mt-1 max-w-[68ch] text-sm text-muted-foreground">{t.definition}</dd>
              {validRefs.length > 0 && (
                <dd className="mt-2 flex flex-wrap gap-2">
                  {validRefs.map((id) => {
                    const seg = segments.find((s) => s.id === id)!;
                    return <SourceChip key={id} segmentId={id} label={seg.label} onOpen={onOpenSource} />;
                  })}
                </dd>
              )}
            </div>
          );
        })}
      </dl>
    </section>
  );
}
