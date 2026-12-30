import type { CounterStore } from "@/lib/server/store";

type RedisLike = {
  incrby: (key: string, n: number) => Promise<number>;
  expire: (key: string, s: number) => Promise<number>;
  get: <T>(key: string) => Promise<T | null>;
  set: (key: string, value: string, opts: { nx: true; ex: number }) => Promise<string | null>;
  del: (key: string) => Promise<number>;
};

export class UpstashStore implements CounterStore {
  constructor(private redis: RedisLike) {}

  async incrBy(key: string, amount: number, ttlSeconds?: number): Promise<number> {
    const next = await this.redis.incrby(key, amount);
    if (ttlSeconds && next === amount) await this.redis.expire(key, ttlSeconds);
    return next;
  }

  async get(key: string): Promise<number> {
    const v = await this.redis.get<number | string>(key);
    return v == null ? 0 : Number(v);
  }

  async setIfAbsent(key: string, ttlSeconds: number): Promise<boolean> {
    const ok = await this.redis.set(key, "1", { nx: true, ex: ttlSeconds });
    return ok === "OK";
  }

  async del(key: string): Promise<void> {
    await this.redis.del(key);
  }
}
