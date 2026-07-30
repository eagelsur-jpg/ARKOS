import { memory } from "./index.js";

export const MemoryAPI = {
  set: memory.set.bind(memory),
  get: memory.get.bind(memory),
  has: memory.has.bind(memory),
  delete: memory.delete.bind(memory),
  clear: memory.clear.bind(memory),
};