import { randomUUID } from "crypto";
import { BrainRequest } from "./types";
import { ActionType, ExecutionPlan } from "./plan";
import { parseIntent } from "./intent";
import { Knowledge } from "@arkos/knowledge";

function pluralizeResource(resource: string): string {
  return resource === "repository" ? "repositories" : `${resource}s`;
}

function filesForResource(resource: string, name: string): string[] {
  const testFile = `${name}.test.ts`;

  switch (resource) {
    case "service":
      return ["index.ts", "types.ts", "contracts.ts", testFile, "README.md"];
    case "agent":
      return ["index.ts", "README.md"];
    case "repository":
    case "controller":
    case "middleware":
    default:
      return ["index.ts", testFile, "README.md"];
  }
}

export function createPlan(
  request: BrainRequest,
  knowledge: Knowledge
): ExecutionPlan {
  const intent = parseIntent(request.intent);

  // Consult Knowledge (future planning rules/templates)
  knowledge.getTemplates();

  const basePath = `packages/${pluralizeResource(intent.resource)}/${intent.name}`;

  if (intent.action === "modify") {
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
          type: ActionType.UPDATE_FILE,
          payload: {
            output: `${basePath}/index.ts`,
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

  const generateFileTasks = filesForResource(intent.resource, intent.name).map(file => ({
    id: randomUUID(),
    type: ActionType.GENERATE_FILE,
    payload: {
      template: intent.resource,
      output: `${basePath}/${file}`,
    },
    dependsOn: [],
    status: "pending" as const,
  }));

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
      ...generateFileTasks,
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
