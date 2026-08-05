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

  const stack = understanding.languages.length
    ? understanding.languages.join(", ")
    : "no detected languages";

  const frameworkNote = understanding.frameworks.length
    ? ` using ${understanding.frameworks.join(", ")}`
    : "";

  return {
    strategy,
    explanation:
      `Strategy: ${strategy}. ` +
      `Project '${understanding.projectName}' is a ${understanding.workspaceType} ` +
      `(${understanding.packageCount} packages) written in ${stack}${frameworkNote}.`
  };
}
