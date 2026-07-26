import { BrainContract } from "./contracts";
import { BrainRequest, ExecutionPlan } from "./types";
import { createPlan } from "./planner";

export class Brain implements BrainContract {
  think(request: BrainRequest): ExecutionPlan {
    return createPlan(request);
  }
}
