export function ConclusionSection({ conclusion }: { conclusion: string }) {
  return (
    <section aria-labelledby="materi-kesimpulan" className="flex flex-col gap-2">
      <h2 id="materi-kesimpulan" className="text-xl font-bold text-foreground">Kesimpulan</h2>
      <p className="max-w-[68ch] text-base leading-relaxed text-foreground">{conclusion}</p>
    </section>
  );
}
