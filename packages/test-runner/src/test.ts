import { TestRunner } from "./index";

const runner = new TestRunner();
const result = runner.run();

console.log(result);

if (!result.success) {
  process.exit(result.exitCode);
}
