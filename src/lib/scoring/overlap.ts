const STOP = new Set(["yang", "dan", "atau", "dengan", "untuk", "dari", "pada", "ini", "itu", "the", "and"]);

export function wordTokens(text: string): string[] {
  return (text.toLowerCase().match(/[a-zA-Zà-ž]{4,}/g) ?? []).filter((w) => !STOP.has(w));
}

export function isCopiedFromSource(answer: string, excerpts: string[]): boolean {
  const words = answer.toLowerCase().split(/\s+/).filter(Boolean);
  if (words.length < 5) return false;
  const source = excerpts.join(" ").toLowerCase();
  let hits = 0;
  let windows = 0;
  for (let i = 0; i <= words.length - 5; i++) {
    windows += 1;
    const gram = words.slice(i, i + 5).join(" ");
    if (source.includes(gram)) hits += 1;
  }
  return windows > 0 && hits / windows > 0.7;
}
