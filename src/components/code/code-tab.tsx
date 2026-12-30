"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { EmptyState } from "@/components/shared/empty-state";
import { SourceChip } from "@/components/shared/source-chip";
import { MermaidView } from "@/components/diagram/mermaid-view";
import { flowTextFallback, flowToMermaid } from "@/lib/diagrams/to-mermaid";
import type { AnalysisResult } from "@/lib/schemas/analysis";
import type { Segment } from "@/lib/schemas/document";

type CodeTabProps = {
  code: AnalysisResult["code"];
  segments: Segment[];
  onOpenSource: (segmentId: string) => void;
  onGoToPractice: () => void;
};

function collectLines(segments: Segment[]): Map<number, string> {
  const map = new Map<number, string>();
  for (const seg of segments) {
    for (const raw of seg.text.split("\n")) {
      const match = /^(\d+)\|\s?(.*)$/.exec(raw);
      if (match) map.set(Number(match[1]), match[2] ?? "");
    }
  }
  return map;
}

export function CodeTab({ code, segments, onOpenSource, onGoToPractice }: CodeTabProps) {
  const lines = React.useMemo(() => collectLines(segments), [segments]);

  if (!code) {
    return <EmptyState title="Bagian kode gagal disusun" description="Coba analisis ulang dokumen ini." />;
  }

  return (
    <div className="flex flex-col gap-6">
      <section className="flex flex-col gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <h2 className="text-xl font-bold text-foreground">Penjelasan kode</h2>
          <Badge variant="secondary">{code.language}</Badge>
        </div>
        <p className="max-w-[68ch] text-base text-foreground">{code.overview}</p>
        <dl className="grid gap-2 sm:grid-cols-3">
          <div className="rounded-lg border border-border bg-card p-3">
            <dt className="text-xs font-semibold text-muted-foreground">Input</dt>
            <dd className="mt-1 text-sm text-foreground">{code.input}</dd>
          </div>
          <div className="rounded-lg border border-border bg-card p-3">
            <dt className="text-xs font-semibold text-muted-foreground">Proses</dt>
            <dd className="mt-1 text-sm text-foreground">{code.process}</dd>
          </div>
          <div className="rounded-lg border border-border bg-card p-3">
            <dt className="text-xs font-semibold text-muted-foreground">Output</dt>
            <dd className="mt-1 text-sm text-foreground">{code.output}</dd>
          </div>
        </dl>
      </section>

      <section className="flex flex-col gap-3">
        <h2 className="text-xl font-bold text-foreground">Alur program</h2>
        <MermaidView
          definition={flowToMermaid(code.flow)}
          textFallback={flowTextFallback(code.flow)}
          ariaLabel="Alur program"
        />
      </section>

      <section className="flex flex-col gap-3">
        <h2 className="text-xl font-bold text-foreground">Penjelasan per blok</h2>
        <div className="flex flex-col gap-4">
          {code.blocks.map((block, i) => {
            const snippet: string[] = [];
            for (let n = block.startLine; n <= block.endLine; n++) {
              const content = lines.get(n);
              if (content !== undefined) snippet.push(`${String(n).padStart(3, " ")} | ${content}`);
            }
            const refs = block.sourceRefs.filter((id) => segments.some((s) => s.id === id));
            return (
              <Card key={i}>
                <CardHeader>
                  <CardTitle>{block.title}</CardTitle>
                  <p className="text-xs text-muted-foreground">Baris {block.startLine} sampai {block.endLine}</p>
                </CardHeader>
                <CardContent className="flex flex-col gap-3">
                  <p className="max-w-[68ch] text-sm text-foreground">{block.explanation}</p>
                  {snippet.length > 0 && (
                    <pre className="overflow-x-auto rounded-lg bg-muted p-3 text-xs leading-relaxed font-mono text-foreground">
                      <code>{snippet.join("\n")}</code>
                    </pre>
                  )}
                  {refs.length > 0 && (
                    <div className="flex flex-wrap gap-2">
                      {refs.map((id) => {
                        const seg = segments.find((s) => s.id === id)!;
                        return <SourceChip key={id} segmentId={id} label={seg.label} onOpen={onOpenSource} />;
                      })}
                    </div>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>
      </section>

      <section className="flex flex-col gap-3">
        <h2 className="text-xl font-bold text-foreground">Fungsi dan variabel</h2>
        <div className="overflow-x-auto rounded-lg border border-border">
          <table className="w-full text-sm">
            <thead className="bg-muted text-left">
              <tr>
                <th className="px-3 py-2 font-semibold">Nama</th>
                <th className="px-3 py-2 font-semibold">Jenis</th>
                <th className="px-3 py-2 font-semibold">Tujuan</th>
                <th className="px-3 py-2 font-semibold">Dipakai oleh</th>
              </tr>
            </thead>
            <tbody>
              {code.symbols.map((s) => (
                <tr key={s.name} className="border-t border-border">
                  <td className="px-3 py-2 font-mono text-xs text-foreground">{s.name}</td>
                  <td className="px-3 py-2 text-muted-foreground">{s.kind}</td>
                  <td className="px-3 py-2 text-foreground">{s.purpose}</td>
                  <td className="px-3 py-2 font-mono text-xs text-muted-foreground">{s.usedBy.join(", ") || "-"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {code.relations.length > 0 && (
        <section className="flex flex-col gap-2">
          <h2 className="text-xl font-bold text-foreground">Hubungan antarfungsi</h2>
          <ul className="flex flex-col gap-2">
            {code.relations.map((r, i) => (
              <li key={i} className="rounded-lg border border-border bg-card p-3 text-sm text-foreground">
                <span className="font-mono text-xs">{r.from}</span> menuju <span className="font-mono text-xs">{r.to}</span>: {r.description}
              </li>
            ))}
          </ul>
        </section>
      )}

      {code.presentationTips.length > 0 && (
        <section className="flex flex-col gap-2">
          <h2 className="text-xl font-bold text-foreground">Tips presentasi</h2>
          <ul className="list-disc pl-5 text-sm text-foreground">
            {code.presentationTips.map((tip, i) => <li key={i} className="max-w-[68ch]">{tip}</li>)}
          </ul>
        </section>
      )}

      <div>
        <Button type="button" onClick={onGoToPractice}>Latihan pertanyaan dosen</Button>
      </div>
    </div>
  );
}
