import path from "node:path";
import { RepositorySymbolIndex } from "../src/indexer/repository-symbol-index";

const index = new RepositorySymbolIndex();

const result = index.build(
  path.resolve(process.cwd(), "packages")
);

console.log("Packages:", result.packageCount());
console.log("Files:", result.fileCount());
console.log("Symbols:", result.symbolCount());
console.log("Relationships:", result.relationshipCount());
console.log("Dependency Packages:", result.dependencyGraph().packages().length);
