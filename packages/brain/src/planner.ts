import { randomUUID } from "crypto";
import { BrainRequest } from "./types";
import { ActionType, ExecutionPlan } from "./plan";

export function createPlan(request: BrainRequest): ExecutionPlan {
  return {
    id: randomUUID(),
    goal: request.intent,
    metadata: {
      createdAt: new Date(),
      version: 1,
    },
    status: "ready",
    tasks: [
      {
        id: randomUUID(),
        type: ActionType.CREATE_DIRECTORY,
        payload: {
          path: "packages/payment",
        },
        dependsOn: [],
        status: "pending",
      },
      {
        id: randomUUID(),
        type: ActionType.GENERATE_FILE,
        payload: {
          template: "service",
          output: "packages/payment/index.ts",
        },
        dependsOn: [],
        status: "pending",
      },
      {
        id: randomUUID(),
        type: ActionType.REGISTER_EXPORT,
        payload: {
          target: "packages/index.ts",
        },
        dependsOn: [],
        status: "pending",
      },
      {
        id: randomUUID(),
        type: ActionType.VALIDATE,
        payload: {},
        dependsOn: [],
        status: "pending",
      }
    ]
  };
}
