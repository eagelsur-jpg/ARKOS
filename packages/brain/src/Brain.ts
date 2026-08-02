import { Knowledge } from "@arkos/knowledge";
import { createPlan } from "./planner";
import type { BrainEngine, BrainGoal, BrainResult } from "./contracts";

export class Brain implements BrainEngine {
  private readonly knowledge = new Knowledge();

  async reason(input: BrainGoal): Promise<BrainResult> {
    return {
      plan: createPlan(
        {
          intent: input.goal,
          context: input.context,
        },
        this.knowledge
      ),
      confidence: 1,
      reasoning: ["Intent parsed successfully."]
    };
  }

  async plan(input: BrainGoal): Promise<BrainResult> {
    return this.reason(input);
  }

  async reflect(result: BrainResult): Promise<BrainResult> {
    return result;
  }

  async validate(): Promise<boolean> {
    return true;
  }

  think(request: { intent: string; context?: Record<string, unknown> }) {
    return createPlan(request, this.knowledge);
  }
}
