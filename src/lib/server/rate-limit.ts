import type { CounterStore } from "@/lib/server/store";

const LIMITS = {
  analyze: { client: 5, ip: 60 },
  evaluate: { client: 30, ip: 300 },
  rewrite: { client: 30, ip: 300 },
} as const;

export async function checkRateLimit(
  store: CounterStore,
  op: keyof typeof LIMITS,
  clientId: string,
  hashIp: string,
  now = new Date(),
): Promise<{ ok: true } | { ok: false; retryAfterSec: number }> {
  const hour = now.toISOString().slice(0, 13);
  const limits = LIMITS[op];
  const keys = [
    [`pointar:rl:${op}:c:${clientId}:${hour}`, limits.client],
    [`pointar:rl:${op}:ip:${hashIp}:${hour}`, limits.ip],
  ] as const;
  for (const [key, limit] of keys) {
    const n = await store.incrBy(key, 1, 3600);
    if (n > limit) {
      const retryAfterSec = 3600 - now.getUTCMinutes() * 60 - now.getUTCSeconds();
      return { ok: false, retryAfterSec: Math.max(1, retryAfterSec) };
    }
  }
  return { ok: true };
}
