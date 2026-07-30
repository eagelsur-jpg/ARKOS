export interface MemoryStore<T = unknown> {
  load(): Promise<T | null>;
  save(data: T): Promise<void>;
}