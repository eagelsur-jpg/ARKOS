type MemoryEvent = "set" | "delete" | "clear";

type MemoryListener = (event: MemoryEvent, key?: string) => void;

export class MemoryEvents {
  private readonly listeners = new Set<MemoryListener>();

  on(listener: MemoryListener): void {
    this.listeners.add(listener);
  }

  off(listener: MemoryListener): void {
    this.listeners.delete(listener);
  }

  emit(event: MemoryEvent, key?: string): void {
    for (const listener of this.listeners) {
      listener(event, key);
    }
  }
}

export const memoryEvents = new MemoryEvents();
