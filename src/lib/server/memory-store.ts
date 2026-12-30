import type { CounterStore } from "@/lib/server/store";

type Entry = { value: number; expiresAt: number | null };

export class MemoryStore implements CounterStore {
  private map = new Map<string, Entry>();

  private read(key: string): Entry | undefined {
    const e = this.map.get(key);
    if (!e) return undefined;
    if (e.expiresAt !== null && e.expiresAt <= Date.now()) {
      this.map.delete(key);
      return undefined;
    }
    return e;
  }

  async incrBy(key: string, amount: number, ttlSeconds?: number): Promise<number> {
    const cur = this.read(key);
    if (!cur) {
      const expiresAt = ttlSeconds ? Date.now() + ttlSeconds * 1000 : null;
      this.map.set(key, { value: amount, expiresAt });
      return amount;
    }
    cur.value += amount;
    return cur.value;
  }

  async get(key: string): Promise<number> {
    return this.read(key)?.value ?? 0;
  }

  async setIfAbsent(key: string, ttlSeconds: number): Promise<boolean> {
    if (this.read(key)) return false;
    this.map.set(key, { value: 1, expiresAt: Date.now() + ttlSeconds * 1000 });
    return true;
  }

  async del(key: string): Promise<void> {
    this.map.delete(key);
  }
}
