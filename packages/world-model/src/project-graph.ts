import fs from "node:fs";
import path from "node:path";

export interface PackageNode {
  name: string;
  path: string;
  dependencies: string[];
}

export interface ProjectGraph {
  packages: PackageNode[];
}

export function buildProjectGraph(root: string): ProjectGraph {
  const packagesRoot = path.join(root, "packages");
  const nodes: PackageNode[] = [];

  if (!fs.existsSync(packagesRoot)) {
    return { packages: [] };
  }

  for (const dir of fs.readdirSync(packagesRoot)) {
    const pkgJson = path.join(packagesRoot, dir, "package.json");

    if (!fs.existsSync(pkgJson)) continue;

    const pkg = JSON.parse(fs.readFileSync(pkgJson, "utf8"));

    const deps = Object.keys(pkg.dependencies ?? {})
      .filter((d) => d.startsWith("@arkos/"))
      .map((d) => d.replace("@arkos/", ""));

    nodes.push({
      name: dir,
      path: path.join("packages", dir),
      dependencies: deps
    });
  }

  return { packages: nodes };
}
