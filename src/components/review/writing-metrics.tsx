import type { WritingMetrics as WritingMetricsData } from "@/lib/writing/heuristics";

export function WritingMetrics({ metrics }: { metrics: WritingMetricsData }) {
  return (
    <section aria-labelledby="writing-metrics-title" className="flex flex-col gap-3">
      <h2 id="writing-metrics-title" className="text-xl font-bold text-foreground">Indikator tulisan</h2>
      <p className="text-xs text-muted-foreground">Indikator lokal, bukan skor baku keterbacaan.</p>
      <dl className="grid gap-3 sm:grid-cols-2">
        <div className="rounded-lg border border-border bg-card p-3">
          <dt className="text-xs text-muted-foreground">Rata-rata kata per kalimat</dt>
          <dd className="text-lg font-semibold text-foreground">{metrics.avgWordsPerSentence}</dd>
        </div>
        <div className="rounded-lg border border-border bg-card p-3">
          <dt className="text-xs text-muted-foreground">Kalimat lebih dari 25 kata</dt>
          <dd className="text-lg font-semibold text-foreground">{metrics.longSentencePct}%</dd>
        </div>
        <div className="rounded-lg border border-border bg-card p-3">
          <dt className="text-xs text-muted-foreground">Keragaman kosakata</dt>
          <dd className="text-lg font-semibold text-foreground">{Math.round(metrics.vocabularyDiversity * 100)}%</dd>
        </div>
        <div className="rounded-lg border border-border bg-card p-3">
          <dt className="text-xs text-muted-foreground">Frasa berulang (3 kata, minimal 3 kali)</dt>
          <dd className="text-sm text-foreground">{metrics.repeatedPhrases.length > 0 ? metrics.repeatedPhrases.join(", ") : "Tidak ada"}</dd>
        </div>
        <div className="rounded-lg border border-border bg-card p-3 sm:col-span-2">
          <dt className="text-xs text-muted-foreground">Frasa pengisi</dt>
          <dd className="text-sm text-foreground">{metrics.fillers.length > 0 ? metrics.fillers.join(", ") : "Tidak ada"}</dd>
        </div>
      </dl>
    </section>
  );
}
