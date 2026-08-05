import type { ProjectUnderstanding } from "./understand";
import type { SafeRefactorPlan } from "./refactor-planner";

export interface ThinkResult {
  topImprovement: string;
  reason: string;
  estimatedImpact: string;
  estimatedRisk: string;
  suggestedRefactor: string[];
  expectedBenefits: string[];
  confidence: number;
}

const PRIORITY_ORDER: Array<"high" | "medium" | "low"> = ["high", "medium", "low"];

function pickByPriority<T extends { priority: "high" | "medium" | "low" }>(items: T[]): T | undefined {
  for (const priority of PRIORITY_ORDER) {
    const match = items.find(item => item.priority === priority);
    if (match) return match;
  }
  return undefined;
}

function packageNameFromPlan(plan: SafeRefactorPlan): string | undefined {
  for (const step of plan.steps) {
    for (const file of step.files) {
      const match = file.match(/(?:packages|apps)\/([^/]+)\//);
      if (match) return match[1];
    }
  }
  return undefined;
}

export function think(understanding: ProjectUnderstanding): ThinkResult {
  const { architectureHealth, architectureRecommendations, technicalDebt, safeRefactorPlans } = understanding;

  const topPlan = pickByPriority(safeRefactorPlans);

  if (!topPlan) {
    return {
      topImprovement: "No improvement opportunities found.",
      reason: "No circular dependencies, layer violations, orphan packages, or dead exports were detected.",
      estimatedImpact: "None",
      estimatedRisk: "None",
      suggestedRefactor: [],
      expectedBenefits: [],
      confidence: 100,
    };
  }

  const pkgName = packageNameFromPlan(topPlan);
  const relatedRecommendation = architectureRecommendations.find(rec =>
    rec.description === topPlan.title || (pkgName && rec.description.includes(pkgName))
  );
  const relatedDebt = pkgName ? technicalDebt.findings.filter(finding => finding.package.includes(pkgName)) : [];
  const relatedHealthFinding = pkgName
    ? architectureHealth.findings.some(finding => finding.includes(pkgName))
    : false;

  const signals = [true, relatedRecommendation !== undefined, relatedDebt.length > 0, relatedHealthFinding];
  const confidence = Math.round((signals.filter(Boolean).length / signals.length) * 100);

  return {
    topImprovement: topPlan.title,
    reason: topPlan.steps[0]?.reason ?? topPlan.riskExplanation,
    estimatedImpact: topPlan.steps[topPlan.steps.length - 1]?.expectedImpact ?? "Unknown",
    estimatedRisk: `${topPlan.risk.toUpperCase()} — ${topPlan.riskExplanation}`,
    suggestedRefactor: topPlan.steps.map(step => step.action),
    expectedBenefits: topPlan.steps.map(step => step.expectedImpact),
    confidence,
  };
}
