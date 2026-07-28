import { spawnSync } from "node:child_process";

export interface TestResult {
  success: boolean;
  exitCode: number;
  stdout: string;
  stderr: string;
}

export class TestRunner {
  run(): TestResult {
    const result = spawnSync(
      "npm",
      ["test"],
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
