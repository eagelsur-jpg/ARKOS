import { Knowledge } from "@arkos/knowledge";
import { RepositoryObserver } from "@arkos/world-model";
import { createPlan } from "./planner";
import { understand, ProjectUnderstanding } from "./understand";
import { reason } from "./reason";
import { createPlanningContext } from "./planner-v2";
import { ArkosPlanner } from "@arkos/planner";
import { ArkosExecutor } from "@arkos/executor";
import { ArkosReflection } from "@arkos/reflection";
import { ArkosLearning } from "@arkos/learning";
import { validateExecution } from "./validate";
import { loadPreviousLessons, storeLearningReport } from "./memory";
import type { BrainEngine, BrainGoal, BrainResult } from "./contracts";

export class Brain implements BrainEngine {
  private readonly knowledge = new Knowledge();
  private readonly observer = new RepositoryObserver();
  private readonly planner = new ArkosPlanner();
  private readonly executor = new ArkosExecutor();
  private readonly reflection = new ArkosReflection();
  private readonly learning = new ArkosLearning();

  async reason(input: BrainGoal): Promise<BrainResult> {
    const previousLessons = loadPreviousLessons();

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
      understanding,
      reasoning
    });

    const plan = createPlan(
      {
        intent: input.goal,
        context: {
          ...input.context,
          understanding,
          reasoning
        },
      },
      this.knowledge
    );

    const startedAt = Date.now();
    const execution = await this.executor.execute(plan);
    const validation = validateExecution(plan, execution);
    const executionTime = Date.now() - startedAt;

    const reflection = this.reflection.analyze({
      plan,
      execution,
      validation,
      executionTime
    });

    const learning = this.learning.learn(reflection);

    storeLearningReport(learning);

    return {
      plan,
      confidence: 1,
      reasoning: ["Intent parsed successfully."],
      execution,
      validation,
      reflection,
      learning,
      previousLessons
    };
  }

  async plan(input: BrainGoal): Promise<BrainResult> {
    return this.reason(input);
  }

  async reflect(result: BrainResult): Promise<BrainResult> {
    return result;
  }

  async validate(result: BrainResult): Promise<boolean> {
    return result.validation?.valid ?? true;
  }

  think(request: { intent: string; context?: Record<string, unknown> }) {
    return createPlan(request, this.knowledge);
  }

  async inspect(): Promise<ProjectUnderstanding> {
    const world = await this.observer.observe(process.cwd());
    return understand(world);
  }
}
