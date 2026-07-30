export interface MemoryEntry<T = unknown> {
  value: T;
  expiresAt?: number;
}

export class MemoryTTL {
  private readonly entries = new Map<string, MemoryEntry>();

  set<T>(key: string, value: T, ttlMs?: number): void {
    this.entries.set(key, {
      value,
      expiresAt: ttlMs ? Date.now() + ttlMs : undefined,
    });
  }

  get<T>(key: string): T | undefined {
    const entry = this.entries.get(key);
    if (!entry) return undefined;

    if (entry.expiresAt && Date.now() > entry.expiresAt) {
      this.entries.delete(key);
      return undefined;
    }

    return entry.value as T;
  }

  delete(key: string): void {
    this.entries.delete(key);
  }

  clear(): void {
    this.entries.clear();
  }
}

export const memoryTTL = new MemoryTTL();
