export interface ExecutionResult {
  success: boolean;
  message: string;
}

export class ArkosExecutor {
  async execute(plan: unknown): Promise<ExecutionResult> {
    return {
      success: true,
      message: "Execution completed."
    };
  }
}
