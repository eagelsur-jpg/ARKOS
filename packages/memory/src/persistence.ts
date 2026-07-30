import { JsonMemoryStore } from "./storage/index.js";
import { memory } from "./index.js";

export async function saveMemory(file: string): Promise<void> {
  const store = new JsonMemoryStore(file);
  await store.save([...((memory as any).store ?? new Map()).entries()]);
}

export async function loadMemory(file: string): Promise<void> {
  const store = new JsonMemoryStore(file);
  const data = await store.load<[string, unknown][]>();

  if (!data) return;

  for (const [key, value] of data) {
    memory.set(key, value);
  }
}