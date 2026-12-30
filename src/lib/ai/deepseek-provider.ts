import "server-only";
import type { AIProvider, CallContext, ProviderOutput, Usage } from "@/lib/ai/provider";
import type { AnalysisResult } from "@/lib/schemas/analysis";
import type { DocumentPayload, EducationLevel } from "@/lib/schemas/document";
import type { EvaluateRequest, EvaluationAI } from "@/lib/schemas/evaluation";
import { ANALYZE_CODE_SYSTEM } from "@/lib/ai/prompts/analyze-code";
import { ANALYZE_PROSE_SYSTEM } from "@/lib/ai/prompts/analyze-prose";
import { EVALUATE_SYSTEM } from "@/lib/ai/prompts/evaluate";
import { REWRITE_SYSTEM } from "@/lib/ai/prompts/rewrite";
import type { RewriteAI } from "@/lib/ai/provider";
import { userDocumentMessage } from "@/lib/ai/prompts/shared";
import { parseSSE } from "@/lib/ai/sse";
import { BadAiResponse, parseAnalysis, parseEvaluation } from "@/lib/ai/parse-response";
import { getEnv } from "@/lib/server/env";

export class AiUnavailable extends Error {
  code = "AI_UNAVAILABLE" as const;
}
export class AiTimeout extends Error {
  code = "AI_TIMEOUT" as const;
}

type FetchImpl = typeof fetch;

export class DeepSeekProvider implements AIProvider {
  readonly mode = "live" as const;
  constructor(private fetchImpl: FetchImpl = fetch) {}

  private async complete(op: "analyze" | "evaluate" | "rewrite", messages: { role: string; content: string }[], ctx: CallContext, timeoutMs: number) {
    const env = getEnv();
    if (!env.DEEPSEEK_API_KEY) throw new AiUnavailable("missing key");
    const timeout = AbortSignal.timeout(timeoutMs);
    const signal = AbortSignal.any([timeout, ctx.signal]);
    const body = {
      model: env.DEEPSEEK_MODEL,
      messages,
      thinking: { type: "disabled" },
      response_format: { type: "json_object" },
      max_tokens: op === "analyze" ? 12_000 : op === "rewrite" ? 1_200 : 700,
      temperature: op === "analyze" ? 0.3 : 0.1,
      stream: true,
      stream_options: { include_usage: true },
    };
    let res: Response;
    try {
      res = await this.fetchImpl(`${env.DEEPSEEK_BASE_URL}/chat/completions`, {
        method: "POST",
        headers: { Authorization: `Bearer ${env.DEEPSEEK_API_KEY}`, "Content-Type": "application/json" },
        body: JSON.stringify(body),
        signal,
      });
    } catch (err) {
      if (timeout.aborted) throw new AiTimeout("timeout");
      throw err;
    }
    if (!res.ok) {
      if (res.status === 400 || res.status === 422) throw new BadAiResponse(String(res.status));
      throw new AiUnavailable(String(res.status));
    }
    const parsed = await parseSSE(res.body);
    ctx.onProgress?.(parsed.content.length);
    if (parsed.finishReason === "length" || !parsed.content.trim()) throw new BadAiResponse("bad content");
    return parsed;
  }

  async analyze(
    input: { document: DocumentPayload; level: EducationLevel; sampleId?: string },
    ctx: CallContext,
  ): Promise<ProviderOutput<AnalysisResult>> {
    const system = input.document.kind === "code" ? ANALYZE_CODE_SYSTEM : ANALYZE_PROSE_SYSTEM;
    const user = userDocumentMessage(input.level, input.document.kind, input.document.segments);
    let last: unknown;
    for (let attempt = 0; attempt < 2; attempt++) {
      try {
        const parsed = await this.complete("analyze", [
          { role: "system", content: system },
          { role: "user", content: user },
        ], ctx, 240_000);
        return { data: parseAnalysis(parsed.content), usage: parsed.usage };
      } catch (err) {
        last = err;
        if (err instanceof BadAiResponse && attempt === 0) continue;
        throw err;
      }
    }
    throw last;
  }

  async evaluate(input: EvaluateRequest, ctx: CallContext): Promise<ProviderOutput<EvaluationAI>> {
    const user = JSON.stringify({
      question: input.question,
      excerpts: input.excerpts,
      answer: input.answer,
      isFollowUp: input.isFollowUp,
    });
    const parsed = await this.complete("evaluate", [
      { role: "system", content: EVALUATE_SYSTEM },
      { role: "user", content: `<jawaban>${input.answer}</jawaban>\n${user}` },
    ], ctx, 45_000);
    return { data: parseEvaluation(parsed.content), usage: parsed.usage satisfies Usage };
  }

  async rewrite(
    input: { paragraph: string; level: EducationLevel; style: "akademik" },
    ctx: CallContext,
  ): Promise<ProviderOutput<RewriteAI>> {
    const user = `<jenjang>${input.level}</jenjang>\n<paragraf>${input.paragraph.replaceAll("</paragraf>", "<\\/paragraf>")}</paragraf>`;
    const parsed = await this.complete(
      "rewrite",
      [
        { role: "system", content: REWRITE_SYSTEM },
        { role: "user", content: user },
      ],
      ctx,
      45_000,
    );
    let raw: unknown;
    try {
      raw = JSON.parse(parsed.content);
    } catch {
      throw new BadAiResponse("rewrite json");
    }
    const obj = raw as { rewritten?: unknown; changes?: unknown };
    if (typeof obj.rewritten !== "string" || !obj.rewritten.trim()) throw new BadAiResponse("rewrite shape");
    const changes = Array.isArray(obj.changes)
      ? obj.changes
          .filter(
            (c): c is { before: string; after: string; reason: string } =>
              Boolean(c) &&
              typeof c === "object" &&
              typeof (c as { before?: unknown }).before === "string" &&
              typeof (c as { after?: unknown }).after === "string" &&
              typeof (c as { reason?: unknown }).reason === "string",
          )
          .slice(0, 10)
      : [];
    return { data: { rewritten: obj.rewritten.trim(), changes }, usage: parsed.usage };
  }
}
