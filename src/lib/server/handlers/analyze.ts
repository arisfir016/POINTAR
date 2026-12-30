import { createHash, timingSafeEqual } from "node:crypto";
import type { AIProvider } from "@/lib/ai/provider";
import { DemoSampleOnlyError } from "@/lib/ai/mock-provider";
import { AiTimeout, AiUnavailable } from "@/lib/ai/deepseek-provider";
import { BadAiResponse } from "@/lib/ai/parse-response";
import { validateReferences } from "@/lib/ai/validate-references";
import { AnalyzeRequestSchema, ERROR_HTTP, ERROR_MESSAGE, type ErrorCode } from "@/lib/schemas/api";
import { BudgetGuard, idrToMicro } from "@/lib/server/budget";
import { costMicroUsd, toIdr, worstAnalyzeMicroUsd } from "@/lib/server/cost";
import { getEnv } from "@/lib/server/env";
import { jsonError, ndjsonResponse } from "@/lib/server/ndjson";
import { checkRateLimit } from "@/lib/server/rate-limit";
import type { CounterStore } from "@/lib/server/store";
import { MemoryStore } from "@/lib/server/memory-store";

const memory = new MemoryStore();

function hashSegments(texts: string[], kind: string) {
  return createHash("sha256").update(`${texts.join("|")}|${kind}`).digest("hex");
}

function errorResponse(code: ErrorCode, extra?: Record<string, unknown>) {
  return jsonError(ERROR_HTTP[code], code, ERROR_MESSAGE[code], extra);
}

export function createAnalyzeHandler(opts: { provider: AIProvider; store?: CounterStore }) {
  const store = opts.store ?? memory;
  return async function handler(request: Request): Promise<Response> {
    const raw = await request.text();
    if (raw.length > 300_000) return errorResponse("INPUT_TOO_LARGE");
    let body: unknown;
    try {
      body = JSON.parse(raw);
    } catch {
      return errorResponse("VALIDATION_ERROR");
    }
    const parsed = AnalyzeRequestSchema.safeParse(body);
    if (!parsed.success) return errorResponse("VALIDATION_ERROR");
    const env = getEnv();
    if (env.DEMO_ACCESS_CODE) {
      const given = request.headers.get("x-access-code") ?? "";
      const a = Buffer.from(given);
      const b = Buffer.from(env.DEMO_ACCESS_CODE);
      if (a.length !== b.length || !timingSafeEqual(a, b)) return errorResponse("ACCESS_CODE_REQUIRED");
    }
    const contentHash = hashSegments(
      parsed.data.document.segments.map((s) => s.text),
      parsed.data.document.kind,
    );
    const live = opts.provider.mode === "live";
    if (live && env.NODE_ENV === "production" && (!env.UPSTASH_REDIS_REST_URL || !env.HASH_SALT)) {
      return errorResponse("AI_UNAVAILABLE");
    }
    let reservation = 0;
    let lockKey = "";
    if (live) {
      const clientId = request.headers.get("x-client-id") ?? "anon";
      const ip = (request.headers.get("x-forwarded-for") ?? "0").split(",")[0]?.trim() ?? "0";
      const hashIp = createHash("sha256").update(`${env.HASH_SALT}${ip}`).digest("hex");
      const limited = await checkRateLimit(store, "analyze", clientId, hashIp);
      if (!limited.ok) return errorResponse("RATE_LIMITED", { retryAfterSec: limited.retryAfterSec });
      lockKey = `pointar:lock:${clientId}:${contentHash}:${parsed.data.level}`;
      const locked = await store.setIfAbsent(lockKey, 300);
      if (!locked) return errorResponse("DUPLICATE_REQUEST");
      const guard = new BudgetGuard(store, {
        totalMicro: idrToMicro(env.BUDGET_TOTAL_IDR, env.USD_IDR_RATE),
        dailyMicro: idrToMicro(env.BUDGET_DAILY_IDR, env.USD_IDR_RATE),
      });
      const reserved = await guard.reserve(worstAnalyzeMicroUsd());
      if (!reserved.ok) {
        await store.del(lockKey);
        return errorResponse("BUDGET_EXCEEDED");
      }
      reservation = reserved.reservationMicroUsd;
    }
    const encoder = new TextEncoder();
    const stream = new ReadableStream<Uint8Array>({
      async start(controller) {
        const send = (value: unknown) => controller.enqueue(encoder.encode(`${JSON.stringify(value)}\n`));
        try {
          send({ type: "accepted" });
          const out = await opts.provider.analyze(
            { document: parsed.data.document, level: parsed.data.level, sampleId: parsed.data.sampleId },
            { signal: request.signal, onProgress: (receivedChars) => send({ type: "progress", receivedChars }) },
          );
          const data = validateReferences(out.data, parsed.data.document.segments.map((s) => s.id));
          send({
            type: "result",
            data,
            meta: {
              mode: opts.provider.mode,
              inputTokens: out.usage.inputTokens,
              outputTokens: out.usage.outputTokens,
              costIdr: toIdr(costMicroUsd(out.usage), env.USD_IDR_RATE),
            },
          });
          if (live) {
            const guard = new BudgetGuard(store, {
              totalMicro: idrToMicro(env.BUDGET_TOTAL_IDR, env.USD_IDR_RATE),
              dailyMicro: idrToMicro(env.BUDGET_DAILY_IDR, env.USD_IDR_RATE),
            });
            await guard.settle(reservation, costMicroUsd(out.usage));
          }
        } catch (err) {
          const code: ErrorCode =
            err instanceof DemoSampleOnlyError
              ? "DEMO_SAMPLE_ONLY"
              : err instanceof AiTimeout
                ? "AI_TIMEOUT"
                : err instanceof AiUnavailable
                  ? "AI_UNAVAILABLE"
                  : err instanceof BadAiResponse
                    ? "AI_BAD_RESPONSE"
                    : "AI_UNAVAILABLE";
          console.error("analyze", code);
          send({ type: "error", error: { code, message: ERROR_MESSAGE[code] } });
          if (live && err instanceof BadAiResponse) {
            const guard = new BudgetGuard(store, {
              totalMicro: idrToMicro(env.BUDGET_TOTAL_IDR, env.USD_IDR_RATE),
              dailyMicro: idrToMicro(env.BUDGET_DAILY_IDR, env.USD_IDR_RATE),
            });
            await guard.settle(reservation, 0);
          }
        } finally {
          if (lockKey) await store.del(lockKey);
          controller.close();
        }
      },
    });
    return ndjsonResponse(stream);
  };
}
