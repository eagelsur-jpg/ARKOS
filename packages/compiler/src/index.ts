import { spawnSync } from "node:child_process";

export interface CompileResult {
  success: boolean;
  exitCode: number;
  stdout: string;
  stderr: string;
}

export class Compiler {
  compile(): CompileResult {
    const result = spawnSync(
      "npx",
      ["tsc", "--noEmit"],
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
