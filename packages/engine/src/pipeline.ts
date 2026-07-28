import { ArkosEngine } from "./engine";
import { EngineResult } from "./result";

export class EnginePipeline {
  private readonly engine = new ArkosEngine();

  async run(request: string): Promise<EngineResult> {
    return this.engine.execute(request);
  }
}
