export interface CounterStore {
  incrBy(key: string, amount: number, ttlSeconds?: number): Promise<number>;
  get(key: string): Promise<number>;
  setIfAbsent(key: string, ttlSeconds: number): Promise<boolean>;
  del(key: string): Promise<void>;
}
