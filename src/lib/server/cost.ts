import type { Usage } from "@/lib/ai/provider";

/** Harga peak USD per 1 token. */
export const PEAK = {
  cacheHit: 0.006 / 1_000_000,
  cacheMiss: 0.3 / 1_000_000,
  output: 1.2 / 1_000_000,
};

export function estimateTokens(text: string): number {
  return Math.ceil(text.length / 4);
}

export function costMicroUsd(usage: Usage): number {
  const miss = Math.max(0, usage.inputTokens - usage.cacheHitTokens);
  const usd = usage.cacheHitTokens * PEAK.cacheHit + miss * PEAK.cacheMiss + usage.outputTokens * PEAK.output;
  return Math.ceil(usd * 1_000_000);
}

export function toIdr(microUsd: number, usdIdr = 19000): number {
  return Math.round((microUsd / 1_000_000) * usdIdr);
}

export function worstAnalyzeMicroUsd(): number {
  return costMicroUsd({ inputTokens: 20_000, outputTokens: 12_000, cacheHitTokens: 0 });
}
