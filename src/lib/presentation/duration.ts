export function totalDuration(sections: { estimatedSeconds: number }[]): number {
  return sections.reduce((n, s) => n + s.estimatedSeconds, 0);
}

export function formatDuration(totalSeconds: number): string {
  const sign = totalSeconds < 0 ? "-" : "";
  const abs = Math.abs(Math.trunc(totalSeconds));
  const m = Math.floor(abs / 60);
  const s = abs % 60;
  return `${sign}${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}
