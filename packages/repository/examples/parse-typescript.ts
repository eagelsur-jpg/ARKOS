import path from "node:path";
import { TypeScriptParser } from "../src/parser/typescript-parser";

const parser = new TypeScriptParser();

const file = path.resolve(
  process.cwd(),
  "packages/brain/src/Brain.ts"
);

const result = parser.parse(file);

console.log(JSON.stringify(result, null, 2));
