export interface BrainGoal {
  goal: string;
  context?: Record<string, unknown>;
}

export interface BrainResult {
  plan: unknown;
  confidence: number;
  reasoning: string[];
}

export interface BrainEngine {
  reason(input: BrainGoal): Promise<BrainResult>;
  plan(input: BrainGoal): Promise<BrainResult>;
  reflect(result: BrainResult): Promise<BrainResult>;
  validate(result: BrainResult): Promise<boolean>;
}
