import type { ExecutionContext, RuntimeHook } from "../index.js";
import type { PipelineStage } from "../pipeline/index.js";

export interface RuntimePlugin {
  name: string;
  stages?: PipelineStage[];
  hooks?: RuntimeHook[];
  setup?(context: ExecutionContext): Promise<void> | void;
}

export class PluginManager {
  private readonly plugins: RuntimePlugin[] = [];

  register(plugin: RuntimePlugin): void {
    this.plugins.push(plugin);
  }

  getPlugins(): RuntimePlugin[] {
    return [...this.plugins];
  }

  getStages(): PipelineStage[] {
    return this.plugins.flatMap((p) => p.stages ?? []);
  }

  getHooks(): RuntimeHook[] {
    return this.plugins.flatMap((p) => p.hooks ?? []);
  }

  async setup(context: ExecutionContext): Promise<void> {
    for (const plugin of this.plugins) {
      await plugin.setup?.(context);
    }
  }
}
