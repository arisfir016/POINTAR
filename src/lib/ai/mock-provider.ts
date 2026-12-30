import type { AIProvider, CallContext, ProviderOutput } from "@/lib/ai/provider";
import type { AnalysisResult } from "@/lib/schemas/analysis";
import type { DocumentPayload, EducationLevel } from "@/lib/schemas/document";
import type { EvaluateRequest, EvaluationAI } from "@/lib/schemas/evaluation";
import { getSample } from "@/lib/samples";
import { wordTokens } from "@/lib/scoring/overlap";

export class DemoSampleOnlyError extends Error {
  code = "DEMO_SAMPLE_ONLY" as const;
}

const STOP = new Set(["yang", "dan", "atau", "dengan", "untuk", "dari", "the", "and", "then", "else"]);

export class MockProvider implements AIProvider {
  readonly mode = "demo" as const;

  async analyze(
    input: { document: DocumentPayload; level: EducationLevel; sampleId?: string },
    ctx: CallContext,
  ): Promise<ProviderOutput<AnalysisResult>> {
    const sample = getSample(input.sampleId);
    if (!sample) throw new DemoSampleOnlyError("DEMO_SAMPLE_ONLY");
    const total = sample.document.segments.reduce((n, s) => n + s.text.length, 0);
    const steps = [Math.round(total * 0.3), total];
    for (const n of steps) {
      if (ctx.signal.aborted) throw new DOMException("aborted", "AbortError");
      ctx.onProgress?.(n);
      await new Promise((r) => setTimeout(r, 15));
    }
    return {
      data: sample.result,
      usage: { inputTokens: 100, outputTokens: 80, cacheHitTokens: 0 },
    };
  }

  async evaluate(input: EvaluateRequest, ctx: CallContext): Promise<ProviderOutput<EvaluationAI>> {
    if (ctx.signal.aborted) throw new DOMException("aborted", "AbortError");
    const answerWords = wordTokens(input.answer).filter((w) => w.length > 3 && !STOP.has(w));
    const answerSet = new Set(answerWords);
    const keyPointResults = input.question.keyPoints.map((point, index) => {
      const pointWords = wordTokens(point).filter((w) => w.length > 3);
      const hit = pointWords.filter((w) => answerSet.has(w)).length;
      const ratio = pointWords.length === 0 ? 0 : hit / pointWords.length;
      const status = ratio >= 0.6 ? "covered" : ratio >= 0.3 ? "partial" : "missing";
      return { index, status, note: status === "covered" ? "Poin muncul di jawaban." : "Belum lengkap." } as const;
    });
    const coveredRatio =
      keyPointResults.reduce((n, r) => n + (r.status === "covered" ? 1 : r.status === "partial" ? 0.5 : 0), 0) /
      Math.max(keyPointResults.length, 1);
    const wordCount = input.answer.trim().split(/\s+/).filter(Boolean).length;
    const data: EvaluationAI = {
      keyPointResults: [...keyPointResults],
      accuracy: Math.round(coveredRatio * 4),
      clarity: wordCount >= 25 ? 3 : wordCount >= 10 ? 2 : 1,
      reasoning: /karena|sehingga|misalnya|contoh/i.test(input.answer) ? 3 : 1,
      feedback: "Penilaian simulasi: hasil ini tidak memakai model berbayar.",
      improvement: "Tambahkan alasan yang merujuk ke poin yang belum lengkap.",
      followUpQuestion: input.isFollowUp ? null : "Bisakah kamu memberi contoh lain dari dokumen?",
    };
    return { data, usage: { inputTokens: 40, outputTokens: 30, cacheHitTokens: 0 } };
  }

  async rewrite(
    input: { paragraph: string; level: EducationLevel; style: "akademik" },
    ctx: CallContext,
  ): Promise<ProviderOutput<{ rewritten: string; changes: { before: string; after: string; reason: string }[] }>> {
    if (ctx.signal.aborted) throw new DOMException("aborted", "AbortError");
    const rewritten = input.paragraph.replace(/\s+/g, " ").trim();
    return {
      data: {
        rewritten,
        changes: [
          {
            before: "spasi berlebih",
            after: "spasi dirapikan",
            reason: "Penilaian simulasi: spasi dirapikan tanpa menambah klaim.",
          },
        ],
      },
      usage: { inputTokens: 20, outputTokens: 20, cacheHitTokens: 0 },
    };
  }
}
