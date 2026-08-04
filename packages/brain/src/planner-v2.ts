import type { BrainRequest } from "./types";
import type { ProjectUnderstanding } from "./understand";
import type { ReasoningResult } from "./reason";

export interface PlanningContext {
  request: BrainRequest;
  understanding: ProjectUnderstanding;
  reasoning: ReasoningResult;
}

export function createPlanningContext(
  request: BrainRequest,
  understanding: ProjectUnderstanding,
  reasoning: ReasoningResult
): PlanningContext {
  return {
    request,
    understanding,
    reasoning
  };
}
