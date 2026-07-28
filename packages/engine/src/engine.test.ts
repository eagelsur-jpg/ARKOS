import { ArkosEngine } from "./engine";

async function main(): Promise<void> {
  const engine = new ArkosEngine();

  const result = await engine.execute(
    "arkos make service payment"
  );

  console.log("");
  console.log("========== ENGINE REPORT ==========");
  console.log("Success :", result.success);
  console.log("Goal    :", result.plan.goal);
  console.log("Tasks   :", result.executedTasks);
  console.log("Time    :", result.durationMs, "ms");
  console.log("Output  :");

  for (const file of result.generatedFiles) {
    console.log(" -", file);
  }

  console.log("==================================");
  console.log("");
  console.log("✅ Engine OK");
}

main().catch(error => {
  console.error(error);
  process.exit(1);
});
