import { Brain } from "@arkos/brain";
import { executePlan } from "@arkos/generator";
import { TaskRunner } from "@arkos/task-runner";
import { Validator } from "@arkos/validator";

import { EngineResult } from "./result";

export class ArkosEngine {
  private readonly brain = new Brain();
  private readonly validator = new Validator();
  private readonly runner = new TaskRunner();

  async execute(request: string): Promise<EngineResult> {
    const startedAt = new Date();

    const plan = this.brain.think({
      intent: request,
    });

    const validation = this.validator.validate(plan);

    if (!validation.valid) {
      throw new Error(validation.errors.join("\n"));
    }

    await this.runner.execute({
      name: "ExecutionPlan",
      run: async () => {
        await executePlan(plan);
      },
    });

    const finishedAt = new Date();

    return {
      success: true,
      plan,
      generatedFiles: [
        `packages/services/${plan.name}`
      ],
      executedTasks: plan.tasks.length,
      startedAt,
      finishedAt,
      durationMs: finishedAt.getTime() - startedAt.getTime(),
    };
  }
}
