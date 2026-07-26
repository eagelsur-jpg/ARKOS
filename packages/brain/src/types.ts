export interface BrainRequest {
  intent: string;
  context?: Record<string, unknown>;
}

export interface PlanStep {
  id: string;
  description: string;
}

export interface ExecutionPlan {
  id: string;
  goal: string;
  steps: PlanStep[];
}
