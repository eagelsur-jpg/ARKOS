import fs from "node:fs";
import path from "node:path";

import { RepositorySummary } from "./types";

export class RepositoryAnalyzer {

  analyze(root: string): RepositorySummary {

    return {
      root,
      packages: this.readDirectories(path.join(root, "packages")),
      apps: this.readDirectories(path.join(root, "apps")),
      docs: this.readDirectories(path.join(root, "docs")),
      packageManagers: this.detectPackageManagers(root),
      languages: this.detectLanguages(root),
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

}
