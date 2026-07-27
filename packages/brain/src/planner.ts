import { randomUUID } from "crypto";
import { BrainRequest } from "./types";
import { ActionType, ExecutionPlan } from "./plan";
import { parseIntent } from "./intent";

export function createPlan(request: BrainRequest): ExecutionPlan {
  const intent = parseIntent(request.intent);

  const basePath = `packages/${intent.resource}s/${intent.name}`;

  return {
    id: randomUUID(),
    goal: request.intent,
    metadata: {
      createdAt: new Date(),
      version: 2,
    },
    status: "ready",
    tasks: [
      {
        id: randomUUID(),
        type: ActionType.CREATE_DIRECTORY,
        payload: {
          path: basePath,
        },
        dependsOn: [],
        status: "pending",
      },
      {
        id: randomUUID(),
        type: ActionType.GENERATE_FILE,
        payload: {
          template: intent.resource,
          output: `${basePath}/index.ts`,
        },
        dependsOn: [],
        status: "pending",
      },
      {
        id: randomUUID(),
        type: ActionType.REGISTER_EXPORT,
        payload: {
          target: `packages/${intent.resource}s/index.ts`,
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
