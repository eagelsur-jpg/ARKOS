import { ExecutionPlan } from "@arkos/brain";
import { RenderedArtifact } from "@arkos/output";
import { Validator } from "@arkos/validator";
import {
  getAgentTemplate,
  getServiceTemplate,
  renderTemplate,
} from "@arkos/templates";

export class Generator {
  private readonly validator = new Validator();

  generate(plan: ExecutionPlan): RenderedArtifact {
    const result = this.validator.validate(plan);

    if (!result.valid) {
      throw new Error(
        `ExecutionPlan validation failed:\n${result.errors.join("\n")}`
      );
    }

    const template = renderTemplate(
      plan.resource === "agent"
        ? getAgentTemplate()
        : getServiceTemplate(),
      {
        name: plan.name,
      }
    );

    const basePath =
      plan.resource === "agent"
        ? `packages/agents/${plan.name}`
        : `packages/services/${plan.name}`;

    return {
      id: plan.id,
      source: "generator",
      generatedAt: new Date(),
      files: template.files.map(file => ({
        ...file,
        path: `${basePath}/${file.path}`,
        encoding: "utf8",
      })),
    };
  }
}
