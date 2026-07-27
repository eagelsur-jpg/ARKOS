import { ExecutionPlan } from "@arkos/brain";
import { ActionRegistry } from "./registry";

export function executePlan(plan: ExecutionPlan): void {
  if (!plan.tasks.length) {
    throw new Error("ExecutionPlan contains no tasks.");
  }

  for (const task of plan.tasks) {
    const action = ActionRegistry.get(task.type);

    if (!action) {
      throw new Error(`Unknown action: ${task.type}`);
    }

    action(task.payload);
  }

  console.log("✅ ExecutionPlan completed.");
}
