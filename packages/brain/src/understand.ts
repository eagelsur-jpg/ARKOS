import type { WorldModel } from "../../world-model/src";

export interface ProjectUnderstanding {
  projectName: string;
  packageCount: number;
  fileCount: number;
  technologies: string[];
  summary: string;
}

export function understand(world: WorldModel): ProjectUnderstanding {
  return {
    projectName: world.identity.name,
    packageCount: world.packages.length,
    fileCount: world.files.length,
    technologies: world.technologies.map(t => t.name),
    summary:
      `${world.identity.name} contains ` +
      `${world.packages.length} packages, ` +
      `${world.files.length} files and uses ` +
      `${world.technologies.map(t => t.name).join(", ")}.`
  };
}
