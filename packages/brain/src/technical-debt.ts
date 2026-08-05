import type { ProjectMap } from "@arkos/world-model";

export interface TechnicalDebtFinding {
  category:
    | "dead-code"
    | "large-package"
    | "too-many-dependencies"
    | "long-dependency-chain"
    | "low-cohesion"
    | "high-coupling";
  package: string;
  detail: string;
}

export interface TechnicalDebtReport {
  findings: TechnicalDebtFinding[];
  totalIssues: number;
}

const TOO_MANY_DEPENDENCIES = 4;
const LONG_CHAIN_LENGTH = 4;
const LOW_COHESION_EXPORTS_PER_FILE = 3;
const HIGH_COUPLING_EDGES = 8;
const LARGE_PACKAGE_AVG_LINES_PER_FILE = 150;

function longestChainFrom(name: string, graph: Record<string, string[]>, visiting: Set<string>): number {
  if (visiting.has(name)) return 0;
  visiting.add(name);

  let longest = 0;
  for (const dep of graph[name] ?? []) {
    longest = Math.max(longest, 1 + longestChainFrom(dep, graph, visiting));
  }

  visiting.delete(name);
  return longest;
}

export function analyzeTechnicalDebt(projectMap: ProjectMap): TechnicalDebtReport {
  const findings: TechnicalDebtFinding[] = [];

  const deadExportCounts = new Map<string, number>();
  for (const deadExport of projectMap.deadExports) {
    deadExportCounts.set(deadExport.package, (deadExportCounts.get(deadExport.package) ?? 0) + 1);
  }
  for (const [pkg, count] of deadExportCounts) {
    findings.push({
      category: "dead-code",
      package: pkg,
      detail: `${count} unused export${count === 1 ? "" : "s"}`,
    });
  }

  for (const node of projectMap.packages) {
    if (node.kind !== "package") continue;

    if (node.dependencies.length >= TOO_MANY_DEPENDENCIES) {
      findings.push({
        category: "too-many-dependencies",
        package: `@arkos/${node.name}`,
        detail: `${node.dependencies.length} internal dependencies`,
      });
    }

    const chainLength = longestChainFrom(node.name, projectMap.dependencyGraph, new Set());
    if (chainLength >= LONG_CHAIN_LENGTH) {
      findings.push({
        category: "long-dependency-chain",
        package: `@arkos/${node.name}`,
        detail: `dependency chain of length ${chainLength}`,
      });
    }
  }

  for (const stat of projectMap.packageStatistics) {
    if (stat.tsFiles > 0 && stat.exports / stat.tsFiles > LOW_COHESION_EXPORTS_PER_FILE) {
      findings.push({
        category: "low-cohesion",
        package: stat.package,
        detail: `${stat.exports} exports across only ${stat.tsFiles} files`,
      });
    }

    if (stat.tsFiles > 0 && stat.sourceLines / stat.tsFiles > LARGE_PACKAGE_AVG_LINES_PER_FILE) {
      findings.push({
        category: "large-package",
        package: stat.package,
        detail: `average ${Math.round(stat.sourceLines / stat.tsFiles)} lines per file`,
      });
    }
  }

  for (const entry of projectMap.internalDependencyGraph) {
    const edges = entry.dependencies.length + entry.dependents.length;
    if (edges >= HIGH_COUPLING_EDGES) {
      findings.push({
        category: "high-coupling",
        package: `@arkos/${entry.package}`,
        detail: `${edges} total dependency/dependent edges`,
      });
    }
  }

  return {
    findings,
    totalIssues: findings.length,
  };
}
