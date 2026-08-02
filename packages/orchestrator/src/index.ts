import { ExecutionPlan } from "@arkos/brain";
import { executePlan } from "@arkos/generator";

export class Orchestrator {
  async execute(plan: ExecutionPlan): Promise<void> {
    await executePlan(plan);
  }
}
