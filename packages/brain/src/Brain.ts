import { Knowledge } from "@arkos/knowledge";
import { RepositoryObserver } from "../../world-model/src";
import { createPlan } from "./planner";
import { understand } from "./understand";
import { reason } from "./reason";
import { createPlanningContext } from "./planner-v2";
import { ArkosPlanner } from "../../planner/src";
import type { BrainEngine, BrainGoal, BrainResult } from "./contracts";

export class Brain implements BrainEngine {
  private readonly knowledge = new Knowledge();
  private readonly observer = new RepositoryObserver();
  private readonly planner = new ArkosPlanner();

  async reason(input: BrainGoal): Promise<BrainResult> {
    const world = await this.observer.observe(process.cwd());
    const understanding = understand(world);
    const reasoning = reason(
      {
        intent: input.goal,
        context: input.context
      },
      understanding
    );

    const planning = createPlanningContext(
      {
        intent: input.goal,
        context: input.context
      },
      understanding,
      reasoning
    );

    this.planner.createPlan({
      goal: input.goal,
      strategy: reasoning.strategy,
      world,
      understanding,
      reasoning
    });

    return {
      plan: createPlan(
        {
          intent: input.goal,
          context: {
            ...input.context,
            world,
            understanding,
            reasoning
          },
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
