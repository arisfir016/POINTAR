"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const SAMPLE_TEXT =
  "Normalisasi basis data adalah proses menyusun tabel agar data tidak berulang dan hubungan antar tabel jelas.";
const HIGHLIGHT = "data tidak berulang";
const QUESTION = "Kenapa data yang berulang bisa menimbulkan masalah saat diperbarui?";

export function HighlightDemo() {
  const [showQuestion, setShowQuestion] = React.useState(false);

  const parts = SAMPLE_TEXT.split(HIGHLIGHT);

  return (
    <section className="py-10" aria-labelledby="highlight-demo-title">
      <div className="mx-auto w-full max-w-3xl px-4 sm:px-6">
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <Badge variant="secondary">Contoh</Badge>
              <CardTitle id="highlight-demo-title" className="text-base">
                Lihat cara Pointar menyorot poin penting
              </CardTitle>
            </div>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            <p className="text-base leading-relaxed text-foreground">
              {parts[0]}
              <mark
                className={
                  showQuestion
                    ? "rounded-sm bg-highlight px-0.5 text-highlight-foreground"
                    : "rounded-sm bg-transparent px-0.5 text-foreground"
                }
              >
                {HIGHLIGHT}
              </mark>
              {parts[1]}
            </p>
            <div>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowQuestion((v) => !v)}
                aria-pressed={showQuestion}
              >
                Tanya aku soal ini
              </Button>
            </div>
            {showQuestion && (
              <div
                className="rounded-lg border border-border bg-muted px-4 py-3"
                role="status"
                aria-live="polite"
              >
                <p className="text-sm font-medium text-foreground">Pertanyaan</p>
                <p className="mt-1 text-sm text-muted-foreground">{QUESTION}</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </section>
  );
}
