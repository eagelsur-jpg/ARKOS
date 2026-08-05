import type { ProjectMap } from "@arkos/world-model";

export interface RefactorPlanStep {
  action: string;
  files: string[];
  reason: string;
  expectedImpact: string;
}

export interface SafeRefactorPlan {
  title: string;
  priority: "high" | "medium" | "low";
  risk: "low" | "medium" | "high";
  riskExplanation: string;
  steps: RefactorPlanStep[];
}

function entrypointFilesFor(projectMap: ProjectMap, packageName: string): string[] {
  const node = projectMap.packages.find(p => p.name === packageName);
  return node?.entrypoint ? [node.entrypoint] : [];
}

function dependentsCountFor(projectMap: ProjectMap, packageName: string): number {
  const entry = projectMap.internalDependencyGraph.find(e => e.package === packageName);
  return entry?.dependents.length ?? 0;
}

export function generateSafeRefactorPlans(projectMap: ProjectMap): SafeRefactorPlan[] {
  const plans: SafeRefactorPlan[] = [];

  for (const violation of projectMap.layerViolations) {
    const files = entrypointFilesFor(projectMap, violation.from);
    const dependents = dependentsCountFor(projectMap, violation.from);
    const risk = dependents >= 3 ? "high" : "medium";

    plans.push({
      title: `Fix ${violation.from} dependency`,
      priority: "high",
      risk,
      riskExplanation:
        `${violation.from} is depended on by ${dependents} other package(s); ` +
        `moving its dependency on ${violation.to} ${risk === "high" ? "carries higher risk of breaking dependents" : "has limited blast radius"}.`,
      steps: [
        {
          action: "Move dependency",
          files,
          reason: `${violation.from} depends on ${violation.to}, which violates the allowed layer order.`,
          expectedImpact: "Architecture Health +10",
        },
        {
          action: "Update imports",
          files,
          reason: `Update import paths in ${violation.from} after moving the dependency.`,
          expectedImpact: "Prevents build breakage",
        },
        {
          action: "Validate build",
          files: [],
          reason: "Confirm the workspace still builds after the change.",
          expectedImpact: "Confirms no regression",
        },
      ],
    });
  }

  for (const cycle of projectMap.circularDependencies) {
    const [x, y] = cycle;
    const files = [...entrypointFilesFor(projectMap, x), ...entrypointFilesFor(projectMap, y)];

    plans.push({
      title: `Resolve circular dependency between ${x} and ${y}`,
      priority: "high",
      risk: "high",
      riskExplanation: `${x} and ${y} depend on each other; changes to break the cycle can affect both packages simultaneously.`,
      steps: [
        {
          action: "Extract interface",
          files,
          reason: `${x} and ${y} depend on each other, forming a cycle.`,
          expectedImpact: "Architecture Health +20",
        },
        {
          action: "Invert dependency",
          files,
          reason: "Point the dependency in one direction only.",
          expectedImpact: "Removes the cycle",
        },
      ],
    });
  }

  for (const orphan of projectMap.orphanPackages) {
    const files = entrypointFilesFor(projectMap, orphan);

    plans.push({
      title: `Review orphan package ${orphan}`,
      priority: "medium",
      risk: "low",
      riskExplanation: `${orphan} is not depended on by any other package, so removal is unlikely to break anything.`,
      steps: [
        {
          action: "Verify usage",
          files,
          reason: `${orphan} is not depended on by any other package.`,
          expectedImpact: "Confirms whether removal is safe",
        },
        {
          action: "Remove package",
          files,
          reason: "Delete the package if verification confirms it is unused.",
          expectedImpact: "Architecture Health +5",
        },
      ],
    });
  }

  for (const deadExport of projectMap.deadExports) {
    const files = entrypointFilesFor(projectMap, deadExport.package.replace("@arkos/", ""));

    plans.push({
      title: `Remove dead export ${deadExport.export}`,
      priority: "low",
      risk: "low",
      riskExplanation: `${deadExport.export} is never imported elsewhere in the workspace, so removing it carries minimal risk.`,
      steps: [
        {
          action: "Delete export",
          files,
          reason: `${deadExport.export} is never imported elsewhere in the workspace.`,
          expectedImpact: "Architecture Health +2",
        },
        {
          action: "Update barrel file",
          files,
          reason: "Remove the export from the package entrypoint.",
          expectedImpact: "Keeps the public API accurate",
        },
      ],
    });
  }

  return plans;
}
