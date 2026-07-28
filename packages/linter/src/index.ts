import { spawnSync } from "node:child_process";

export interface LintResult {
  success: boolean;
  exitCode: number;
  stdout: string;
  stderr: string;
}

export class Linter {
  run(): LintResult {
    const result = spawnSync(
      "npm",
      ["run", "lint"],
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
