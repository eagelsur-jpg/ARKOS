export class MemorySearch<T = unknown> {
  constructor(private readonly entries: Map<string, T>) {}

  keys(): string[] {
    return [...this.entries.keys()];
  }

  has(key: string): boolean {
    return this.entries.has(key);
  }

  find(pattern: string | RegExp): string[] {
    const regex =
      typeof pattern === "string"
        ? new RegExp(pattern, "i")
        : pattern;

    return [...this.entries.keys()].filter((key) => regex.test(key));
  }

  values(): T[] {
    return [...this.entries.values()];
  }

  entriesList(): Array<[string, T]> {
    return [...this.entries.entries()];
  }
}
