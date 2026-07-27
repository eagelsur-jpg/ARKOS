import { ExecutionPlan } from "@arkos/brain";

export function executePlan(plan: ExecutionPlan): void {
  console.log("Execution started:", plan.goal);
}
