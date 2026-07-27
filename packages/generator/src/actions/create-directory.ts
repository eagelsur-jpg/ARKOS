import fs from "fs";
import path from "path";

export interface CreateDirectoryPayload {
  path: string;
}

export function createDirectory(payload: CreateDirectoryPayload): void {
  const target = path.resolve(process.cwd(), payload.path);

  if (!fs.existsSync(target)) {
    fs.mkdirSync(target, { recursive: true });
    console.log("✅ Directory created:", target);
  } else {
    console.log("ℹ️ Directory already exists:", target);
  }
}
