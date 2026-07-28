import { SecurityScanner } from "./index";

const scanner = new SecurityScanner();
const result = scanner.run();

console.log(result);

if (!result.success) {
  process.exit(result.exitCode);
}
