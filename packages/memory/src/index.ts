export * from "./storage/index.js";
export * from "./api.js";
export * from "./persistence.js";
export * from "./events.js";

export interface MemoryEntry {
  id: string;
  key: string;
  value: unknown;
  createdAt: Date;
  updatedAt: Date;
}

export class MemoryEngine {
  readonly store = new Map<string, MemoryEntry>();

  set(key: string, value: unknown): void {
    const now = new Date();

    this.store.set(key, {
      id: crypto.randomUUID(),
      key,
      value,
      createdAt: now,
      updatedAt: now,
    });
  }

  get<T = unknown>(key: string): T | undefined {
    return this.store.get(key)?.value as T | undefined;
  }

  has(key: string): boolean {
    return this.store.has(key);
  }

  delete(key: string): boolean {
    return this.store.delete(key);
  }

  clear(): void {
    this.store.clear();
  }
}

export const memory = new MemoryEngine();export * from "./ttl/index.js";
export * from "./search/index.js";
export * from "./agent/index.js";
