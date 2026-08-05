import type { ExecutionResult } from "@arkos/executor";
import type { ReflectionReport } from "@arkos/reflection";
import type { LearningReport } from "@arkos/learning";
import type { ValidationResult } from "./validate";

export interface BrainGoal {
  goal: string;
  context?: Record<string, unknown>;
}

export interface BrainResult {
  plan: unknown;
  confidence: number;
  reasoning: string[];
  execution?: ExecutionResult;
  validation?: ValidationResult;
  reflection?: ReflectionReport;
  learning?: LearningReport;
  previousLessons?: LearningReport[];
}

export interface BrainEngine {
  reason(input: BrainGoal): Promise<BrainResult>;
  plan(input: BrainGoal): Promise<BrainResult>;
  reflect(result: BrainResult): Promise<BrainResult>;
  validate(result: BrainResult): Promise<boolean>;
}
