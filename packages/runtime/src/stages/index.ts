import type { ExecutionContext } from "../index.js";
import type { PipelineStage } from "../pipeline/index.js";

export class CompileStage implements PipelineStage {
  readonly name = "compile";
  execute(context: ExecutionContext): void {
    context.memory.set("stage.compile", "completed");
  }
}

export class LintStage implements PipelineStage {
  readonly name = "lint";
  execute(context: ExecutionContext): void {
    context.memory.set("stage.lint", "completed");
  }
}

export class TestStage implements PipelineStage {
  readonly name = "tests";
  execute(context: ExecutionContext): void {
    context.memory.set("stage.tests", "completed");
  }
}

export const defaultStages = [
  new CompileStage(),
  new LintStage(),
  new TestStage(),
];
