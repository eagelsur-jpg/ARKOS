import { ExecutionPlan } from "@arkos/brain";
import { ValidationResult } from "./ValidationResult";

export class Validator {
  validate(plan: ExecutionPlan): ValidationResult {
    const errors: string[] = [];
    const warnings: string[] = [];

    if (!plan.id) {
      errors.push("ExecutionPlan is missing an id.");
    }

    if (!plan.goal) {
      errors.push("ExecutionPlan is missing a goal.");
    }

    if (!plan.tasks || plan.tasks.length === 0) {
      errors.push("ExecutionPlan contains no tasks.");
    }

    if (!plan.status) {
      errors.push("ExecutionPlan is missing a status.");
    }

    if (plan.tasks.length > 100) {
      warnings.push("ExecutionPlan contains a large number of tasks.");
    }

    return {
      valid: errors.length === 0,
      errors,
      warnings,
    };
  }
}
