import { Runtime } from "./index";

async function main(): Promise<void> {
  const runtime = new Runtime();

  const report = await runtime.execute();

  console.log("");
  console.log("========== RUNTIME ==========");
  console.log("Success :", report.success);
  console.log("Compile :", report.compile);
  console.log("Time    :", report.durationMs, "ms");
  console.log("=============================");

  if (!report.success) {
    process.exit(1);
  }
}

main().catch(error => {
  console.error(error);
  process.exit(1);
});
