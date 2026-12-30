type SummarySectionProps = {
  summary: string;
  mainIdea: string;
};

export function SummarySection({ summary, mainIdea }: SummarySectionProps) {
  return (
    <section aria-labelledby="materi-ringkasan" className="flex flex-col gap-3">
      <h2 id="materi-ringkasan" className="text-xl font-bold text-foreground">Ringkasan</h2>
      <p className="max-w-[68ch] text-base leading-relaxed text-foreground">{summary}</p>
      <div className="rounded-lg border border-border bg-muted px-4 py-3">
        <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Ide utama</p>
        <p className="mt-1 max-w-[68ch] text-base font-medium text-foreground">{mainIdea}</p>
      </div>
    </section>
  );
}
