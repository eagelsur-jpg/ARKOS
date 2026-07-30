export interface AgentMemory {
  remember(key: string, value: unknown): void;
  recall<T = unknown>(key: string): T | undefined;
  forget(key: string): void;
  clear(): void;
}

export class InMemoryAgentMemory implements AgentMemory {
  private readonly store = new Map<string, unknown>();

  remember(key: string, value: unknown): void {
    this.store.set(key, value);
  }

  recall<T = unknown>(key: string): T | undefined {
    return this.store.get(key) as T | undefined;
  }

  forget(key: string): void {
    this.store.delete(key);
  }

  clear(): void {
    this.store.clear();
  }
}

export const createAgentMemory = (): AgentMemory =>
  new InMemoryAgentMemory();
