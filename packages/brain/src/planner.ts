import { randomUUID } from "crypto";
import { BrainRequest } from "./types";
import { ActionType, ExecutionPlan } from "./plan";
import { parseIntent } from "./intent";
import { Knowledge } from "@arkos/knowledge";

function pluralizeResource(resource: string): string {
  return resource === "repository" ? "repositories" : `${resource}s`;
}

export function createPlan(
  request: BrainRequest,
  knowledge: Knowledge
): ExecutionPlan {
  const intent = parseIntent(request.intent);

  // Consult Knowledge (future planning rules/templates)
  knowledge.getTemplates();

  const basePath = `packages/${pluralizeResource(intent.resource)}/${intent.name}`;

  return {
    id: randomUUID(),
    goal: request.intent,
    resource: intent.resource,
    name: intent.name,
    metadata: {
      createdAt: new Date(),
      version: 2,
      knowledgeEnabled: true,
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
          target: `packages/${pluralizeResource(intent.resource)}/index.ts`,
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
