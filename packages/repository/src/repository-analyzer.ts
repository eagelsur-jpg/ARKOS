export class RepositoryAnalyzer {
  analyze(): never {
    throw new Error(
      "RepositoryAnalyzer is deprecated. Use RepositoryLoader + RepositoryModelBuilder instead."
    );
  }
}
