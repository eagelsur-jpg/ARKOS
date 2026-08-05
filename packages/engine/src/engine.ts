import { Brain } from "@arkos/brain";

export class ArkosEngine {
  private readonly brain = new Brain();

  async run(goal: string) {
    return await this.brain.reason({
      goal,
      context: {}
    });
  }
}
