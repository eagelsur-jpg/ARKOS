import { BrainContract } from "./contracts";
import { BrainRequest } from "./types";
import { ExecutionPlan } from "./plan";
import { createPlan } from "./planner";

export class Brain implements BrainContract {
  think(request: BrainRequest): ExecutionPlan {
    return createPlan(request);
  }
}
