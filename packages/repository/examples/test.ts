import { RepositoryAnalyzer } from "../src";

const analyzer = new RepositoryAnalyzer();

try {
  analyzer.analyze();
} catch (error) {
  console.error(
    error instanceof Error ? error.message : error
  );
}
