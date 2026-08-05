import fs from "node:fs";
import { ActionType } from "./plan";
import type { ExecutionPlan, Task } from "./plan";
import type { ExecutionResult } from "@arkos/executor";

export interface ValidationResult {
  valid: boolean;
  missingFiles: string[];
  failedActions: string[];
  invalidOutputs: string[];
}

function expectedPath(task: Task): string | undefined {
  switch (task.type) {
    case ActionType.GENERATE_FILE:
    case ActionType.UPDATE_FILE:
      return typeof task.payload.output === "string" ? task.payload.output : undefined;
    case ActionType.REGISTER_EXPORT:
      return typeof task.payload.target === "string" ? task.payload.target : undefined;
    case ActionType.CREATE_DIRECTORY:
      return typeof task.payload.path === "string" ? task.payload.path : undefined;
    default:
      return undefined;
  }
}

function producesFile(task: Task): boolean {
  return task.type === ActionType.GENERATE_FILE || task.type === ActionType.UPDATE_FILE;
}

export function validateExecution(
  plan: ExecutionPlan,
  execution: ExecutionResult
): ValidationResult {
  const missingFiles: string[] = [];
  const failedActions: string[] = [];
  const invalidOutputs: string[] = [];

  if (!execution.success) {
    failedActions.push(`Execution reported failure: ${execution.message}`);
  }

  for (const task of plan.tasks) {
    if (task.status === "failed") {
      failedActions.push(`Task ${task.id} (${task.type}) failed.`);
    }

    const path = expectedPath(task);

    if (!path) continue;

    if (!fs.existsSync(path)) {
      missingFiles.push(path);
      continue;
    }

    if (producesFile(task) && task.status === "completed") {
      const size = fs.statSync(path).size;

      if (size === 0) {
        invalidOutputs.push(path);
      } else if (path.endsWith(".ts")) {
        const content = fs.readFileSync(path, "utf8");
        const opens = (content.match(/{/g) ?? []).length;
        const closes = (content.match(/}/g) ?? []).length;

        if (opens !== closes) {
          invalidOutputs.push(path);
        }
      }
    }
  }

  return {
    valid: missingFiles.length === 0 && failedActions.length === 0 && invalidOutputs.length === 0,
    missingFiles,
    failedActions,
    invalidOutputs
  };
}
