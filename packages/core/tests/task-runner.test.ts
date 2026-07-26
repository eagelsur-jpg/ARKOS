import { TaskRunner } from "../../task-runner/src";

const runner = new TaskRunner();

await runner.execute({
  name: "Demo Task",
  async run() {
    console.log("Hello from ARKOS");
  }
});

console.log("✅ Task Runner OK");
