import { ActionType } from "./action-types";

export type TaskStatus =
  | "pending"
  | "running"
  | "completed"
  | "failed";

export interface Task {
  id: string;
  type: ActionType;
  payload: Record<string, unknown>;
  dependsOn: string[];
  status: TaskStatus;
}
