import type { ProjectMap } from "@arkos/world-model";
import type { ArchitectureHealth } from "./architecture-health";

export interface ArchitectureRecommendation {
  priority: "high" | "medium" | "low";
  title: string;
  description: string;
}

export function generateArchitectureRecommendations(
  projectMap: ProjectMap,
  health: ArchitectureHealth
): ArchitectureRecommendation[] {
  if (health.score >= 90) {
    return [
      {
        priority: "low",
        title: "No architecture improvements required.",
        description: "No architecture improvements required.",
      },
    ];
  }

  const recommendations: ArchitectureRecommendation[] = [];

  for (const cycle of projectMap.circularDependencies) {
    const [x, y] = cycle;
    recommendations.push({
      priority: "high",
      title: "Break circular dependency.",
      description: `Break circular dependency between ${x} and ${y}.`,
    });
  }

  for (const violation of projectMap.layerViolations) {
    recommendations.push({
      priority: "high",
      title: "Move dependency to correct layer.",
      description: `Move ${violation.from} below ${violation.to}.`,
    });
  }

  for (const orphan of projectMap.orphanPackages) {
    recommendations.push({
      priority: "medium",
      title: "Review or remove unused package.",
      description: `Review package ${orphan}.`,
    });
  }

  for (const deadExport of projectMap.deadExports) {
    recommendations.push({
      priority: "low",
      title: "Remove unused exports.",
      description: `Remove unused export ${deadExport.export}.`,
    });
  }

  return recommendations;
}
