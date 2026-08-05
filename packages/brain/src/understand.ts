import type { WorldModel } from "@arkos/world-model";

export interface ProjectUnderstanding {
  projectName: string;
  packageManager: WorldModel["packageManager"];
  workspaceType: WorldModel["workspaceType"];
  languages: string[];
  frameworks: string[];
  packageCount: number;
  fileCount: number;
  summary: string;
}

export function understand(world: WorldModel): ProjectUnderstanding {
  const languages = world.languages.map(l => l.name);
  const frameworks = world.frameworks.map(f => f.name);

  return {
    projectName: world.projectName,
    packageManager: world.packageManager,
    workspaceType: world.workspaceType,
    languages,
    frameworks,
    packageCount: world.structure.packageDirs.length,
    fileCount: world.structure.fileCount,
    summary:
      `${world.projectName} is a ${world.workspaceType} managed with ${world.packageManager}, ` +
      `containing ${world.structure.packageDirs.length} packages and ${world.structure.fileCount} files. ` +
      `Languages: ${languages.join(", ") || "none detected"}. ` +
      `Frameworks: ${frameworks.join(", ") || "none detected"}.`
  };
}
