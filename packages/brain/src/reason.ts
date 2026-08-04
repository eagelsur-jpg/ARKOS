import type { BrainRequest } from "./types";
import type { ProjectUnderstanding } from "./understand";

export interface ReasoningResult {
  strategy: "generate" | "modify" | "analyze";
  explanation: string;
}

export function reason(
  request: BrainRequest,
  understanding: ProjectUnderstanding
): ReasoningResult {
  const goal = request.intent.toLowerCase();

  let strategy: ReasoningResult["strategy"] = "analyze";

  if (
    goal.includes("create") ||
    goal.includes("make") ||
    goal.includes("build") ||
    goal.includes("generate")
  ) {
    strategy = "generate";
  } else if (
    goal.includes("update") ||
    goal.includes("edit") ||
    goal.includes("fix") ||
    goal.includes("modify")
  ) {
    strategy = "modify";
  }

  return {
    strategy,
    explanation:
      `Strategy: ${strategy}. ` +
      `Project '${understanding.projectName}' contains ` +
      `${understanding.packageCount} packages.`
  };
}
