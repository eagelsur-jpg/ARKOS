import fs from "node:fs";
import path from "node:path";
import { buildProjectGraph, buildProjectMap, ProjectMap } from "./project-graph";

export * from "./project-graph";

export type PackageManager = "pnpm" | "npm" | "yarn" | "unknown";

export type WorkspaceType = "monorepo" | "single-package";

export interface DetectedLanguage {
  name: string;
  fileCount: number;
}

export interface DetectedFramework {
  name: string;
}

export interface RepositoryStructure {
  packageDirs: string[];
  appDirs: string[];
  fileCount: number;
}

export interface WorldModel {
  projectName: string;
  root: string;
  packageManager: PackageManager;
  workspaceType: WorkspaceType;
  languages: DetectedLanguage[];
  frameworks: DetectedFramework[];
  structure: RepositoryStructure;
  projectMap: ProjectMap;
}

const LANGUAGE_EXTENSIONS: Record<string, string> = {
  ".ts": "TypeScript",
  ".tsx": "TypeScript",
  ".js": "JavaScript",
  ".jsx": "JavaScript",
  ".json": "JSON",
  ".md": "Markdown",
};

const KNOWN_FRAMEWORKS = [
  "next",
  "react",
  "react-dom",
  "vue",
  "svelte",
  "express",
  "commander",
  "jest",
  "vitest",
  "tailwindcss",
  "eslint",
];

function readJsonSafe(file: string): any {
  if (!fs.existsSync(file)) return undefined;

  try {
    return JSON.parse(fs.readFileSync(file, "utf8"));
  } catch {
    return undefined;
  }
}

function detectPackageManager(root: string): PackageManager {
  if (fs.existsSync(path.join(root, "pnpm-lock.yaml"))) return "pnpm";
  if (fs.existsSync(path.join(root, "yarn.lock"))) return "yarn";
  if (fs.existsSync(path.join(root, "package-lock.json"))) return "npm";
  return "unknown";
}

function detectWorkspaceType(root: string): WorkspaceType {
  if (fs.existsSync(path.join(root, "pnpm-workspace.yaml"))) return "monorepo";

  const rootPackageJson = readJsonSafe(path.join(root, "package.json"));

  if (rootPackageJson?.workspaces) return "monorepo";

  return "single-package";
}

function listSubdirectories(dir: string): string[] {
  if (!fs.existsSync(dir)) return [];

  return fs
    .readdirSync(dir, { withFileTypes: true })
    .filter(entry => entry.isDirectory())
    .map(entry => entry.name);
}

function detectFrameworks(root: string, packageDirs: string[], appDirs: string[]): DetectedFramework[] {
  const found = new Set<string>();

  const packageJsonPaths = [
    path.join(root, "package.json"),
    ...packageDirs.map(dir => path.join(root, "packages", dir, "package.json")),
    ...appDirs.map(dir => path.join(root, "apps", dir, "package.json")),
  ];

  for (const packageJsonPath of packageJsonPaths) {
    const pkg = readJsonSafe(packageJsonPath);

    if (!pkg) continue;

    const deps = {
      ...pkg.dependencies,
      ...pkg.devDependencies,
    };

    for (const name of KNOWN_FRAMEWORKS) {
      if (deps[name]) found.add(name);
    }
  }

  return Array.from(found).map(name => ({ name }));
}

export class RepositoryObserver {
  async observe(root: string): Promise<WorldModel> {
    const graph = buildProjectGraph(root);
    const packageDirs = graph.packages.map(p => p.name);
    const appDirs = listSubdirectories(path.join(root, "apps"));

    const languageCounts = new Map<string, number>();
    let fileCount = 0;

    const walk = (dir: string) => {
      for (const entry of fs.readdirSync(dir)) {
        if (entry === "node_modules" || entry === "dist" || entry.startsWith(".git")) continue;

        const full = path.join(dir, entry);

        if (fs.statSync(full).isDirectory()) {
          walk(full);
        } else {
          fileCount += 1;

          const language = LANGUAGE_EXTENSIONS[path.extname(entry)];

          if (language) {
            languageCounts.set(language, (languageCounts.get(language) ?? 0) + 1);
          }
        }
      }
    };

    walk(root);

    const rootPackageJson = readJsonSafe(path.join(root, "package.json"));
    const projectMap = buildProjectMap(root);

    return {
      projectName: rootPackageJson?.name ?? path.basename(root),
      root,
      packageManager: detectPackageManager(root),
      workspaceType: detectWorkspaceType(root),
      languages: Array.from(languageCounts.entries())
        .map(([name, count]) => ({
          name,
          fileCount: count,
        }))
        .sort((a, b) => b.fileCount - a.fileCount),
      frameworks: detectFrameworks(root, packageDirs, appDirs),
      structure: {
        packageDirs,
        appDirs,
        fileCount,
      },
      projectMap,
    };
  }
}
