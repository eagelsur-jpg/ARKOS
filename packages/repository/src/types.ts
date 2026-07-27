export interface PackageInfo {
  name: string;
  path: string;
  dependencies: string[];
}

export interface RepositorySummary {
  root: string;

  packages: string[];

  apps: string[];

  docs: string[];

  packageManagers: string[];

  languages: string[];

  packageGraph: PackageInfo[];
}
