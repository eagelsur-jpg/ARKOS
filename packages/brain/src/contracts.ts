import { BrainRequest } from "./types";
import { ExecutionPlan } from "./plan";

export interface BrainContract {
  think(request: BrainRequest): ExecutionPlan;
}
