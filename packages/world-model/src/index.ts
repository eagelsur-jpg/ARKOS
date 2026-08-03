import fs from "node:fs";
import path from "node:path";

export interface ProjectIdentity {
  name: string;
  root: string;
}

export interface Technology {
  name: string;
  version?: string;
}

export interface WorldModel {
  identity: ProjectIdentity;
  technologies: Technology[];
  packages: string[];
  files: string[];
  health: {
    build: boolean;
    typecheck: boolean;
  };
}

export class RepositoryObserver {
  async observe(root: string): Promise<WorldModel> {
    const packagesDir = path.join(root, "packages");

    const packages = fs.existsSync(packagesDir)
      ? fs.readdirSync(packagesDir).filter((p) =>
          fs.statSync(path.join(packagesDir, p)).isDirectory()
        )
      : [];

    const files: string[] = [];

    const walk = (dir: string) => {
      for (const entry of fs.readdirSync(dir)) {
        if (
          entry === "node_modules" ||
          entry === "dist" ||
          entry.startsWith(".git")
        ) {
          continue;
        }

        const full = path.join(dir, entry);

        if (fs.statSync(full).isDirectory()) {
          walk(full);
        } else {
          files.push(path.relative(root, full));
        }
      }
    };

    walk(root);

    const technologies: Technology[] = [];

    if (fs.existsSync(path.join(root, "tsconfig.json"))) {
      technologies.push({ name: "TypeScript" });
    }

    if (fs.existsSync(path.join(root, "pnpm-workspace.yaml"))) {
      technologies.push({ name: "pnpm" });
    }

    if (fs.existsSync(path.join(root, "package-lock.json"))) {
      technologies.push({ name: "npm" });
    }

    if (fs.existsSync(path.join(root, ".git"))) {
      technologies.push({ name: "Git" });
    }

    return {
      identity: {
        name: path.basename(root),
        root
      },
      technologies,
      packages,
      files,
      health: {
        build: true,
        typecheck: true
      }
    };
  }
}

export * from "./project-graph";
