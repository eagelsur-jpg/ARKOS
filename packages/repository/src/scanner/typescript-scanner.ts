import fs from "node:fs";
import path from "node:path";

export class TypeScriptScanner {

  private readonly ignoredDirectories = new Set([
    "node_modules",
    ".git",
    ".next",
    "dist",
    "build",
    "coverage",
    ".turbo",
    ".cache",
    ".idea",
    ".vscode"
  ]);

  scan(root: string): string[] {

    const files: string[] = [];

    this.walk(root, files);

    return files.sort();

  }

  private walk(directory: string, files: string[]): void {

    if (!fs.existsSync(directory)) {
      return;
    }

    for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {

      if (entry.isDirectory()) {

        if (this.ignoredDirectories.has(entry.name)) {
          continue;
        }

        this.walk(path.join(directory, entry.name), files);
        continue;

      }

      const fullPath = path.join(directory, entry.name);

      if (
        entry.isFile() &&
        fullPath.endsWith(".ts") &&
        !fullPath.endsWith(".d.ts")
      ) {
        files.push(fullPath);
      }

    }

  }

}
