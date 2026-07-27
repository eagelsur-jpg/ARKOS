import { Knowledge } from "@arkos/knowledge";
import { Planner } from "./planner";
import { Intent } from "./intent";
import { ExecutionPlan } from "./plan";

export class Brain {
  private readonly knowledge = new Knowledge();
  private readonly planner = new Planner();

  think(intent: Intent): ExecutionPlan {
    return this.planner.createPlan({
      intent,
      knowledge: this.knowledge,
    });
  }
}
