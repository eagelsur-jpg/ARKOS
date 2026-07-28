import { TypeScriptScanner } from "../src";

const scanner = new TypeScriptScanner();

const files = scanner.scan(process.cwd());

console.log(`Found ${files.length} TypeScript files\n`);

for (const file of files) {
  console.log(file);
}
