import { Task } from "./task";

export type PlanStatus =
  | "draft"
  | "ready"
  | "running"
  | "completed"
  | "failed";

export interface ExecutionPlan {
  id: string;

  goal: string;

  resource: string;

  name: string;

  metadata: {
    createdAt: Date;
    version: number;
    knowledgeEnabled: boolean;
  };

  tasks: Task[];

  status: PlanStatus;
}
