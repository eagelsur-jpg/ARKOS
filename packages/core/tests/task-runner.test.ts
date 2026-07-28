import { TaskRunner } from "../../task-runner/src";

async function main(): Promise<void> {
  const runner = new TaskRunner();

  await runner.execute({
    name: "Demo Task",
    async run() {
      console.log("Hello from ARKOS");
    },
  });

  console.log("✅ Task Runner OK");
}

main().catch(error => {
  console.error(error);
  process.exit(1);
});
