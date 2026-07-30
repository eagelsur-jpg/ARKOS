import { promises as fs } from "node:fs";
import { dirname } from "node:path";

export class FileMemoryStore {
  constructor(private readonly file: string) {}

  async load<T>(): Promise<T | null> {
    try {
      const data = await fs.readFile(this.file, "utf8");
      return JSON.parse(data) as T;
    } catch {
      return null;
    }
  }

  async save<T>(data: T): Promise<void> {
    await fs.mkdir(dirname(this.file), { recursive: true });
    await fs.writeFile(this.file, JSON.stringify(data, null, 2), "utf8");
  }
}