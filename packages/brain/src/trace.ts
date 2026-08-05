import type { PackageNode, ProjectMap } from "@arkos/world-model";

export interface TraceResult {
  query: string;
  matchedPackage: string;
  matchedExport?: string;
  dependencies: string[];
  dependents: string[];
  internalImports: string[];
  exportChain: string[];
  affectedPackages: string[];
  architectureLayer: string;
}

function findNodeByPackageName(projectMap: ProjectMap, name: string): PackageNode | undefined {
  return projectMap.packages.find(node => node.name === name);
}

function findNodeByExport(projectMap: ProjectMap, exportName: string): PackageNode | undefined {
  return projectMap.packages.find(node => node.exports.includes(exportName));
}

function transitiveClosure(start: string, graph: Record<string, string[]>): string[] {
  const visited = new Set<string>();
  const queue = [...(graph[start] ?? [])];

  while (queue.length) {
    const next = queue.shift()!;
    if (visited.has(next)) continue;
    visited.add(next);
    for (const dep of graph[next] ?? []) queue.push(dep);
  }

  return Array.from(visited).sort();
}

function architectureLayerFor(node: PackageNode): string {
  if (node.kind === "app") return "Entrypoints";
  if (node.dependencies.length === 0) return "Foundation";
  if (node.dependencies.length === 1) return "Services";
  return "Orchestration";
}

export function traceEntity(projectMap: ProjectMap, query: string): TraceResult | null {
  const candidateName = query.replace(/^@arkos\//, "");

  const packageMatch = findNodeByPackageName(projectMap, candidateName);
  const node = packageMatch ?? findNodeByExport(projectMap, query) ?? findNodeByExport(projectMap, candidateName);

  if (!node) return null;

  const matchedExport = packageMatch ? undefined : query;

  const dependents = projectMap.internalDependencyGraph.find(entry => entry.package === node.name)?.dependents ?? [];

  const reverseGraph: Record<string, string[]> = {};
  for (const entry of projectMap.internalDependencyGraph) {
    reverseGraph[entry.package] = entry.dependents;
  }

  return {
    query,
    matchedPackage: `@arkos/${node.name}`,
    matchedExport,
    dependencies: node.dependencies.map(dep => `@arkos/${dep}`),
    dependents: dependents.map(dep => `@arkos/${dep}`),
    internalImports: transitiveClosure(node.name, projectMap.dependencyGraph).map(dep => `@arkos/${dep}`),
    exportChain: node.exports,
    affectedPackages: transitiveClosure(node.name, reverseGraph).map(dep => `@arkos/${dep}`),
    architectureLayer: architectureLayerFor(node),
  };
}
