const FILLERS = ["pada dasarnya", "di era digital", "tidak dapat dipungkiri", "dalam rangka untuk"];

export type WritingMetrics = {
  avgWordsPerSentence: number;
  longSentencePct: number;
  repeatedPhrases: string[];
  fillers: string[];
  vocabularyDiversity: number;
};

export function analyzeWriting(text: string): WritingMetrics {
  const sentences = text
    .split(/[.!?]+/)
    .map((s) => s.trim())
    .filter(Boolean);
  const wordLists = sentences.map((s) => s.toLowerCase().split(/\s+/).filter(Boolean));
  const all = wordLists.flat();
  const avg = all.length / Math.max(sentences.length, 1);
  const long = wordLists.filter((w) => w.length > 25).length;
  const phrases = new Map<string, number>();
  for (let i = 0; i <= all.length - 3; i++) {
    const p = all.slice(i, i + 3).join(" ");
    phrases.set(p, (phrases.get(p) ?? 0) + 1);
  }
  const repeated = [...phrases.entries()].filter(([, n]) => n >= 3).map(([p]) => p);
  const lower = text.toLowerCase();
  return {
    avgWordsPerSentence: Math.round(avg * 10) / 10,
    longSentencePct: Math.round((long / Math.max(sentences.length, 1)) * 100),
    repeatedPhrases: repeated.slice(0, 8),
    fillers: FILLERS.filter((f) => lower.includes(f)),
    vocabularyDiversity: all.length === 0 ? 0 : Math.round((new Set(all).size / all.length) * 100) / 100,
  };
}

const NUMBER = /\d+(?:[.,]\d+)?/g;
const CITE = /\([A-Z][^)]{0,40},\s*\d{4}\)|\[[0-9]{1,3}\]/g;

export function findMissingProtected(original: string, rewritten: string, terms: string[] = []): string[] {
  const missing: string[] = [];
  const origNums = original.match(NUMBER) ?? [];
  const rew = rewritten;
  for (const n of origNums) {
    if (!rew.includes(n)) missing.push(n);
  }
  for (const c of original.match(CITE) ?? []) {
    if (!rew.includes(c)) missing.push(c);
  }
  const rewLower = rewritten.toLowerCase();
  for (const term of terms) {
    if (original.toLowerCase().includes(term.toLowerCase()) && !rewLower.includes(term.toLowerCase())) {
      missing.push(term);
    }
  }
  return [...new Set(missing)];
}
