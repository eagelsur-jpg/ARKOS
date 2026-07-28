import { Compiler } from "./index";

const compiler = new Compiler();

const result = compiler.compile();

console.log("");
console.log("========== COMPILER ==========");
console.log("Success :", result.success);
console.log("ExitCode:", result.exitCode);

if (result.stdout.trim()) {
  console.log("");
  console.log(result.stdout);
}

if (result.stderr.trim()) {
  console.log("");
  console.log(result.stderr);
}

console.log("==============================");

if (!result.success) {
  process.exit(result.exitCode);
}
