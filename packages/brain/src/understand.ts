import type { ProjectMap, WorldModel } from "@arkos/world-model";
import { computeArchitectureHealth, ArchitectureHealth } from "./architecture-health";
import { generateArchitectureRecommendations, ArchitectureRecommendation } from "./architecture-recommendations";
import { generateRefactoringOpportunities, RefactoringOpportunity } from "./refactoring-opportunities";
import { analyzeTechnicalDebt, TechnicalDebtReport } from "./technical-debt";
import { generateSafeRefactorPlans, SafeRefactorPlan } from "./refactor-planner";

export interface ProjectUnderstanding {
  projectName: string;
  packageManager: WorldModel["packageManager"];
  workspaceType: WorldModel["workspaceType"];
  languages: string[];
  frameworks: string[];
  packageCount: number;
  fileCount: number;
  projectMap: ProjectMap;
  architectureHealth: ArchitectureHealth;
  architectureRecommendations: ArchitectureRecommendation[];
  refactoringOpportunities: RefactoringOpportunity[];
  technicalDebt: TechnicalDebtReport;
  safeRefactorPlans: SafeRefactorPlan[];
  summary: string;
}

export function understand(world: WorldModel): ProjectUnderstanding {
  const languages = world.languages.map(l => l.name);
  const frameworks = world.frameworks.map(f => f.name);

  const architectureNote = world.projectMap.circularDependencies.length
    ? ` ${world.projectMap.circularDependencies.length} circular dependency chain(s) detected.`
    : "";

  const architectureHealth = computeArchitectureHealth(world.projectMap);

  return {
    projectName: world.projectName,
    packageManager: world.packageManager,
    workspaceType: world.workspaceType,
    languages,
    frameworks,
    packageCount: world.structure.packageDirs.length,
    fileCount: world.structure.fileCount,
    projectMap: world.projectMap,
    architectureHealth,
    architectureRecommendations: generateArchitectureRecommendations(world.projectMap, architectureHealth),
    refactoringOpportunities: generateRefactoringOpportunities(world.projectMap),
    technicalDebt: analyzeTechnicalDebt(world.projectMap),
    safeRefactorPlans: generateSafeRefactorPlans(world.projectMap),
    summary:
      `${world.projectName} is a ${world.projectMap.architecture} managed with ${world.packageManager}, ` +
      `containing ${world.structure.packageDirs.length} packages and ${world.structure.fileCount} files. ` +
      `Languages: ${languages.join(", ") || "none detected"}. ` +
      `Frameworks: ${frameworks.join(", ") || "none detected"}.${architectureNote}`
  };
}
