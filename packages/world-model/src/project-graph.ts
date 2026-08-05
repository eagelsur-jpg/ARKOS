import fs from "node:fs";
import path from "node:path";

export interface PackageNode {
  name: string;
  path: string;
  kind: "package" | "app";
  dependencies: string[];
  externalDependencies: string[];
  exports: string[];
  entrypoint: string | null;
}

export interface ProjectGraph {
  packages: PackageNode[];
}

export interface InternalDependencyEntry {
  package: string;
  dependencies: string[];
  dependents: string[];
}

export interface LayerViolation {
  from: string;
  to: string;
  reason: string;
}

export interface DeadExport {
  package: string;
  export: string;
}

export interface EntryPointEntry {
  package: string;
  files: string[];
}

export interface PackageStatistic {
  package: string;
  tsFiles: number;
  testFiles: number;
  exports: number;
  imports: number;
  sourceLines: number;
  folders: number;
}

export interface ProjectMap {
  packages: PackageNode[];
  dependencyGraph: Record<string, string[]>;
  architecture: string;
  layers: string[];
  circularDependencies: string[][];
  orphanPackages: string[];
  recommendations: string[];
  directoryTree: string[];
  internalDependencyGraph: InternalDependencyEntry[];
  layerViolations: LayerViolation[];
  deadExports: DeadExport[];
  entryPoints: EntryPointEntry[];
  packageStatistics: PackageStatistic[];
}

function readJsonSafe(file: string): any {
  if (!fs.existsSync(file)) return undefined;
  try {
    return JSON.parse(fs.readFileSync(file, "utf8"));
  } catch {
    return undefined;
  }
}

function countSourceFiles(dir: string): number {
  if (!fs.existsSync(dir)) return 0;
  let count = 0;

  const walk = (current: string) => {
    for (const entry of fs.readdirSync(current, { withFileTypes: true })) {
      if (entry.name === "node_modules" || entry.name === "dist" || entry.name.startsWith(".")) continue;
      const full = path.join(current, entry.name);
      if (entry.isDirectory()) {
        walk(full);
      } else if (entry.name.endsWith(".ts") && !entry.name.endsWith(".test.ts")) {
        count += 1;
      }
    }
  };

  walk(dir);
  return count;
}

function extractExports(entrypoint: string | null): string[] {
  if (!entrypoint || !fs.existsSync(entrypoint)) return [];

  const source = fs.readFileSync(entrypoint, "utf8");
  const names = new Set<string>();

  for (const match of source.matchAll(/export\s+(?:declare\s+)?(?:class|function|interface|const|type|enum)\s+([A-Za-z0-9_]+)/g)) {
    names.add(match[1]);
  }

  for (const match of source.matchAll(/export\s*\*\s*from\s*["']\.\/([^"']+)["']/g)) {
    names.add(match[1]);
  }

  return Array.from(names);
}

function collectNode(root: string, dir: string, name: string, kind: "package" | "app"): PackageNode | null {
  const pkg = readJsonSafe(path.join(dir, "package.json"));
  if (!pkg) return null;

  const depNames = Object.keys(pkg.dependencies ?? {});
  const dependencies = depNames
    .filter(d => d.startsWith("@arkos/"))
    .map(d => d.replace("@arkos/", ""));
  const externalDependencies = depNames.filter(d => !d.startsWith("@arkos/"));

  const entrypointCandidate = path.join(dir, "src", "index.ts");
  const entrypoint = fs.existsSync(entrypointCandidate) ? entrypointCandidate : null;

  return {
    name,
    path: path.relative(root, dir),
    kind,
    dependencies,
    externalDependencies,
    exports: extractExports(entrypoint),
    entrypoint: entrypoint ? path.relative(root, entrypoint) : null,
  };
}

function collectAllNodes(root: string): PackageNode[] {
  const nodes: PackageNode[] = [];

  const packagesRoot = path.join(root, "packages");
  if (fs.existsSync(packagesRoot)) {
    for (const dir of fs.readdirSync(packagesRoot)) {
      const node = collectNode(root, path.join(packagesRoot, dir), dir, "package");
      if (node) nodes.push(node);
    }
  }

  const appsRoot = path.join(root, "apps");
  if (fs.existsSync(appsRoot)) {
    for (const dir of fs.readdirSync(appsRoot)) {
      const node = collectNode(root, path.join(appsRoot, dir), dir, "app");
      if (node) nodes.push(node);
    }
  }

  return nodes;
}

export function buildProjectGraph(root: string): ProjectGraph {
  return { packages: collectAllNodes(root).filter(node => node.kind === "package") };
}

function computeLayerRanks(nodes: PackageNode[]): Map<string, number> {
  const ranks = new Map<string, number>();

  for (const node of nodes) {
    if (node.kind === "app") ranks.set(node.name, 0);
  }

  let changed = true;
  while (changed) {
    changed = false;
    for (const node of nodes) {
      const rank = ranks.get(node.name);
      if (rank === undefined) continue;

      for (const dep of node.dependencies) {
        const depRank = rank + 1;
        if (!ranks.has(dep) || depRank < ranks.get(dep)!) {
          ranks.set(dep, depRank);
          changed = true;
        }
      }
    }
  }

  return ranks;
}

function findLayerViolations(nodes: PackageNode[]): LayerViolation[] {
  const ranks = computeLayerRanks(nodes);
  const violations: LayerViolation[] = [];

  for (const node of nodes) {
    const fromRank = ranks.get(node.name);
    if (fromRank === undefined) continue;

    for (const dep of node.dependencies) {
      const toRank = ranks.get(dep);
      if (toRank === undefined) continue;

      if (toRank < fromRank) {
        violations.push({
          from: node.name,
          to: dep,
          reason: "lower layer depends on higher layer",
        });
      }
    }
  }

  return violations;
}

function collectNamedExports(entrypoint: string | null): string[] {
  if (!entrypoint || !fs.existsSync(entrypoint)) return [];

  const source = fs.readFileSync(entrypoint, "utf8");
  const names = new Set<string>();

  for (const match of source.matchAll(/export\s+(?:declare\s+)?(?:class|function|interface|const|type|enum)\s+([A-Za-z0-9_]+)/g)) {
    names.add(match[1]);
  }

  return Array.from(names);
}

function collectWorkspaceImportedNames(root: string): Map<string, Set<string>> {
  const usage = new Map<string, Set<string>>();

  const walk = (dir: string) => {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      if (entry.name === "node_modules" || entry.name === "dist" || entry.name.startsWith(".")) continue;

      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        walk(full);
      } else if (entry.name.endsWith(".ts")) {
        const source = fs.readFileSync(full, "utf8");
        for (const match of source.matchAll(/import\s+(?:type\s+)?\{([^}]+)\}\s*from\s*["']@arkos\/([A-Za-z0-9_-]+)["']/g)) {
          const pkg = match[2];
          const names = match[1]
            .split(",")
            .map(name => name.trim().split(/\s+as\s+/)[0].trim())
            .filter(Boolean);

          if (!usage.has(pkg)) usage.set(pkg, new Set());
          for (const name of names) usage.get(pkg)!.add(name);
        }
      }
    }
  };

  for (const dir of [path.join(root, "packages"), path.join(root, "apps")]) {
    if (fs.existsSync(dir)) walk(dir);
  }

  return usage;
}

function findDeadExports(nodes: PackageNode[], root: string): DeadExport[] {
  const usage = collectWorkspaceImportedNames(root);
  const deadExports: DeadExport[] = [];

  for (const node of nodes) {
    if (node.kind !== "package") continue;

    const entrypoint = node.entrypoint ? path.join(root, node.entrypoint) : null;
    const exportedNames = collectNamedExports(entrypoint);
    const used = usage.get(node.name) ?? new Set<string>();

    for (const name of exportedNames) {
      if (!used.has(name)) {
        deadExports.push({ package: `@arkos/${node.name}`, export: name });
      }
    }
  }

  return deadExports.sort((a, b) =>
    a.package === b.package ? a.export.localeCompare(b.export) : a.package.localeCompare(b.package)
  );
}

const ENTRY_POINT_CANDIDATES = ["src/index.ts", "src/cli.ts", "src/server.ts", "src/main.ts"];

function findEntryPoints(nodes: PackageNode[], root: string): EntryPointEntry[] {
  const entries: EntryPointEntry[] = [];

  for (const node of nodes) {
    const files = ENTRY_POINT_CANDIDATES.filter(candidate =>
      fs.existsSync(path.join(root, node.path, candidate))
    );

    if (files.length) {
      entries.push({ package: `@arkos/${node.name}`, files });
    }
  }

  return entries;
}

function collectPackageStatistics(nodes: PackageNode[], root: string): PackageStatistic[] {
  return nodes
    .filter(node => node.kind === "package")
    .map(node => {
      const dir = path.join(root, node.path);
      let tsFiles = 0;
      let testFiles = 0;
      let exportsCount = 0;
      let importsCount = 0;
      let sourceLines = 0;
      let folders = 0;

      const walk = (current: string) => {
        for (const entry of fs.readdirSync(current, { withFileTypes: true })) {
          if (entry.name === "node_modules" || entry.name === "dist" || entry.name.startsWith(".")) continue;

          const full = path.join(current, entry.name);

          if (entry.isDirectory()) {
            folders += 1;
            walk(full);
          } else if (entry.name.endsWith(".ts")) {
            tsFiles += 1;
            if (entry.name.endsWith(".test.ts")) testFiles += 1;

            const content = fs.readFileSync(full, "utf8");
            sourceLines += content.split("\n").length;
            exportsCount += (content.match(/^\s*export\s/gm) ?? []).length;
            importsCount += (content.match(/^\s*import\s/gm) ?? []).length;
          }
        }
      };

      if (fs.existsSync(dir)) walk(dir);

      return {
        package: `@arkos/${node.name}`,
        tsFiles,
        testFiles,
        exports: exportsCount,
        imports: importsCount,
        sourceLines,
        folders,
      };
    });
}

function buildDependencyGraph(nodes: PackageNode[]): Record<string, string[]> {
  const graph: Record<string, string[]> = {};
  for (const node of nodes) {
    graph[node.name] = [...node.dependencies];
  }
  return graph;
}

function findCircularDependencies(graph: Record<string, string[]>): string[][] {
  const cycles: string[][] = [];
  const visiting = new Set<string>();
  const visited = new Set<string>();

  const visit = (name: string, stack: string[]) => {
    if (visited.has(name)) return;

    if (visiting.has(name)) {
      const start = stack.indexOf(name);
      cycles.push([...stack.slice(start), name]);
      return;
    }

    visiting.add(name);
    for (const dep of graph[name] ?? []) {
      visit(dep, [...stack, name]);
    }
    visiting.delete(name);
    visited.add(name);
  };

  for (const name of Object.keys(graph)) {
    visit(name, []);
  }

  return cycles;
}

function findOrphanPackages(nodes: PackageNode[]): string[] {
  const packageNodes = nodes.filter(n => n.kind === "package");

  const dependedOn = new Set<string>();
  for (const node of packageNodes) {
    for (const dep of node.dependencies) {
      dependedOn.add(dep);
    }
  }

  return packageNodes
    .filter(node => !dependedOn.has(node.name))
    .map(node => node.name)
    .sort();
}

function detectLayers(nodes: PackageNode[]): string[] {
  const layers = new Set<string>();
  const packageNodes = nodes.filter(n => n.kind === "package");

  if (nodes.some(n => n.kind === "app")) layers.add("Entrypoints");
  if (packageNodes.some(n => n.dependencies.length >= 2)) layers.add("Orchestration");
  if (packageNodes.some(n => n.dependencies.length === 0)) layers.add("Foundation");
  if (packageNodes.some(n => n.dependencies.length === 1)) layers.add("Services");

  return Array.from(layers);
}

function buildRecommendations(nodes: PackageNode[], root: string): string[] {
  const recommendations: string[] = [];
  const packageNodes = nodes.filter(n => n.kind === "package");

  const sizes = packageNodes.map(node => ({
    name: node.name,
    fileCount: countSourceFiles(path.join(root, node.path)),
  }));

  const totalFiles = sizes.reduce((sum, s) => sum + s.fileCount, 0);
  const average = sizes.length ? totalFiles / sizes.length : 0;

  for (const size of sizes) {
    if (size.fileCount > average * 2 && size.fileCount >= 5) {
      recommendations.push(`${size.name} is becoming large (${size.fileCount} files)`);
    }
  }

  for (const node of packageNodes) {
    if (node.dependencies.length >= 4) {
      recommendations.push(`${node.name} has high internal coupling (${node.dependencies.length} dependencies); consider decomposing`);
    }
  }

  for (const node of packageNodes) {
    const templatesDir = path.join(root, node.path, "src", "templates");
    if (fs.existsSync(templatesDir) && countSourceFiles(templatesDir) >= 3) {
      recommendations.push(`split ${node.name} templates`);
    }
  }

  return recommendations;
}

function buildDirectoryTree(root: string): string[] {
  const dirs: string[] = [];

  const walk = (current: string) => {
    for (const entry of fs.readdirSync(current, { withFileTypes: true })) {
      if (!entry.isDirectory()) continue;
      if (entry.name === "node_modules" || entry.name === "dist" || entry.name.startsWith(".")) continue;

      const full = path.join(current, entry.name);
      dirs.push(path.relative(root, full));
      walk(full);
    }
  };

  walk(root);
  return dirs.sort();
}

function buildInternalDependencyGraph(nodes: PackageNode[]): InternalDependencyEntry[] {
  const dependents = new Map<string, string[]>();

  for (const node of nodes) {
    for (const dep of node.dependencies) {
      if (!dependents.has(dep)) dependents.set(dep, []);
      dependents.get(dep)!.push(node.name);
    }
  }

  return nodes.map(node => ({
    package: node.name,
    dependencies: [...node.dependencies],
    dependents: (dependents.get(node.name) ?? []).sort(),
  }));
}

export function buildProjectMap(root: string): ProjectMap {
  const nodes = collectAllNodes(root);
  const dependencyGraph = buildDependencyGraph(nodes);

  return {
    packages: nodes,
    dependencyGraph,
    architecture: fs.existsSync(path.join(root, "packages")) ? "Monorepo" : "Single package",
    layers: detectLayers(nodes),
    circularDependencies: findCircularDependencies(dependencyGraph),
    orphanPackages: findOrphanPackages(nodes),
    recommendations: buildRecommendations(nodes, root),
    directoryTree: buildDirectoryTree(root),
    internalDependencyGraph: buildInternalDependencyGraph(nodes),
    layerViolations: findLayerViolations(nodes),
    deadExports: findDeadExports(nodes, root),
    entryPoints: findEntryPoints(nodes, root),
    packageStatistics: collectPackageStatistics(nodes, root),
  };
}
