import { BrainRequest, ExecutionPlan } from "./types";

export function createPlan(request: BrainRequest): ExecutionPlan {
  return {
    id: "plan-001",
    goal: request.intent,
    steps: [
      {
        id: "step-1",
        description: "Planning is not implemented yet."
      }
    ]
  };
}
