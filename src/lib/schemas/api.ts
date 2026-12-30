import { z } from "zod";
import { DocumentPayloadSchema, EducationLevelSchema } from "@/lib/schemas/document";
import { AnalysisResultSchema } from "@/lib/schemas/analysis";

export const ERROR_CODES = [
  "VALIDATION_ERROR",
  "ACCESS_CODE_REQUIRED",
  "BUDGET_EXCEEDED",
  "DUPLICATE_REQUEST",
  "INPUT_TOO_LARGE",
  "DEMO_SAMPLE_ONLY",
  "RATE_LIMITED",
  "AI_BAD_RESPONSE",
  "AI_UNAVAILABLE",
  "AI_TIMEOUT",
  "NETWORK",
] as const;

export const ErrorCodeSchema = z.enum(ERROR_CODES);
export type ErrorCode = z.infer<typeof ErrorCodeSchema>;

export const AnalyzeRequestSchema = z.object({
  document: DocumentPayloadSchema,
  level: EducationLevelSchema,
  contentHash: z.string(),
  sampleId: z.string().optional(),
});

export type AnalyzeRequest = z.infer<typeof AnalyzeRequestSchema>;

export const StreamEventSchema = z.discriminatedUnion("type", [
  z.object({ type: z.literal("accepted") }),
  z.object({ type: z.literal("progress"), receivedChars: z.number() }),
  z.object({
    type: z.literal("result"),
    data: AnalysisResultSchema,
    meta: z.object({
      mode: z.enum(["demo", "live"]),
      inputTokens: z.number(),
      outputTokens: z.number(),
      costIdr: z.number(),
    }),
  }),
  z.object({
    type: z.literal("error"),
    error: z.object({
      code: ErrorCodeSchema,
      message: z.string(),
      retryAfterSec: z.number().optional(),
    }),
  }),
]);

export type StreamEvent = z.infer<typeof StreamEventSchema>;

export const ERROR_HTTP: Record<ErrorCode, number> = {
  VALIDATION_ERROR: 400,
  ACCESS_CODE_REQUIRED: 401,
  BUDGET_EXCEEDED: 402,
  DUPLICATE_REQUEST: 409,
  INPUT_TOO_LARGE: 413,
  DEMO_SAMPLE_ONLY: 422,
  RATE_LIMITED: 429,
  AI_BAD_RESPONSE: 502,
  AI_UNAVAILABLE: 503,
  AI_TIMEOUT: 504,
  NETWORK: 503,
};

export const ERROR_MESSAGE: Record<ErrorCode, string> = {
  VALIDATION_ERROR: "Data yang dikirim tidak lengkap atau tidak sesuai.",
  ACCESS_CODE_REQUIRED: "Masukkan kode akses demo.",
  BUDGET_EXCEEDED: "Batas pemakaian hari ini tercapai. Coba lagi besok.",
  DUPLICATE_REQUEST: "Analisis yang sama sedang berjalan.",
  INPUT_TOO_LARGE: "Teks terlalu panjang. Pilih bagian yang lebih sedikit.",
  DEMO_SAMPLE_ONLY: "Mode demo hanya menganalisis contoh yang disediakan.",
  RATE_LIMITED: "Batas pemakaian tercapai.",
  AI_BAD_RESPONSE: "Hasil AI tidak bisa dipakai. Coba lagi atau pilih bagian lebih sedikit.",
  AI_UNAVAILABLE: "Layanan AI sedang tidak tersedia.",
  AI_TIMEOUT: "Analisis terlalu lama. Coba lagi.",
  NETWORK: "Koneksi terputus sebelum hasil selesai.",
};
