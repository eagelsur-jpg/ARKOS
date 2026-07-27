import { ExecutionPlan } from "@arkos/brain";
import { ValidationResult } from "./ValidationResult";

export class Validator {
  validate(plan: ExecutionPlan): ValidationResult {
    const errors: string[] = [];

    if (!plan.id) errors.push("Missing plan id.");
    if (!plan.goal) errors.push("Missing goal.");
    if (!plan.tasks.length) errors.push("Execution plan contains no tasks.");
    if (!plan.status) errors.push("Missing status.");

    return {
      valid: errors.length === 0,
      errors,
      warnings: [],
    };
  }
}
