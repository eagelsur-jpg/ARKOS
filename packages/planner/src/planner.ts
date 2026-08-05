import type { PlannerContext } from "./context";

interface UnderstandingLike {
  workspaceType?: string;
  languages?: string[];
  frameworks?: string[];
}

export class ArkosPlanner {
  createPlan(context: PlannerContext) {
    const understanding = context.understanding as UnderstandingLike | undefined;

    const stackNotes = [
      understanding?.workspaceType
        ? `Workspace type: ${understanding.workspaceType}.`
        : undefined,
      understanding?.languages?.length
        ? `Primary languages: ${understanding.languages.join(", ")}.`
        : undefined,
      understanding?.frameworks?.length
        ? `Frameworks in use: ${understanding.frameworks.join(", ")}.`
        : undefined,
    ].filter((note): note is string => Boolean(note));

    return {
      ...context,
      stackNotes
    };
  }
}
