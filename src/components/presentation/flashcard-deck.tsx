"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import type { Presentation } from "@/lib/schemas/analysis";

type FlashcardDeckProps = {
  flashcards: Presentation["flashcards"];
};

function shuffle<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const a = arr[i]!;
    const b = arr[j]!;
    arr[i] = b;
    arr[j] = a;
  }
  return arr;
}

export function FlashcardDeck({ flashcards }: FlashcardDeckProps) {
  const [order, setOrder] = React.useState(() => flashcards.map((_, i) => i));
  const [index, setIndex] = React.useState(0);
  const [flipped, setFlipped] = React.useState(false);

  const total = order.length;
  const card = flashcards[order[index] ?? 0];
  const single = total <= 1;

  const go = (delta: number) => {
    setFlipped(false);
    setIndex((i) => (i + delta + total) % total);
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === " ") {
      e.preventDefault();
      setFlipped((v) => !v);
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      go(1);
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      go(-1);
    }
  };

  if (!card) return null;

  return (
    <div className="flex flex-col gap-4" onKeyDown={onKeyDown} tabIndex={0} aria-label="Flashcard" data-flashcard-deck>
      <p className="text-sm text-muted-foreground" aria-live="polite">
        {index + 1} dari {total}
      </p>
      <Card>
        <CardContent className="flex min-h-48 flex-col items-center justify-center gap-4 py-8 text-center">
          <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
            {flipped ? "Jawaban" : "Pertanyaan"}
          </p>
          <p role="status" className="max-w-[48ch] text-lg font-semibold text-foreground">
            {flipped ? card.answer : card.cue}
          </p>
          <Button type="button" variant="outline" onClick={() => setFlipped((v) => !v)}>
            Balik
          </Button>
        </CardContent>
      </Card>
      <div className="flex flex-wrap gap-2">
        <Button type="button" variant="outline" onClick={() => go(-1)} disabled={single} aria-label="Sebelumnya">
          Sebelumnya
        </Button>
        <Button type="button" variant="outline" onClick={() => go(1)} disabled={single} aria-label="Berikutnya">
          Berikutnya
        </Button>
        <Button
          type="button"
          variant="secondary"
          onClick={() => {
            setOrder(shuffle(order));
            setIndex(0);
            setFlipped(false);
          }}
          disabled={single}
        >
          Acak
        </Button>
      </div>
    </div>
  );
}
