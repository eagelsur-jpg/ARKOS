import fs from "node:fs";
import path from "node:path";
import type { LearningReport } from "@arkos/learning";

const MEMORY_FILE = path.resolve(process.cwd(), ".arkos-memory.json");

interface MemorySnapshot {
  lessons: LearningReport[];
}

function readSnapshot(): MemorySnapshot {
  if (!fs.existsSync(MEMORY_FILE)) {
    return { lessons: [] };
  }

  try {
    const parsed = JSON.parse(fs.readFileSync(MEMORY_FILE, "utf8")) as MemorySnapshot;

    return { lessons: Array.isArray(parsed.lessons) ? parsed.lessons : [] };
  } catch {
    return { lessons: [] };
  }
}

export function loadPreviousLessons(): LearningReport[] {
  return readSnapshot().lessons;
}

export function storeLearningReport(report: LearningReport): void {
  const snapshot = readSnapshot();

  snapshot.lessons.push(report);

  fs.writeFileSync(MEMORY_FILE, JSON.stringify(snapshot, null, 2), "utf8");
}
