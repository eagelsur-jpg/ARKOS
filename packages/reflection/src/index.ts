export interface ReflectionReport {
  executionSuccess: boolean;
  validationSuccess: boolean;
  tasksCompleted: number;
  tasksFailed: number;
  generatedFiles: string[];
  createdFiles: string[];
  modifiedFiles: string[];
  skippedFiles: string[];
  failedFiles: string[];
  executionTime: number;
  confidenceScore: number;
  improvementSuggestions: string[];
}

interface ReflectableTask {
  type: string;
  status: string;
  payload: Record<string, unknown>;
}

interface ReflectablePlan {
  tasks: ReflectableTask[];
}

interface ReflectableExecution {
  success: boolean;
  message: string;
  createdFiles: string[];
  modifiedFiles: string[];
  skippedFiles: string[];
  failedFiles: string[];
}

interface ReflectableValidation {
  valid: boolean;
  missingFiles: string[];
  failedActions: string[];
  invalidOutputs: string[];
}

export interface ReflectionInput {
  plan: ReflectablePlan;
  execution: ReflectableExecution;
  validation: ReflectableValidation;
  executionTime: number;
}

function outputPathOf(task: ReflectableTask): string | undefined {
  const output = task.payload.output;

  return typeof output === "string" ? output : undefined;
}

export class ArkosReflection {
  analyze(input: ReflectionInput): ReflectionReport {
    const tasksCompleted = input.plan.tasks.filter(task => task.status === "completed").length;
    const tasksFailed = input.plan.tasks.filter(task => task.status === "failed").length;
    const totalTasks = tasksCompleted + tasksFailed;

    const generatedFiles = input.plan.tasks
      .filter(task => task.type === "GENERATE_FILE" && task.status === "completed")
      .map(outputPathOf)
      .filter((value): value is string => Boolean(value));

    const completionRatio = totalTasks > 0 ? tasksCompleted / totalTasks : 1;
    const outcomeFactor = input.validation.valid && input.execution.success ? 1 : 0.5;
    const confidenceScore = Math.round(completionRatio * outcomeFactor * 100) / 100;

    const improvementSuggestions: string[] = [];

    if (tasksFailed > 0) {
      improvementSuggestions.push(`Investigate ${tasksFailed} failed task(s) before retrying this goal.`);
    }

    if (input.validation.missingFiles.length > 0) {
      improvementSuggestions.push(`Ensure these files are generated: ${input.validation.missingFiles.join(", ")}.`);
    }

    if (input.validation.invalidOutputs.length > 0) {
      improvementSuggestions.push(`Fix empty or invalid outputs: ${input.validation.invalidOutputs.join(", ")}.`);
    }

    if (improvementSuggestions.length === 0) {
      improvementSuggestions.push("No improvements needed; execution and validation completed cleanly.");
    }

    return {
      executionSuccess: input.execution.success,
      validationSuccess: input.validation.valid,
      tasksCompleted,
      tasksFailed,
      generatedFiles,
      createdFiles: input.execution.createdFiles,
      modifiedFiles: input.execution.modifiedFiles,
      skippedFiles: input.execution.skippedFiles,
      failedFiles: input.execution.failedFiles,
      executionTime: input.executionTime,
      confidenceScore,
      improvementSuggestions
    };
  }
}
