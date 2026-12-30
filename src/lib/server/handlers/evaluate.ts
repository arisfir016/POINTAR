import { createHash, timingSafeEqual } from "node:crypto";
import type { AIProvider } from "@/lib/ai/provider";
import { AiTimeout, AiUnavailable } from "@/lib/ai/deepseek-provider";
import { BadAiResponse } from "@/lib/ai/parse-response";
import { EvaluateRequestSchema } from "@/lib/schemas/evaluation";
import { ERROR_HTTP, ERROR_MESSAGE, type ErrorCode } from "@/lib/schemas/api";
import { scoreAnswer } from "@/lib/scoring/score-answer";
import { isCopiedFromSource } from "@/lib/scoring/overlap";
import { jsonError } from "@/lib/server/ndjson";
import { costMicroUsd, toIdr } from "@/lib/server/cost";
import { getEnv } from "@/lib/server/env";
import { checkRateLimit } from "@/lib/server/rate-limit";
import { BudgetGuard, idrToMicro } from "@/lib/server/budget";
import { MemoryStore } from "@/lib/server/memory-store";
import type { CounterStore } from "@/lib/server/store";

const memory = new MemoryStore();

function errorResponse(code: ErrorCode, extra?: Record<string, unknown>) {
  return jsonError(ERROR_HTTP[code], code, ERROR_MESSAGE[code], extra);
}

export function createEvaluateHandler(opts: { provider: AIProvider; store?: CounterStore }) {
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
    const parsed = EvaluateRequestSchema.safeParse(body);
    if (!parsed.success) return errorResponse("VALIDATION_ERROR");

    const env = getEnv();
    if (env.DEMO_ACCESS_CODE) {
      const given = request.headers.get("x-access-code") ?? "";
      const a = Buffer.from(given);
      const b = Buffer.from(env.DEMO_ACCESS_CODE);
      if (a.length !== b.length || !timingSafeEqual(a, b)) return errorResponse("ACCESS_CODE_REQUIRED");
    }

    const copied = isCopiedFromSource(parsed.data.answer, parsed.data.excerpts);
    const words = parsed.data.answer.trim().split(/\s+/).filter(Boolean);

    // Jawaban kurang dari lima kata: skor 0 lokal tanpa memanggil AI.
    if (words.length < 5) {
      return Response.json({
        ok: true,
        data: {
          keyPointResults: parsed.data.question.keyPoints.map((_, index) => ({
            index,
            status: "missing" as const,
            note: "Jawaban terlalu pendek.",
          })),
          accuracy: 0,
          clarity: 0,
          reasoning: 0,
          feedback: "Jawaban kurang dari lima kata.",
          improvement: "Tulis penjelasan singkat dengan bahasa sendiri.",
          followUpQuestion: null,
          score: 0,
          copiedFromSource: false,
          simulated: opts.provider.mode === "demo",
        },
        meta: { mode: opts.provider.mode, costIdr: 0 },
      });
    }

    const live = opts.provider.mode === "live";
    let reservation = 0;
    let lockKey = "";
    if (live) {
      const clientId = request.headers.get("x-client-id") ?? "anon";
      const ip = (request.headers.get("x-forwarded-for") ?? "0").split(",")[0]?.trim() ?? "0";
      const hashIp = createHash("sha256").update(`${env.HASH_SALT}${ip}`).digest("hex");
      const limited = await checkRateLimit(store, "evaluate", clientId, hashIp);
      if (!limited.ok) return errorResponse("RATE_LIMITED", { retryAfterSec: limited.retryAfterSec });
      const keyHash = createHash("sha256").update(parsed.data.answer).digest("hex").slice(0, 16);
      lockKey = `pointar:lock:evaluate:${clientId}:${parsed.data.question.id}:${keyHash}`;
      const locked = await store.setIfAbsent(lockKey, 60);
      if (!locked) return errorResponse("DUPLICATE_REQUEST");
      const guard = new BudgetGuard(store, {
        totalMicro: idrToMicro(env.BUDGET_TOTAL_IDR, env.USD_IDR_RATE),
        dailyMicro: idrToMicro(env.BUDGET_DAILY_IDR, env.USD_IDR_RATE),
      });
      const reserved = await guard.reserve(costMicroUsd({ inputTokens: 2_000, outputTokens: 700, cacheHitTokens: 0 }));
      if (!reserved.ok) {
        await store.del(lockKey);
        return errorResponse("BUDGET_EXCEEDED");
      }
      reservation = reserved.reservationMicroUsd;
    }

    try {
      const out = await opts.provider.evaluate(parsed.data, { signal: request.signal });
      const score = scoreAnswer(out.data, parsed.data.question.keyPoints.length, copied);
      if (live) {
        const guard = new BudgetGuard(store, {
          totalMicro: idrToMicro(env.BUDGET_TOTAL_IDR, env.USD_IDR_RATE),
          dailyMicro: idrToMicro(env.BUDGET_DAILY_IDR, env.USD_IDR_RATE),
        });
        await guard.settle(reservation, costMicroUsd(out.usage));
      }
      return Response.json({
        ok: true,
        data: {
          ...out.data,
          score,
          copiedFromSource: copied,
          simulated: opts.provider.mode === "demo",
        },
        meta: { mode: opts.provider.mode, costIdr: toIdr(costMicroUsd(out.usage), env.USD_IDR_RATE) },
      });
    } catch (err) {
      if (live) {
        try {
          const guard = new BudgetGuard(store, {
            totalMicro: idrToMicro(env.BUDGET_TOTAL_IDR, env.USD_IDR_RATE),
            dailyMicro: idrToMicro(env.BUDGET_DAILY_IDR, env.USD_IDR_RATE),
          });
          await guard.settle(reservation, 0);
        } catch {
          /* ignore */
        }
      }
      const code: ErrorCode =
        err instanceof AiTimeout
          ? "AI_TIMEOUT"
          : err instanceof BadAiResponse
            ? "AI_BAD_RESPONSE"
            : err instanceof AiUnavailable
              ? "AI_UNAVAILABLE"
              : "AI_UNAVAILABLE";
      console.error("evaluate", code);
      return errorResponse(code);
    } finally {
      if (lockKey) await store.del(lockKey);
    }
  };
}
