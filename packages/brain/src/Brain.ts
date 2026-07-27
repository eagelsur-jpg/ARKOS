import { Knowledge } from "@arkos/knowledge";
import { createPlan } from "./planner";
import { BrainRequest } from "./types";
import { ExecutionPlan } from "./plan";

export class Brain {
  private readonly knowledge = new Knowledge();

  think(request: BrainRequest): ExecutionPlan {
    return createPlan(request, this.knowledge);
  }
}
