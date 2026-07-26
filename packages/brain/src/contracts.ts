import { BrainRequest, ExecutionPlan } from "./types";

export interface BrainContract {
  think(request: BrainRequest): ExecutionPlan;
}
