import { ExecutionPlan } from "@arkos/brain";
import { RenderedArtifact } from "@arkos/output";

export class Generator {
  generate(plan: ExecutionPlan): RenderedArtifact {
    return {
      id: plan.id,
      source: "generator",
      generatedAt: new Date(),
      files: [],
    };
  }
}
