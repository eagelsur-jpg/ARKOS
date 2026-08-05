import type { ProjectMap } from "@arkos/world-model";

export interface ArchitectureHealth {
  score: number;
  grade: string;
  findings: string[];
}

function classify(score: number): string {
  if (score >= 90) return "Excellent";
  if (score >= 75) return "Good";
  if (score >= 50) return "Fair";
  return "Poor";
}

export function computeArchitectureHealth(projectMap: ProjectMap): ArchitectureHealth {
  const circularCount = projectMap.circularDependencies.length;
  const layerViolationCount = projectMap.layerViolations.length;
  const orphanCount = projectMap.orphanPackages.length;
  const deadExportCount = projectMap.deadExports.length;

  const score = Math.max(
    0,
    100 - circularCount * 20 - layerViolationCount * 10 - orphanCount * 5 - deadExportCount * 2
  );

  const findings: string[] = [];
  if (circularCount) findings.push(`${circularCount} circular dependenc${circularCount === 1 ? "y" : "ies"}`);
  if (layerViolationCount) findings.push(`${layerViolationCount} layer violation${layerViolationCount === 1 ? "" : "s"}`);
  if (orphanCount) findings.push(`${orphanCount} orphan package${orphanCount === 1 ? "" : "s"}`);
  if (deadExportCount) findings.push(`${deadExportCount} dead export${deadExportCount === 1 ? "" : "s"}`);

  return {
    score,
    grade: classify(score),
    findings,
  };
}
