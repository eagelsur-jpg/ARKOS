import { ExecutionPlan } from "@arkos/brain";
import { executePlan } from "./executor";

export class Generator {
  execute(plan: ExecutionPlan): void {
    executePlan(plan);
  }
}
