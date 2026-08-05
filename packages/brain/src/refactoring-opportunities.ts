import type { ProjectMap } from "@arkos/world-model";

export interface RefactoringOpportunity {
  priority: "high" | "medium" | "low";
  title: string;
  estimatedImpact: string;
  actions: string[];
}

export function generateRefactoringOpportunities(projectMap: ProjectMap): RefactoringOpportunity[] {
  const opportunities: RefactoringOpportunity[] = [];

  for (const violation of projectMap.layerViolations) {
    opportunities.push({
      priority: "high",
      title: `Fix ${violation.from} dependency`,
      estimatedImpact: "Architecture Health +10",
      actions: ["Move dependency", "Update imports", "Validate build"],
    });
  }

  for (const cycle of projectMap.circularDependencies) {
    const [x, y] = cycle;
    opportunities.push({
      priority: "high",
      title: `Resolve circular dependency between ${x} and ${y}`,
      estimatedImpact: "Architecture Health +20",
      actions: ["Extract interface", "Invert dependency"],
    });
  }

  for (const orphan of projectMap.orphanPackages) {
    opportunities.push({
      priority: "medium",
      title: `Review orphan package ${orphan}`,
      estimatedImpact: "Architecture Health +5",
      actions: ["Verify usage", "Remove package"],
    });
  }

  for (const deadExport of projectMap.deadExports) {
    opportunities.push({
      priority: "low",
      title: `Remove dead export ${deadExport.export}`,
      estimatedImpact: "Architecture Health +2",
      actions: ["Delete export", "Update barrel file"],
    });
  }

  return opportunities;
}
