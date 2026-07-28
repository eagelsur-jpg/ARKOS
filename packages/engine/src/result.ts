import { ExecutionPlan } from "@arkos/brain";

export interface EngineResult {
  success: boolean;
  plan: ExecutionPlan;
  generatedFiles: readonly string[];
  executedTasks: number;
  startedAt: Date;
  finishedAt: Date;
  durationMs: number;
}
