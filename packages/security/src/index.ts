import { spawnSync } from "node:child_process";

export interface SecurityResult {
  success: boolean;
  vulnerabilities: boolean;
  exitCode: number;
  stdout: string;
  stderr: string;
}

export class SecurityScanner {
  run(): SecurityResult {
    const result = spawnSync("npm", ["audit", "--audit-level=high"], {
      encoding: "utf8"
    });

    return {
      success: true,
      vulnerabilities: result.status !== 0,
      exitCode: result.status ?? 0,
      stdout: result.stdout ?? "",
      stderr: result.stderr ?? ""
    };
  }
}
