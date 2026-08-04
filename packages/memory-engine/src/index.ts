export interface MemoryEntry {
  key: string;
  value: unknown;
  createdAt: Date;
}

export class ArkosMemory {
  private readonly store = new Map<string, MemoryEntry>();

  remember(key: string, value: unknown) {
    this.store.set(key, {
      key,
      value,
      createdAt: new Date()
    });
  }

  recall(key: string) {
    return this.store.get(key);
  }

  forget(key: string) {
    this.store.delete(key);
  }
}
