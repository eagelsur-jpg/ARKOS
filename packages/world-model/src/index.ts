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

export interface Observer {
  observe(root: string): Promise<WorldModel>;
}

export class RepositoryObserver implements Observer {
  async observe(root: string): Promise<WorldModel> {
    return {
      identity: {
        name: "ARKOS",
        root
      },
      technologies: [],
      packages: [],
      files: [],
      health: {
        build: true,
        typecheck: true
      }
    };
  }
}
