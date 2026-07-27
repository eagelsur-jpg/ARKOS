import { RepositoryAnalyzer } from "../src";

const analyzer = new RepositoryAnalyzer();

console.log(
  JSON.stringify(
    analyzer.analyze(process.cwd()),
    null,
    2
  )
);
