import { Compiler } from "@arkos/compiler";
import { Formatter } from "@arkos/formatter";
import { Git } from "@arkos/git";
import { Linter } from "@arkos/linter";
import { SecurityScanner } from "@arkos/security";
import { TestRunner } from "@arkos/test-runner";
import { RuntimePipeline } from "./pipeline/index.js";
import { defaultStages } from "./stages/index.js";
import { PluginManager } from "./plugin/index.js";

export interface ExecutionContext {
  id: string;
  startedAt: Date;
  metadata: Record<string, unknown>;
  memory: Map<string, unknown>;
}

export interface RuntimeReport {
  success: boolean;
  compile: boolean;
  lint: boolean;
  format: boolean;
  tests: boolean;
  security: boolean;
  git: boolean;
  durationMs: number;
  context: ExecutionContext;
}

export { RuntimePipeline } from "./pipeline/index.js";

export interface RuntimeHook {
  beforeRun?(context: ExecutionContext): Promise<void> | void;
  afterRun?(
    context: ExecutionContext,
    report: RuntimeReport,
  ): Promise<void> | void;
}

export class Runtime {
  private readonly hooks: RuntimeHook[] = [];

  use(hook: RuntimeHook): this {
    this.hooks.push(hook);
    return this;
  }

  async execute(
    metadata: Record<string, unknown> = {},
  ): Promise<RuntimeReport> {
    const started = Date.now();

    const plugins = new PluginManager();

    const pipeline = new RuntimePipeline();
    for (const stage of defaultStages) pipeline.add(stage);
    for (const stage of plugins.getStages()) pipeline.add(stage);
    for (const hook of plugins.getHooks()) this.use(hook);

    const context: ExecutionContext = {

      id: crypto.randomUUID(),
      startedAt: new Date(),
      metadata,
      memory: new Map(),
    };

    await plugins.setup(context);

    for (const hook of this.hooks) {
      await hook.beforeRun?.(context);
    }

    await pipeline.run(context);

    const compile = new Compiler().compile();
    const lint = new Linter().run();
    const format = new Formatter().run();
    const tests = new TestRunner().run();
    const security = new SecurityScanner().run();
    const git = new Git().status();

    const report: RuntimeReport = {
      success:
        compile.success &&
        lint.success &&
        format.success &&
        tests.success &&
        security.success &&
        git.success,
      compile: compile.success,
      lint: lint.success,
      format: format.success,
      tests: tests.success,
      security: security.success,
      git: git.success,
      durationMs: Date.now() - started,
      context,
    };

    for (const hook of this.hooks) {
      await hook.afterRun?.(context, report);
    }

    return report;
  }
}
