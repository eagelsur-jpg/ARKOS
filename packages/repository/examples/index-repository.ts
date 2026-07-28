import path from "node:path";
import { RepositorySymbolIndex } from "../src/indexer/repository-symbol-index";

const index = new RepositorySymbolIndex();

const result = index.build(
  path.resolve(process.cwd(), "packages")
);

console.log("Files:", result.files.length);
console.log("Classes:", result.classes);
console.log("Interfaces:", result.interfaces);
console.log("Enums:", result.enums);
console.log("Functions:", result.functions);
console.log("Type Aliases:", result.typeAliases);
console.log("Variables:", result.variables);
