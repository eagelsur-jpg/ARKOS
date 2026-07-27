import { ExecutionPlan } from "@arkos/brain";

export class Generator {
  execute(plan: ExecutionPlan): void {
    console.log("Executing plan:", plan.id);
  }
}
