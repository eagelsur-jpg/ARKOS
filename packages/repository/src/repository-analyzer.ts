import { RepositorySummary } from "./types";

export class RepositoryAnalyzer {

  analyze(root: string): RepositorySummary {

    return {
      root,

      packages: [],

      apps: [],

      docs: [],

      packageManagers: [],

      languages: [],
    };

  }

}
