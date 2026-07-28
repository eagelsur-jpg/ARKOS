import { spawnSync } from "node:child_process";

export interface FormatResult {
  success: boolean;
  exitCode: number;
  stdout: string;
  stderr: string;
}

export class Formatter {
  run(): FormatResult {
    const result = spawnSync(
      "npm",
      ["run", "format"],
      {
        encoding: "utf8"
      }
    );

    return {
      success: result.status === 0,
      exitCode: result.status ?? -1,
      stdout: result.stdout ?? "",
      stderr: result.stderr ?? ""
    };
  }
}
