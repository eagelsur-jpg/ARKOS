import { ExecutionPlan } from "@arkos/brain";
import { Generator } from "./Generator";
import { FilesystemWriter } from "@arkos/output";

export async function executePlan(plan: ExecutionPlan): Promise<void> {
  const generator = new Generator();
  const writer = new FilesystemWriter();

  const artifact = generator.generate(plan);

  await writer.write(artifact);

  console.log("✅ ExecutionPlan completed.");
}
