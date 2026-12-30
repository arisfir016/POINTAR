import "server-only";
import { DeepSeekProvider } from "@/lib/ai/deepseek-provider";
import { MockProvider } from "@/lib/ai/mock-provider";
import type { AIProvider } from "@/lib/ai/provider";
import { getEnv } from "@/lib/server/env";

export function createProvider(): AIProvider {
  const env = getEnv();
  if (env.AI_PROVIDER === "deepseek" && env.DEEPSEEK_API_KEY) return new DeepSeekProvider();
  if (env.AI_PROVIDER === "deepseek" && !env.DEEPSEEK_API_KEY) {
    console.warn("AI_PROVIDER=deepseek tanpa DEEPSEEK_API_KEY; memakai mock.");
  }
  return new MockProvider();
}
