import type { ExecutionContext } from "../index.js";

export interface PipelineStage {
  name: string;
  execute(context: ExecutionContext): Promise<void> | void;
}

export class RuntimePipeline {
  private readonly stages: PipelineStage[] = [];

  add(stage: PipelineStage): this {
    this.stages.push(stage);
    return this;
  }

  async run(context: ExecutionContext): Promise<void> {
    for (const stage of this.stages) {
      context.memory.set("pipeline.currentStage", stage.name);
      await stage.execute(context);
    }
  }

  list(): string[] {
    return this.stages.map((s) => s.name);
  }
}
