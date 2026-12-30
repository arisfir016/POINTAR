import "server-only";
import type { AnalysisResult } from "@/lib/schemas/analysis";
import type { DocumentPayload, EducationLevel } from "@/lib/schemas/document";
import type { EvaluateRequest, EvaluationAI } from "@/lib/schemas/evaluation";

export type Usage = { inputTokens: number; outputTokens: number; cacheHitTokens: number };
export type ProviderOutput<T> = { data: T; usage: Usage };
export type CallContext = { signal: AbortSignal; onProgress?: (receivedChars: number) => void };

export interface AIProvider {
  readonly mode: "demo" | "live";
  analyze(
    input: { document: DocumentPayload; level: EducationLevel; sampleId?: string },
    ctx: CallContext,
  ): Promise<ProviderOutput<AnalysisResult>>;
  evaluate(input: EvaluateRequest, ctx: CallContext): Promise<ProviderOutput<EvaluationAI>>;
  rewrite?(
    input: { paragraph: string; level: EducationLevel; style: "akademik" },
    ctx: CallContext,
  ): Promise<ProviderOutput<RewriteAI>>;
}

export type RewriteAI = {
  rewritten: string;
  changes: { before: string; after: string; reason: string }[];
};
