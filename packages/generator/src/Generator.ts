import { ExecutionPlan } from "@arkos/brain";
import { RenderedArtifact } from "@arkos/output";
import { Validator } from "@arkos/validator";

export class Generator {
  private readonly validator = new Validator();

  generate(plan: ExecutionPlan): RenderedArtifact {
    const result = this.validator.validate(plan);

    if (!result.valid) {
      throw new Error(
        `ExecutionPlan validation failed:\n${result.errors.join("\n")}`
      );
    }

    return {
      id: plan.id,
      source: "generator",
      generatedAt: new Date(),
      files: [],
    };
  }
}
