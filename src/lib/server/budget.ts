import type { CounterStore } from "@/lib/server/store";

function wibDate(d = new Date()): string {
  return new Date(d.getTime() + 7 * 3600 * 1000).toISOString().slice(0, 10);
}

export class BudgetGuard {
  constructor(
    private store: CounterStore,
    private limits: { totalMicro: number; dailyMicro: number },
  ) {}

  async reserve(worstMicroUsd: number): Promise<{ ok: true; reservationMicroUsd: number } | { ok: false }> {
    let total: number;
    let day: number;
    try {
      total = await this.store.incrBy("pointar:budget:total", worstMicroUsd);
      day = await this.store.incrBy(`pointar:budget:day:${wibDate()}`, worstMicroUsd, 48 * 3600);
    } catch {
      return { ok: false };
    }
    if (total > this.limits.totalMicro || day > this.limits.dailyMicro) {
      await this.store.incrBy("pointar:budget:total", -worstMicroUsd);
      await this.store.incrBy(`pointar:budget:day:${wibDate()}`, -worstMicroUsd, 48 * 3600);
      return { ok: false };
    }
    return { ok: true, reservationMicroUsd: worstMicroUsd };
  }

  async settle(reservationMicroUsd: number, actualMicroUsd: number): Promise<void> {
    const delta = actualMicroUsd - reservationMicroUsd;
    if (delta === 0) return;
    await this.store.incrBy("pointar:budget:total", delta);
    await this.store.incrBy(`pointar:budget:day:${wibDate()}`, delta, 48 * 3600);
  }
}

export function idrToMicro(idr: number, usdIdr: number): number {
  return Math.round((idr / usdIdr) * 1_000_000);
}
