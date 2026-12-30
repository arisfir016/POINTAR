import { z } from "zod";

const envSchema = z.object({
  NODE_ENV: z.enum(["development", "production", "test"]).default("development"),
  AI_PROVIDER: z.enum(["mock", "deepseek"]).default("mock"),
  DEEPSEEK_API_KEY: z.string().optional().default(""),
  DEEPSEEK_BASE_URL: z.string().default("https://api.deepseek.com"),
  DEEPSEEK_MODEL: z.string().default("deepseek-flash"),
  UPSTASH_REDIS_REST_URL: z.string().optional().default(""),
  UPSTASH_REDIS_REST_TOKEN: z.string().optional().default(""),
  BUDGET_TOTAL_IDR: z.coerce.number().default(40000),
  BUDGET_DAILY_IDR: z.coerce.number().default(5000),
  USD_IDR_RATE: z.coerce.number().default(19000),
  HASH_SALT: z.string().optional().default(""),
  DEMO_ACCESS_CODE: z.string().optional().default(""),
});

let cached: z.infer<typeof envSchema> | null = null;

export function getEnv() {
  if (!cached) cached = envSchema.parse(process.env);
  return cached;
}

export function resetEnvCache() {
  cached = null;
}
