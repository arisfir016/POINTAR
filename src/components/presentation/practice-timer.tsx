"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import { useCountdown } from "@/hooks/use-countdown";
import { formatDuration } from "@/lib/presentation/duration";

type PracticeTimerProps = {
  defaultSeconds: number;
  onFinish?: (actualSeconds: number, targetSeconds: number) => void;
};

export function PracticeTimer({ defaultSeconds, onFinish }: PracticeTimerProps) {
  const [target, setTarget] = React.useState(defaultSeconds);
  const { remaining, running, start, pause, reset } = useCountdown(target);
  const [startedAt, setStartedAt] = React.useState<number | null>(null);

  const warning = running && remaining <= 60 && remaining > 0;
  const over = remaining <= 0 && startedAt !== null;

  return (
    <section aria-label="Timer latihan" className="flex flex-col gap-3 rounded-lg border border-border bg-card p-4">
      <div className="flex items-center justify-between gap-2">
        <h3 className="text-base font-semibold text-foreground">Timer latihan</h3>
        <span
          role="timer"
          aria-live="polite"
          className={`font-mono text-2xl font-bold ${over ? "text-destructive" : warning ? "text-warning" : "text-foreground"}`}
        >
          {remaining < 0 ? `lewat ${formatDuration(-remaining)}` : formatDuration(remaining)}
        </span>
      </div>
      {warning && <p className="text-sm text-warning" role="status">Sisa waktu kurang dari 60 detik.</p>}
      {over && <p className="text-sm text-destructive" role="status">Waktu habis. Lewat {formatDuration(-remaining)}.</p>}
      <div className="flex flex-wrap items-center gap-2">
        <label htmlFor="timer-target" className="text-sm text-muted-foreground">Target (menit)</label>
        <input
          id="timer-target"
          type="number"
          min={1}
          max={30}
          value={Math.round(target / 60)}
          disabled={running}
          onChange={(e) => {
            const min = Math.min(30, Math.max(1, Number(e.target.value) || 1));
            setTarget(min * 60);
            setStartedAt(null);
          }}
          className="h-8 w-16 rounded-lg border border-input bg-transparent px-2 text-sm"
        />
        {!running ? (
          <Button type="button" onClick={() => { if (startedAt === null) setStartedAt(Date.now()); start(); }}>
            {startedAt === null ? "Mulai" : "Lanjut"}
          </Button>
        ) : (
          <Button type="button" variant="outline" onClick={pause}>Jeda</Button>
        )}
        <Button type="button" variant="ghost" onClick={() => { reset(); setStartedAt(null); }}>Atur ulang</Button>
        {onFinish && startedAt !== null && (
          <Button
            type="button"
            variant="secondary"
            onClick={() => {
              const elapsed = startedAt ? Math.max(0, Math.round((Date.now() - startedAt) / 1000)) : 0;
              onFinish(elapsed, target);
            }}
          >
            Selesai
          </Button>
        )}
      </div>
    </section>
  );
}
