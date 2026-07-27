import fs from "node:fs";
import path from "node:path";

import { PackageInfo, RepositorySummary } from "./types";

export class RepositoryAnalyzer {

  analyze(root: string): RepositorySummary {

    return {
      root,
      packages: this.readDirectories(path.join(root, "packages")),
      apps: this.readDirectories(path.join(root, "apps")),
      docs: this.readDirectories(path.join(root, "docs")),
      packageManagers: this.detectPackageManagers(root),
      languages: this.detectLanguages(root),
      packageGraph: this.buildPackageGraph(root),
    };

  }

  private readDirectories(dir: string): string[] {

    if (!fs.existsSync(dir)) {
      return [];
    }

    return fs.readdirSync(dir, { withFileTypes: true })
      .filter(entry => entry.isDirectory())
      .map(entry => entry.name)
      .sort();

  }

  private detectPackageManagers(root: string): string[] {

    const managers: string[] = [];

    if (fs.existsSync(path.join(root, "package-lock.json"))) {
      managers.push("npm");
    }

    if (fs.existsSync(path.join(root, "pnpm-lock.yaml"))) {
      managers.push("pnpm");
    }

    if (fs.existsSync(path.join(root, "yarn.lock"))) {
      managers.push("yarn");
    }

    return managers;

  }

  private detectLanguages(root: string): string[] {

    const langs = new Set<string>();

    if (fs.existsSync(path.join(root, "tsconfig.json"))) {
      langs.add("typescript");
    }

    return [...langs];

  }

  private buildPackageGraph(root: string): PackageInfo[] {

    const packagesRoot = path.join(root, "packages");

    if (!fs.existsSync(packagesRoot)) {
      return [];
    }

    return fs.readdirSync(packagesRoot, { withFileTypes: true })
      .filter(entry => entry.isDirectory())
      .map(entry => this.readPackage(path.join(packagesRoot, entry.name)))
      .filter((pkg): pkg is PackageInfo => pkg !== null);

  }

  private readPackage(packagePath: string): PackageInfo | null {

    const packageJson = path.join(packagePath, "package.json");

    if (!fs.existsSync(packageJson)) {
      return null;
    }

    const json = JSON.parse(
      fs.readFileSync(packageJson, "utf8")
    );

    return {
      name: json.name ?? path.basename(packagePath),
      path: packagePath,
      dependencies: Object.keys(json.dependencies ?? {}),
    };

  }

}
