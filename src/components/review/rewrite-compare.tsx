"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { rewriteParagraph } from "@/lib/client/api-client";
import { findMissingProtected } from "@/lib/writing/heuristics";
import type { EducationLevel } from "@/lib/schemas/document";

type RewriteCompareProps = {
  level: EducationLevel;
  terms: string[];
};

type RewriteResult = {
  rewritten: string;
  changes: { before: string; after: string; reason: string }[];
};

const MAX = 1500;

export function RewriteCompare({ level, terms }: RewriteCompareProps) {
  const [paragraph, setParagraph] = React.useState("");
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [original, setOriginal] = React.useState<string | null>(null);
  const [result, setResult] = React.useState<RewriteResult | null>(null);
  const [copied, setCopied] = React.useState(false);

  const submit = async () => {
    const trimmed = paragraph.trim();
    if (!trimmed) return;
    setLoading(true);
    setError(null);
    setCopied(false);
    try {
      const res = await rewriteParagraph(trimmed, level, terms);
      setOriginal(trimmed);
      setResult(res.data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Layanan AI sedang tidak tersedia.");
    } finally {
      setLoading(false);
    }
  };

  const missing = original && result ? findMissingProtected(original, result.rewritten, terms) : [];

  return (
    <section className="flex flex-col gap-3">
      <h2 className="text-xl font-bold text-foreground">Perbaikan paragraf</h2>
      <label htmlFor="rewrite-input" className="text-sm font-medium text-foreground">Paragraf yang ingin diperbaiki</label>
      <Textarea
        id="rewrite-input"
        rows={4}
        maxLength={MAX}
        value={paragraph}
        onChange={(e) => setParagraph(e.target.value.slice(0, MAX))}
        placeholder="Tempel satu paragraf di sini."
      />
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs text-muted-foreground">{paragraph.length}/{MAX} karakter</span>
        <Button type="button" onClick={() => void submit()} disabled={loading || paragraph.trim().length === 0} aria-busy={loading}>
          {loading ? "Memperbaiki..." : "Perbaiki paragraf"}
        </Button>
      </div>
      {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
      {result && (
        <>
          <div className="grid gap-4 md:grid-cols-2">
            <Card>
              <CardHeader><CardTitle>Sebelum</CardTitle></CardHeader>
              <CardContent><p className="whitespace-pre-wrap text-sm text-foreground">{original}</p></CardContent>
            </Card>
            <Card>
              <CardHeader><CardTitle>Sesudah</CardTitle></CardHeader>
              <CardContent><p className="whitespace-pre-wrap text-sm text-foreground">{result.rewritten}</p></CardContent>
            </Card>
          </div>
          {missing.length > 0 && (
            <p role="alert" className="rounded-lg border border-warning/40 bg-warning/10 p-3 text-sm text-warning">
              Periksa kembali unsur yang hilang: {missing.join(", ")}.
            </p>
          )}
          {result.changes.length > 0 && (
            <ul className="flex flex-col gap-2">
              {result.changes.map((c, i) => (
                <li key={i} className="rounded-lg border border-border bg-card p-3 text-sm text-foreground">
                  <span className="text-muted-foreground">{c.before} → {c.after}</span>
                  <p className="mt-1">{c.reason}</p>
                </li>
              ))}
            </ul>
          )}
          <div className="flex flex-wrap items-center gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={async () => {
                try {
                  await navigator.clipboard.writeText(result.rewritten);
                  setCopied(true);
                } catch {
                  setError("Gagal menyalin. Pilih teks secara manual.");
                }
              }}
            >
              Salin
            </Button>
            {copied && <span role="status" className="text-sm text-success">Tersalin.</span>}
          </div>
          <p className="text-xs text-muted-foreground">Teks asli tidak diganti otomatis. Sesuaikan hasilnya dengan gaya bicaramu sendiri.</p>
        </>
      )}
    </section>
  );
}
