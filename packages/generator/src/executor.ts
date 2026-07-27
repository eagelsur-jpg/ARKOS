import { ExecutionPlan } from "@arkos/brain";
import { ActionRegistry } from "./registry";

export function executePlan(plan: ExecutionPlan): void {
  for (const task of plan.tasks) {
    const action = ActionRegistry.get(task.type);

    if (!action) {
      console.warn("Unknown action:", task.type);
      continue;
    }

    action(task.payload);
  }
}
